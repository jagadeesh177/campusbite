'use client'

import { useEffect, useState } from 'react'

const MESSAGES = ['Warming up the kitchen…', 'Setting the table…', 'Almost there…']

/**
 * Full-screen loader for pages outside the portals (login, public pages):
 * the CampusBite bowl bobbing with rising steam and a few friendly lines.
 * After 6 s it says honestly that it's slow. No fake progress.
 */
export function BrandLoader() {
  const [i, setI] = useState(0)
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const tick = setInterval(() => setI((n) => Math.min(n + 1, MESSAGES.length - 1)), 1800)
    const late = setTimeout(() => setSlow(true), 6000)
    return () => {
      clearInterval(tick)
      clearTimeout(late)
    }
  }, [])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center" role="status" aria-live="polite">
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* steam */}
        {[0, 1, 2].map((s) => (
          <span
            key={s}
            className="absolute top-1 h-6 w-1.5 rounded-full bg-accent/50 motion-safe:animate-[cb-steam_1.8s_ease-out_infinite]"
            style={{ left: `${36 + s * 12}%`, animationDelay: `${s * 0.35}s` }}
            aria-hidden
          />
        ))}
        {/* bowl */}
        <div className="motion-safe:animate-[cb-bob_1.6s_ease-in-out_infinite]" aria-hidden>
          <svg viewBox="0 0 64 40" className="mt-8 h-14 w-20">
            <path d="M4 8h56c0 17-12.5 28-28 28S4 25 4 8Z" fill="var(--color-primary)" />
            <path d="M10 8h44" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="32" cy="38" rx="14" ry="2" fill="var(--color-primary)" opacity=".18" />
          </svg>
        </div>
      </div>
      <p className="mt-5 font-display text-lg font-bold text-ink">
        Campus<span className="text-accent">Bite</span>
      </p>
      <p key={slow ? 'slow' : i} className="mt-1 text-sm text-muted motion-safe:animate-[cb-toast-in_300ms_ease-out]">
        {slow ? 'This is taking a little longer than usual… hang tight.' : MESSAGES[i]}
      </p>
    </div>
  )
}
