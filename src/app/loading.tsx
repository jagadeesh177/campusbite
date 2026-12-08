import { Loader2 } from 'lucide-react'

/**
 * Shown instantly while any page outside the three portals loads on the server
 * (login pages, staff password page, public pages). The portals have their own
 * skeleton screens (src/app/{user,staff,canteen}/loading.tsx).
 */
export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 text-primary motion-safe:animate-spin" aria-hidden />
      <p className="text-sm font-medium text-muted">Loading…</p>
    </div>
  )
}
