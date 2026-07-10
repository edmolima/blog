import Link from 'next/link'
import { getAllTags } from '@/components/utils'
import type { Metadata } from 'next'
import { baseUrl } from '../sitemap'

export const metadata: Metadata = {
  title: 'Tags',
  description: 'Browse all blog posts organized by topic and category. Find articles about software engineering, architecture, algorithms, and more.',
  openGraph: {
    title: 'Tags | Edmo Lima',
    description: 'Browse all blog posts organized by topic and category.',
    url: `${baseUrl}/tags`,
    type: 'website',
  },
  alternates: {
    canonical: `${baseUrl}/tags`,
  },
}

export default function TagsPage() {
  const tags = getAllTags()

  return (
    <section className="max-w-xl">
      <h1 className="mb-8 text-2xl font-semibold tracking-tighter">Tags</h1>
      <nav aria-label="Blog tags">
        <div className="flex flex-wrap gap-4" role="list">
          {tags.map(({ tag, count }) => (
            <Link
              key={tag}
              href={`/tags/${tag}`}
              className="flex items-baseline gap-2"
              role="listitem"
              aria-label={`View ${count} post${count !== 1 ? 's' : ''} tagged with ${tag}`}
            >
              <span className="text-[#2E2E2E] dark:text-[#E6E6E6]">
                {tag}
              </span>
              <span className="text-sm text-[#555555] dark:text-[#B3B3B3]" aria-hidden="true">
                ({count})
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </section>
  )
}
