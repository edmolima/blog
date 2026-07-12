import type { Metadata } from 'next'
import { WritingFeed } from '@/components/writing-feed'
import { baseUrl } from '../sitemap'

export const metadata: Metadata = {
  title: 'Inference',
  description:
    'Everything I write, in one numbered feed, newest first: essays, notes, fragments, and definitions.',
  openGraph: {
    title: 'Inference | Edmo Lima',
    description: 'Everything I write, in one numbered feed, newest first.',
    url: baseUrl,
    type: 'website',
  },
  // The home renders the same feed; point search engines there as the canonical.
  alternates: { canonical: baseUrl },
}

export default function InferencePage() {
  return <WritingFeed />
}
