'use client'

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { Loader2 } from 'lucide-react'
import { Button, type ButtonSize, type ButtonVariant } from './button'
import { toast } from './toast'

/** After this long, a still-running action tells the person it's slow (never "done" before the server says so). */
const SLOW_MS = 8000
const SLOW_TEXT = 'This is taking a little longer than usual… please keep this page open.'

/**
 * The one loading button used across all three portals. While `loading`:
 *  • it is disabled (no double submits) and marked aria-busy
 *  • it shows a spinner and `loadingText` (e.g. "Placing order…")
 *  • it keeps exactly the same size: both labels share one grid cell, so the
 *    button is always as wide as the longer of the two — no layout jump
 *  • after 8 s it adds a "taking a little longer" notice
 */
export function LoadingButton({
  loading = false,
  loadingText,
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button> & { loading?: boolean; loadingText?: ReactNode }) {
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => toast.info(SLOW_TEXT, 6000), SLOW_MS)
    return () => clearTimeout(t)
  }, [loading])
  return (
    <Button {...props} disabled={loading || disabled} aria-busy={loading || undefined}>
      <span className="grid place-items-center [&>*]:[grid-area:1/1]">
        <span className={loading ? 'invisible inline-flex items-center gap-[inherit]' : 'inline-flex items-center gap-2'} aria-hidden={loading || undefined}>
          {children}
        </span>
        <span className={loading ? 'inline-flex items-center gap-2' : 'invisible inline-flex items-center gap-2'} aria-hidden={!loading || undefined}>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {loadingText ?? 'Please wait…'}
        </span>
      </span>
    </Button>
  )
}

export function SubmitButton({
  children,
  pendingText,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
}: {
  children: ReactNode
  pendingText?: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  disabled?: boolean
}) {
  const { pending } = useFormStatus()
  return (
    <LoadingButton type="submit" variant={variant} size={size} className={className} disabled={disabled} loading={pending} loadingText={pendingText}>
      {children}
    </LoadingButton>
  )
}

/**
 * Accessible confirmation dialog (native <dialog>). Renders a trigger button;
 * onConfirm receives the optional reason text.
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  requireReason,
  reasonLabel = 'Reason',
  reasonPlaceholder,
  onConfirm,
  triggerVariant = 'secondary',
  triggerSize = 'md',
  triggerClassName,
  disabled,
  busyLabel,
}: {
  /** Shown on the confirm button while the action runs, e.g. "Cancelling…" */
  busyLabel?: string
  trigger: ReactNode
  title: string
  description?: ReactNode
  confirmLabel?: string
  confirmVariant?: ButtonVariant
  requireReason?: boolean
  reasonLabel?: string
  reasonPlaceholder?: string
  onConfirm: (reason: string) => Promise<void> | void
  triggerVariant?: ButtonVariant
  triggerSize?: ButtonSize
  triggerClassName?: string
  disabled?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <>
      <Button
        variant={triggerVariant}
        size={triggerSize}
        className={triggerClassName}
        disabled={disabled}
        onClick={() => {
          setReason('')
          ref.current?.showModal()
        }}
      >
        {trigger}
      </Button>
      <dialog
        ref={ref}
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-lift"
        aria-labelledby="confirm-title"
      >
        <form
          method="dialog"
          className="p-6"
          onSubmit={async (e) => {
            e.preventDefault()
            if (requireReason && !reason.trim()) return
            setBusy(true)
            try {
              await onConfirm(reason.trim())
              ref.current?.close()
            } finally {
              setBusy(false)
            }
          }}
        >
          <h2 id="confirm-title" className="text-lg font-semibold">
            {title}
          </h2>
          {description && <div className="mt-2 text-sm text-muted">{description}</div>}
          {requireReason && (
            <div className="mt-4">
              <label htmlFor="confirm-reason" className="mb-1.5 block text-sm font-medium">
                {reasonLabel}
              </label>
              <textarea
                id="confirm-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={200}
                required
                placeholder={reasonPlaceholder}
                className="block min-h-20 w-full rounded-xl border border-line px-3 py-2 text-[15px] focus:border-accent focus:shadow-[var(--shadow-focus)] focus:outline-none"
              />
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => ref.current?.close()} disabled={busy}>
              Go back
            </Button>
            <LoadingButton type="submit" variant={confirmVariant} loading={busy} loadingText={busyLabel} disabled={requireReason && !reason.trim()}>
              {confirmLabel}
            </LoadingButton>
          </div>
        </form>
      </dialog>
    </>
  )
}

/**
 * Kept for existing callers: `setFlash({ tone, text })` now shows a toast, so
 * every success / error message looks the same in all three portals.
 */
type FlashMsg = { tone: 'success' | 'danger'; text: string } | null
export function useFlash() {
  const set = (f: FlashMsg) => {
    if (f) (f.tone === 'success' ? toast.success : toast.error)(f.text)
  }
  return [null as FlashMsg, set] as const
}
