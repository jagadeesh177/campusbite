'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/**
 * A thin bar across the top of the screen that appears the moment someone taps
 * a link, so a slow page (e.g. the database waking up) never looks frozen.
 * It finishes when the new page arrives. Full-page jumps (Google sign-in,
 * payment) keep it running until the browser leaves the page.
 */
export function NavigationProgress() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const startedFrom = useRef<string | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  // Start on any click on a link to another page of this site
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !a.href || a.hasAttribute('download')) return
      if (a.target && a.target !== '_self') return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const here = window.location.pathname + window.location.search
      if (url.pathname + url.search === here) return // same page (or just a #section)
      startedFrom.current = here
      clearTimers()
      setState('loading')
      // Safety net: never leave the bar stuck if a navigation is abandoned
      timers.current.push(setTimeout(() => setState('idle'), 20_000))
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  // The new page has arrived: complete the bar, then hide it
  useEffect(() => {
    const here = pathname + (searchParams.toString() ? `?${searchParams}` : '')
    if (startedFrom.current === null || startedFrom.current === here) return
    startedFrom.current = null
    clearTimers()
    setState('done')
    timers.current.push(setTimeout(() => setState('idle'), 300))
  }, [pathname, searchParams])

  useEffect(() => clearTimers, [])

  if (state === 'idle') return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]" role="progressbar" aria-label="Loading page" aria-busy={state === 'loading'}>
      <div
        className={
          state === 'loading'
            ? 'h-full w-[85%] origin-left animate-[cb-progress_8s_cubic-bezier(0.1,0.7,0.2,1)_forwards] bg-accent shadow-[0_0_8px_var(--color-accent)]'
            : 'h-full w-full bg-accent opacity-0 transition-opacity duration-300'
        }
      />
    </div>
  )
}
