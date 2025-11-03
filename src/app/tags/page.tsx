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
            className="group flex items-baseline gap-2 px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          >
            <span className="text-neutral-900 dark:text-neutral-100">
              {tag}
            </span>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">
              ({count})
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
