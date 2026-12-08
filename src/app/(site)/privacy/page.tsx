import type { Metadata } from 'next'
import { ProsePage } from '@/components/site/prose-page'

export const metadata: Metadata = { title: 'Privacy Policy' }

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy Policy"
      intro="How CampusBite (GetCampusBite) collects and uses your information. Last updated 18 November 2026."
    >
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>Your name and email address from your Google account when you sign in, and a mobile number if you add one. We never see or store your Google password.</li>
          <li>Your orders: items, amounts, timestamps and pickup records.</li>
          <li>Payment references from the payment gateway. We never see or store your UPI PIN, card or bank details.</li>
          <li>Optional preferences you choose to share, such as your department or dietary preference.</li><li>Customers sign in with Google: we receive only your name, email address and a Google account ID, never your Google password.</li>
        </ul>
      </section>
      <section>
        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t connect to or copy any college student database.</li>
          <li>We don&apos;t sell or share your data with advertisers.</li>
        </ul>
      </section>
      <section>
        <h2>Who can see your data</h2>
        <p>
          Canteen staff see your name, student ID and order details so they can prepare and hand over food. Authorised
          college staff can view orders and payments for support, refunds and reporting. Sensitive actions are recorded
          in an audit log.
        </p>
      </section>
      <section>
        <h2>Security</h2>
        <p>
          Passwords are stored as one-way hashes, sessions use secure HTTP-only cookies, and payments are verified on
          our servers directly with the payment gateway.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Questions about your data: easalajagadeesh@gmail.com.</p>
      </section>
    </ProsePage>
  )
}
