import type { ActionResult } from '@/lib/errors'

export const NETWORK_ERROR = 'Could not reach CampusBite. Check your connection and try again.'

/**
 * Wraps a server-action call made from the browser. If the request itself
 * fails (offline, timeout, server restart) the caller gets a normal error
 * result instead of an exception, so loading buttons always reset and the
 * person always sees what happened.
 */
export async function call<T>(action: Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await action
  } catch {
    return { ok: false, error: NETWORK_ERROR }
  }
}
