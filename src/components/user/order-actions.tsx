'use client'

import { useRouter } from 'next/navigation'
import { cancelOrderAction } from '@/app/actions/user'
import { ConfirmDialog, useFlash } from '@/components/ui/client'
import { call } from '@/lib/client-action'

export function CancelOrderButton({ orderId, paid }: { orderId: string; paid: boolean }) {
  const router = useRouter()
  const [, setFlash] = useFlash()
  return (
    <>
      <ConfirmDialog
        trigger="Cancel order"
        triggerVariant="danger-ghost"
        title="Cancel this order?"
        description={
          paid
            ? 'The canteen hasn’t started on it yet, so you’ll get a full refund to your original payment method.'
            : 'Your unpaid order will be cancelled.'
        }
        confirmLabel="Yes, cancel"
        busyLabel="Cancelling…"
        confirmVariant="danger"
        onConfirm={async () => {
          const r = await call(cancelOrderAction(orderId))
          setFlash(r.ok ? { tone: 'success', text: r.message ?? 'Cancelled' } : { tone: 'danger', text: r.error })
          router.refresh()
        }}
      />
    </>
  )
}
