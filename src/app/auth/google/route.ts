import { NextResponse } from 'next/server'
import { OAUTH_COOKIE, startGoogleSignIn } from '@/lib/auth/google'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

/** "Continue with Google" (customers only): send the browser to Google (PKCE + state + nonce). */
export async function GET() {
  const base = env.appUrl.replace(/\/$/, '')
  const start = startGoogleSignIn()
  if (!start) return NextResponse.redirect(`${base}/login?error=google_unavailable`)
  const res = NextResponse.redirect(start.url)
  res.cookies.set(OAUTH_COOKIE, start.cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', // sent on Google's top-level redirect back to us
    path: '/',
    maxAge: 10 * 60,
  })
  return res
}
