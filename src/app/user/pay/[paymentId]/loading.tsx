import { OrdersSkeleton } from '@/components/portal/skeletons'

/** Payment page: placeholder shaped like the real page while it loads. */
export default function Loading() {
  return <OrdersSkeleton count={1} />
}
