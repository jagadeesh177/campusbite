'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CheckCircle2, FlaskConical, Lock, XCircle } from 'lucide-react'
import { simulatePaymentAction } from '@/app/actions/user'
import { payWithRazorpay } from '@/components/user/razorpay'
import { Notice } from '@/components/ui/misc'
import { formatINR } from '@/lib/money'
import type { CheckoutSession } from '@/lib/orders/create-order'
import { call } from '@/lib/client-action'
import { toast } from '@/components/ui/toast'
import { LoadingButton } from '@/components/ui/client'

export function SimulatorPanel({ paymentId, orderId, amountPaise }: { paymentId: string; orderId: string; amountPaise: number }) {
  const router = useRouter()
  const [busy, setBusy] = useState<null | 'success' | 'failure'>(null)
  const [message, setMessage] = useState<{ tone: 'danger' | 'warning'; text: string } | null>(null)

  async function run(outcome: 'success' | 'failure') {
    setBusy(outcome)
    setMessage(null)
    const r = await call(simulatePaymentAction(paymentId, outcome))
    setBusy(null)
    if (!r.ok) return setMessage({ tone: 'danger', text: r.error })
    if (r.data.outcome === 'failed') {
      return setMessage({ tone: 'warning', text: 'The test payment failed. Your order is still waiting — you can try again.' })
    }
    router.push(`/user/orders/${orderId}?paid=1`)
  }

  return (
    <div>
      <div className="rounded-2xl border-2 border-dashed border-warning/70 bg-warning-soft p-5">
        <div className="flex items-center gap-2 font-display text-lg font-bold text-warning-ink">
          <FlaskConical className="h-5 w-5" /> Test payment
        </div>
        <p className="mt-1 text-sm text-warning-ink">
          CampusBite is in test mode, so <strong>no real money is charged</strong>. Choose an outcome to continue —
          your order is still checked by the server exactly like a real UPI payment.
        </p>
      </div>
      {message && <Notice tone={message.tone} className="mt-4">{message.text}</Notice>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <LoadingButton size="xl" onClick={() => run('success')} loading={busy === 'success'} disabled={!!busy} loadingText="Processing payment…">
          <CheckCircle2 className="h-5 w-5 text-accent" />
          Pay {formatINR(amountPaise)} (test)
        </LoadingButton>
        <LoadingButton size="xl" variant="secondary" onClick={() => run('failure')} loading={busy === 'failure'} disabled={!!busy} loadingText="Processing payment…">
          <XCircle className="h-5 w-5 text-danger" />
          Try a failed payment
        </LoadingButton>
      </div>
    </div>
  )
}

export function RazorpayRetry({ session, user }: { session: CheckoutSession; user: { name: string; email: string; phone?: string | null } }) {
  const [busy, setBusy] = useState<null | 'opening' | 'confirming' | 'leaving'>(null)
  const [error, setError] = useState<string | null>(null)
  return (
    <div>
      {error && <Notice tone="danger" className="mb-4">{error}</Notice>}
      <LoadingButton
        size="xl"
        className="w-full"
        loading={!!busy}
        loadingText={busy === 'confirming' ? 'Confirming payment…' : busy === 'leaving' ? 'Opening your order…' : 'Opening payment…'}
        onClick={async () => {
          setBusy('opening')
          setError(null)
          try {
            const outcome = await payWithRazorpay(
              session,
              { name: user.name, email: user.email, contact: user.phone },
              { onVerifying: () => setBusy('confirming') },
            )
            if (outcome !== 'dismissed') {
              setBusy('leaving')
              window.location.assign(`/user/orders/${session.orderId}?paid=1`)
              return
            }
            setBusy(null)
          } catch (e) {
            const msg = e instanceof Error ? e.message : 'Payment failed'
            setError(msg)
            toast.error(msg)
            setBusy(null)
          }
        }}
      >
        <Lock className="h-4.5 w-4.5" />
        Pay {formatINR(session.amountPaise)} with UPI
      </LoadingButton>
    </div>
  )
}
