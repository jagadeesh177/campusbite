import { randomBytes } from 'node:crypto'

/**
 * In-memory stand-in for Google's token endpoint. `googleCode(email)` is what
 * Google hands the browser after someone picks that account; the fake then
 * returns that account's identity once, echoing the nonce from the sign-in
 * request, like Google does.
 */
type Pending = { email: string; sub: string; verified: boolean; name: string | null; used: boolean }

export const fakeGoogle = {
  codes: new Map<string, Pending>(),
  subs: new Map<string, string>(), // email → stable Google account id
  /** The nonce Google would put in the ID token (taken from the authorization URL) */
  nonceFor: new Map<string, string>(),
  reset() {
    this.codes.clear()
    this.subs.clear()
    this.nonceFor.clear()
  },
  subOf(email: string) {
    const e = email.toLowerCase()
    if (!this.subs.has(e)) this.subs.set(e, `g_${randomBytes(8).toString('hex')}`)
    return this.subs.get(e)!
  },
  googleCode(email: string, opts: { verified?: boolean; sub?: string } = {}) {
    const code = `gc_${randomBytes(8).toString('hex')}`
    this.codes.set(code, { email: email.toLowerCase(), sub: opts.sub ?? this.subOf(email), verified: opts.verified ?? true, name: 'Google User', used: false })
    return code
  },
}

export const fakeGoogleOAuthModule = {
  googleConfigured: () => true,
  googleRedirectUri: () => 'http://localhost:3000/auth/callback',
  googleAuthUrl: (p: { state: string; nonce: string }) => {
    fakeGoogle.nonceFor.set(p.state, p.nonce)
    return `https://accounts.google.com/o/oauth2/v2/auth?state=${p.state}`
  },
  // Codes are single use; the nonce is the one from the most recent sign-in start for this code's flow
  exchangeGoogleCode: async (code: string) => {
    const p = fakeGoogle.codes.get(code)
    if (!p || p.used) return null
    p.used = true
    return { sub: p.sub, email: p.email, emailVerified: p.verified, name: p.name, nonce: currentNonce }
  },
}

/** Set by the test helper to the nonce of the flow being finished. */
let currentNonce: string | null = null
export function setTokenNonce(n: string | null) {
  currentNonce = n
}
