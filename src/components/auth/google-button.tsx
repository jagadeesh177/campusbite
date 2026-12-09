'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'

/**
 * "Continue with Google": a full-page jump to Google. While the browser is
 * leaving, the button says "Connecting to Google…" and ignores further taps.
 * Coming back with the Back button resets it.
 */
export function GoogleButton({ mark }: { mark: ReactNode }) {
  const [connecting, setConnecting] = useState(false)

  useEffect(() => {
    const reset = () => setConnecting(false)
    window.addEventListener('pageshow', reset) // back/forward cache
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  useEffect(() => {
    if (!connecting) return
    const t = setTimeout(() => toast.info('Google is taking a little longer than usual… please wait.', 6000), 8000)
    return () => clearTimeout(t)
  }, [connecting])

  return (
    <a
      href="/auth/google"
      aria-busy={connecting || undefined}
      aria-disabled={connecting || undefined}
      onClick={(e) => {
        if (connecting) return e.preventDefault()
        setConnecting(true)
      }}
      className={cn(
        'flex min-h-13 w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-ink shadow-sm transition hover:border-primary/40 hover:bg-primary-soft/40',
        connecting && 'pointer-events-none border-primary/30 bg-primary-soft/40',
      )}
    >
      {connecting ? <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden /> : mark}
      {connecting ? 'Connecting to Google…' : 'Continue with Google'}
    </a>
  )
}
