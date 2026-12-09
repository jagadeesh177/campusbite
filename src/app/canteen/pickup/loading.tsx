import { FormSkeleton } from '@/components/portal/skeletons'

/** Verify pickup: placeholder shaped like the real page while it loads. */
export default function Loading() {
  return <FormSkeleton fields={1} />
}
