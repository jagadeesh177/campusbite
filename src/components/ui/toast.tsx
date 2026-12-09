'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

// One notification system for the whole site (customer, staff and kitchen).
// Call toast.success / toast.error / toast.info from any client component.

type Tone = 'success' | 'error' | 'info'
type Item = { id: number; tone: Tone; text: string; leaving?: boolean }

let items: Item[] = []
let seq = 0
const listeners = new Set<(i: Item[]) => void>()
const emit = () => listeners.forEach((l) => l([...items]))

function dismiss(id: number) {
  items = items.map((i) => (i.id === id ? { ...i, leaving: true } : i))
  emit()
  setTimeout(() => {
    items = items.filter((i) => i.id !== id)
    emit()
  }, 200)
}

function push(tone: Tone, text: string, ms?: number) {
  const id = ++seq
  // Same message twice in a row (e.g. a double tap) shows once
  if (items.some((i) => i.text === text && !i.leaving)) return id
  items = [...items.slice(-2), { id, tone, text }] // at most 3 on screen
  emit()
  setTimeout(() => dismiss(id), ms ?? (tone === 'error' ? 6000 : 3500))
  return id
}

export const toast = {
  success: (text: string, ms?: number) => push('success', text, ms),
  error: (text: string, ms?: number) => push('error', text, ms),
  info: (text: string, ms?: number) => push('info', text, ms),
  dismiss,
}

const ICON = { success: CheckCircle2, error: XCircle, info: Info }
const STYLE = {
  success: 'border-success/25 bg-surface text-ink [&_svg.tone]:text-success',
  error: 'border-danger/30 bg-surface text-ink [&_svg.tone]:text-danger',
  info: 'border-line bg-surface text-ink [&_svg.tone]:text-accent',
}

/** Mounted once in the root layout. Bottom on phones (above the tab bar), top-right on desktop. */
export function Toaster() {
  const [list, setList] = useState<Item[]>([])
  useEffect(() => {
    listeners.add(setList)
    return () => {
      listeners.delete(setList)
    }
  }, [])
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 lg:inset-x-auto lg:top-5 lg:right-5 lg:bottom-auto lg:items-end"
      aria-live="polite"
      role="region"
      aria-label="Notifications"
    >
      {list.map((t) => {
        const Icon = ICON[t.tone]
        return (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lift',
              'motion-safe:animate-[cb-toast-in_220ms_cubic-bezier(0.2,0.9,0.3,1.2)]',
              t.leaving && 'opacity-0 transition-opacity duration-200',
              STYLE[t.tone],
            )}
          >
            <Icon className="tone mt-px h-5 w-5 shrink-0" aria-hidden />
            <span className="flex-1 leading-snug">{t.text}</span>
            <button type="button" onClick={() => dismiss(t.id)} className="-m-1 rounded-lg p-1 text-subtle hover:bg-bg hover:text-ink" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
