import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { requirePortalUser } from '@/lib/auth/guards'
import { PersonalInfo } from './personal-info'

export const metadata: Metadata = { title: 'Profile' }
export const dynamic = 'force-dynamic'

/** Simple settings page: see your details and edit them when needed. */
export default async function ProfilePage() {
  const user = await requirePortalUser('USER')
  const profile = await db.userProfile.findUnique({ where: { userId: user.id } })

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-ink">Profile</h1>

      <PersonalInfo
        details={{
          fullName: user.name,
          email: user.email,
          department: profile?.department ?? '',
          phone: profile?.phone ?? '',
          dietaryPreference: profile?.dietaryPreference ?? 'NO_PREFERENCE',
        }}
      />
    </div>
  )
}
