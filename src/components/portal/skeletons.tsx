'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Loading placeholders shaped like the real content, with a shimmer sweeping
// across them (see .skeleton in globals.css). Used by the route loading.tsx
// files so a slow page never looks blank or frozen.

export function Sk({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-lg', className)} aria-hidden />
}

/** "Taking longer than usual" — shown only if the page really is slow. No fake progress. */
export function SlowHint({ after = 6000 }: { after?: number }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), after)
    return () => clearTimeout(t)
  }, [after])
  if (!slow) return null
  return (
    <p className="mt-6 text-center text-sm text-muted motion-safe:animate-[cb-toast-in_300ms_ease-out]" role="status">
      This is taking a little longer than usual… hang tight, it’s still loading.
    </p>
  )
}

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-label={label}>
      {children}
      <span className="sr-only">{label}</span>
      <SlowHint />
    </div>
  )
}

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-2xl border border-line bg-surface p-4 shadow-card', className)}>{children}</div>
}

/** Customer home: greeting, search, categories, dishes (rows on phones, cards on bigger screens). */
export function MenuSkeleton() {
  return (
    <Frame label="Loading the menu">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-4 w-28" />
          <Sk className="h-8 w-40" />
        </div>
        <Sk className="h-8 w-44 rounded-full" />
      </div>
      <Sk className="mt-6 h-6 w-20" />
      <div className="mt-3 flex gap-2">
        <Sk className="h-11 flex-1 rounded-xl" />
        <Sk className="h-11 w-28 rounded-xl" />
      </div>
      <div className="mt-4 flex gap-2 overflow-hidden">
        {['w-16', 'w-28', 'w-20', 'w-24', 'w-28', 'w-24'].map((w, i) => (
          <Sk key={i} className={cn('h-10 shrink-0 rounded-full', w)} />
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-3 shadow-card sm:flex-col sm:gap-0 sm:p-0">
            <Sk className="h-24 w-24 shrink-0 rounded-xl sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-none" />
            <div className="flex flex-1 flex-col gap-2 sm:p-4">
              <Sk className="h-5 w-3/4" />
              <Sk className="h-3.5 w-full" />
              <Sk className="h-3.5 w-2/3" />
              <div className="mt-auto flex items-center justify-between pt-2">
                <Sk className="h-5 w-12" />
                <Sk className="h-9 w-20 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/** My Orders / an order's page: order cards with status, items and total. */
export function OrdersSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Frame label="Loading your orders">
      <Sk className="h-8 w-40" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: count }, (_, i) => (
          <Card key={i}>
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Sk className="h-4 w-32" />
                <Sk className="h-3.5 w-24" />
              </div>
              <Sk className="h-6 w-24 rounded-full" />
            </div>
            <div className="mt-4 space-y-2">
              <Sk className="h-3.5 w-2/3" />
              <Sk className="h-3.5 w-1/2" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <Sk className="h-5 w-16" />
              <Sk className="h-9 w-28 rounded-lg" />
            </div>
          </Card>
        ))}
      </div>
    </Frame>
  )
}

/** Cart: lines, pickup time, totals and the pay bar. */
export function CartSkeleton() {
  return (
    <Frame label="Loading your cart">
      <div className="mx-auto max-w-2xl space-y-4">
        <Sk className="h-8 w-36" />
        <Card className="space-y-4">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Sk className="h-14 w-14 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Sk className="h-4 w-1/2" />
                <Sk className="h-3.5 w-20" />
              </div>
              <Sk className="h-9 w-24 rounded-xl" />
            </div>
          ))}
        </Card>
        <Card className="space-y-3">
          <Sk className="h-4 w-40" />
          <Sk className="h-11 w-full rounded-xl" />
        </Card>
        <Sk className="h-14 w-full rounded-2xl" />
      </div>
    </Frame>
  )
}

/** Profile and settings forms. */
export function FormSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <Frame label="Loading">
      <Sk className="h-8 w-36" />
      <Card className="mt-6 space-y-5 p-6">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="space-y-2">
            <Sk className="h-3.5 w-24" />
            <Sk className="h-11 w-full rounded-xl" />
          </div>
        ))}
        <Sk className="h-11 w-36 rounded-xl" />
      </Card>
    </Frame>
  )
}

/** Staff dashboard: today's numbers and the latest orders. */
export function DashboardSkeleton() {
  return (
    <Frame label="Loading the dashboard">
      <Sk className="h-4 w-32" />
      <Sk className="mt-2 h-8 w-24" />
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i}>
            <div className="flex items-start justify-between">
              <Sk className="h-3.5 w-20" />
              <Sk className="h-8 w-8 rounded-xl" />
            </div>
            <Sk className="mt-4 h-7 w-16" />
          </Card>
        ))}
      </div>
      <TableSkeleton rows={5} className="mt-6" bare />
    </Frame>
  )
}

/** Staff lists (orders, users, payments, activity log). */
export function TableSkeleton({ rows = 8, className, bare }: { rows?: number; className?: string; bare?: boolean }) {
  const table = (
    <Card className={cn('p-0', className)}>
      <div className="flex items-center justify-between border-b border-line p-4">
        <Sk className="h-5 w-32" />
        <Sk className="h-9 w-24 rounded-lg" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Sk className="h-4 w-24 shrink-0" />
            <Sk className="h-4 flex-1" />
            <Sk className="hidden h-6 w-20 rounded-full sm:block" />
            <Sk className="h-4 w-12" />
          </div>
        ))}
      </div>
    </Card>
  )
  if (bare) return table
  return (
    <Frame label="Loading">
      <Sk className="h-8 w-40" />
      <div className="mt-4 flex gap-2">
        <Sk className="h-11 flex-1 rounded-xl" />
        <Sk className="h-11 w-32 rounded-xl" />
      </div>
      <div className="mt-5">{table}</div>
    </Frame>
  )
}

/** Kitchen orders board: columns of order tickets. */
export function BoardSkeleton() {
  return (
    <Frame label="Loading orders">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-8 w-28" />
          <Sk className="h-3.5 w-44" />
        </div>
        <div className="flex gap-3">
          <Sk className="h-12 w-44 rounded-xl" />
          <Sk className="h-12 w-36 rounded-xl" />
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, c) => (
          <div key={c} className={cn('space-y-3', c > 0 && 'hidden md:block')}>
            <Sk className="h-6 w-32" />
            {Array.from({ length: c === 0 ? 2 : 1 }, (_, i) => (
              <Card key={i}>
                <div className="flex justify-between">
                  <div className="space-y-2">
                    <Sk className="h-3.5 w-28" />
                    <Sk className="h-4 w-24" />
                  </div>
                  <Sk className="h-5 w-12 rounded-full" />
                </div>
                <Sk className="mt-3 h-16 w-full rounded-xl" />
                <Sk className="mt-4 h-12 w-full rounded-xl" />
              </Card>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  )
}
