import Link from 'next/link'
import { getAllTags } from '@/components/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Tags',
  description: 'Browse posts by topic',
}

export default function TagsPage() {
  const tags = getAllTags()

  return (
    <section>
      <h1 className="mb-8 text-2xl font-semibold tracking-tighter">Tags</h1>
      <div className="flex flex-wrap gap-4">
        {tags.map(({ tag, count }) => (
          <Link
            key={tag}
            href={`/tags/${tag}`}
            className="no-underline group flex items-baseline gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1E1E1E] hover:bg-[#F8F8F8] dark:hover:bg-[#2A2A2A] transition-colors border border-[#DDDDDD] dark:border-[#333333]"
          >
            <span className="text-[#2E2E2E] dark:text-[#E6E6E6]">
              {tag}
            </span>
            <span className="text-sm text-[#555555] dark:text-[#B3B3B3]">
              ({count})
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
