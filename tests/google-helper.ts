import { fakeGoogle, setTokenNonce } from './fake-google'
import { finishGoogleSignIn, startGoogleSignIn } from '@/lib/auth/google'

/** A full "Continue with Google" round trip as the browser would do it. */
export async function google(email: string, opts: { verified?: boolean; sub?: string } = {}) {
  const start = startGoogleSignIn()!
  const { s } = JSON.parse(start.cookie) as { s: string }
  setTokenNonce(fakeGoogle.nonceFor.get(s) ?? null)
  return finishGoogleSignIn(fakeGoogle.googleCode(email, opts), s, start.cookie)
}
