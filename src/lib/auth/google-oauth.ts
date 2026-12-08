import 'server-only'
import { env } from '@/lib/env'

// ===========================================================================
// Google OAuth 2.0 / OpenID Connect, spoken directly to Google from our server
// (authorization code + PKCE). Google sends people back to OUR domain, so its
// account chooser says "to continue to getcampusbite.vercel.app" (or the app
// name once Google has verified the brand) instead of a third-party address.
// ===========================================================================

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']

export function googleConfigured(): boolean {
  return Boolean(env.google.clientId && env.google.clientSecret)
}

export const googleRedirectUri = () => `${env.appUrl.replace(/\/$/, '')}/auth/callback`

export function googleAuthUrl(p: { state: string; codeChallenge: string; nonce: string }): string {
  const q = new URLSearchParams({
    client_id: env.google.clientId,
    redirect_uri: googleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state: p.state,
    nonce: p.nonce,
    code_challenge: p.codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `${AUTH_URL}?${q}`
}

export interface GoogleIdentity {
  /** Google's permanent account id */
  sub: string
  email: string
  emailVerified: boolean
  name: string | null
  nonce: string | null
}

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  const part = jwt.split('.')[1]
  if (!part) return null
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

/**
 * Exchanges the one-time code for Google's ID token. The token comes straight
 * from Google's token endpoint over TLS, authenticated with our client secret,
 * so (per OpenID Connect Core §3.1.3.7) TLS validates the issuer in place of a
 * signature check. Issuer, audience and expiry are still checked here; the
 * caller checks the nonce.
 */
export async function exchangeGoogleCode(code: string, codeVerifier: string): Promise<GoogleIdentity | null> {
  let res: Response
  try {
    res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        code_verifier: codeVerifier,
        client_id: env.google.clientId,
        client_secret: env.google.clientSecret,
        redirect_uri: googleRedirectUri(),
        grant_type: 'authorization_code',
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch (e) {
    console.error('[google] token request failed', e instanceof Error ? e.name : e)
    return null
  }
  const body = (await res.json().catch(() => null)) as { id_token?: string; error?: string } | null
  if (!res.ok || !body?.id_token) {
    console.error('[google] code exchange refused', res.status, body?.error) // never log the code or tokens
    return null
  }
  const c = decodeJwtPayload(body.id_token)
  if (!c) return null
  const now = Math.floor(Date.now() / 1000)
  if (!ISSUERS.includes(String(c.iss)) || c.aud !== env.google.clientId || typeof c.exp !== 'number' || c.exp < now) {
    console.error('[google] ID token failed checks')
    return null
  }
  if (typeof c.sub !== 'string' || typeof c.email !== 'string') return null
  return {
    sub: c.sub,
    email: c.email.toLowerCase(),
    emailVerified: c.email_verified === true || c.email_verified === 'true',
    name: typeof c.name === 'string' ? c.name : null,
    nonce: typeof c.nonce === 'string' ? c.nonce : null,
  }
}
