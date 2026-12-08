import 'server-only'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { db } from '@/lib/db'
import { audit } from '@/lib/audit'
import { exchangeGoogleCode, googleAuthUrl, googleConfigured } from './google-oauth'

// ===========================================================================
// Google Sign-In — for CUSTOMERS (USER accounts) only, at /login.
//
//  • A first-time Google user gets a USER account; a returning one is signed
//    in. Matched by Google account id, then by verified email, so one person
//    never gets two accounts.
//  • Staff and kitchen accounts never sign in with Google. They are created
//    by an administrator and use email + password at /login/staff and
//    /login/canteen. A staff/kitchen email arriving through Google is refused
//    and nothing is linked, created or promoted.
// ===========================================================================

export const OAUTH_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-cb_oauth' : 'cb_oauth'

export const USE_PASSWORD_LOGIN =
  'Staff and kitchen accounts can’t use Google. Sign in with your email and password at the Staff Login or Kitchen Login.'

const b64url = (b: Buffer) => b.toString('base64url')

/** Google's consent URL plus the secrets to keep in an HTTP-only cookie until Google sends the browser back. */
export function startGoogleSignIn(): { url: string; cookie: string } | null {
  if (!googleConfigured()) return null
  const state = b64url(randomBytes(24))
  const verifier = b64url(randomBytes(48))
  const nonce = b64url(randomBytes(24))
  const codeChallenge = b64url(createHash('sha256').update(verifier).digest())
  return { url: googleAuthUrl({ state, codeChallenge, nonce }), cookie: JSON.stringify({ s: state, v: verifier, n: nonce }) }
}

export type GoogleResult =
  | { ok: true; userId: string; created: boolean }
  | { ok: false; reason: 'use_password' | 'deactivated' | 'failed' }

function readCookie(raw: string | undefined): { s: string; v: string; n: string } | null {
  if (!raw) return null
  try {
    const c = JSON.parse(raw)
    return c && typeof c.s === 'string' && typeof c.v === 'string' && typeof c.n === 'string' ? c : null
  } catch {
    return null
  }
}

function sameText(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/**
 * Google sent the browser back with ?code&state. The state must match the one
 * we stored in this browser's cookie (stops forged logins), and the ID token's
 * nonce must match too (stops replayed tokens).
 */
export async function finishGoogleSignIn(code: string, returnedState: string, cookie: string | undefined): Promise<GoogleResult> {
  const saved = readCookie(cookie)
  if (!googleConfigured() || !code || !saved || !returnedState || !sameText(returnedState, saved.s)) return { ok: false, reason: 'failed' }

  const g = await exchangeGoogleCode(code, saved.v)
  if (!g || !g.nonce || !sameText(g.nonce, saved.n)) return { ok: false, reason: 'failed' }

  const refuse = async (reason: 'use_password' | 'deactivated' | 'failed', entityId?: string): Promise<GoogleResult> => {
    await audit({ action: 'auth.google_refused', entityType: 'User', entityId, metadata: { reason } })
    return { ok: false, reason }
  }
  if (!g.emailVerified) return refuse('failed')

  // Google account id first, then the verified email — never a second account for the same person
  let local = (await db.user.findUnique({ where: { googleSub: g.sub } })) ?? (await db.user.findUnique({ where: { email: g.email } }))
  let created = false

  // Staff and kitchen accounts use email + password only; Google never touches them
  if (local && local.role !== 'USER') return refuse('use_password', local.id)

  if (!local) {
    const name = (g.name ?? g.email.split('@')[0]).slice(0, 80)
    try {
      local = await db.user.create({
        data: {
          email: g.email,
          name,
          role: 'USER', // Google only ever creates customer accounts
          status: 'ACTIVE',
          googleSub: g.sub,
          emailVerifiedAt: new Date(),
          userProfile: { create: { integrationSource: 'google' } },
        },
      })
      created = true
      await audit({ actor: { userId: local.id, role: 'USER' }, action: 'user.signup_google', entityType: 'User', entityId: local.id })
    } catch {
      local = await db.user.findUnique({ where: { email: g.email } }) // a simultaneous first login won the race
      if (!local) return refuse('failed')
      if (local.role !== 'USER') return refuse('use_password', local.id)
    }
  }

  // The account is already linked to a different Google account: refuse rather than merge
  if (local.googleSub && local.googleSub !== g.sub) return refuse('failed', local.id)
  if (local.status === 'DEACTIVATED') return refuse('deactivated', local.id)

  const now = new Date()
  await db.user.update({
    where: { id: local.id },
    data: { googleSub: g.sub, status: 'ACTIVE', emailVerifiedAt: local.emailVerifiedAt ?? now, lastLoginAt: now },
  })
  return { ok: true, userId: local.id, created }
}
