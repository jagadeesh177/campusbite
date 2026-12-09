import { TableSkeleton } from '@/components/portal/skeletons'

/** Staff lists (orders, users, payments, activity log…): placeholder shaped like the real page while it loads. */
export default function Loading() {
  return <TableSkeleton />
}
