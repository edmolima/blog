import { formatDate, getBlogPosts } from './utils'

import Link from 'next/link'

export function BlogPosts() {
  const allBlogs = getBlogPosts()

  return (
    <div role="list" aria-label="Blog posts">
      {allBlogs
        .sort((a, b) => {
          if (
            new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt)
          ) {
            return -1
          }
          return 1
        })
        .map((post) => (
          <Link
            key={post.slug}
            className="flex flex-col space-y-1 mb-3 md:mb-4 no-underline hover:underline hover:decoration-[rgb(255,111,97)]"
            href={`/posts/${post.slug}`}
            role="listitem"
          >
            <div className="w-full flex flex-col md:flex-row md:items-baseline space-x-0 md:space-x-2">
              <time
                className="text-[#555555] dark:text-[#B3B3B3] md:w-[120px] tabular-nums text-xs md:text-sm mb-0.5 md:mb-0 md:flex-shrink-0"
                dateTime={post.metadata.publishedAt}
              >
                {formatDate(post.metadata.publishedAt, false)}
              </time>
              <span className="text-[#2E2E2E] dark:text-[#E6E6E6] tracking-tight text-base md:text-lg">
                {post.metadata.title}
              </span>
            </div>
          </Link>
        ))}
    </div>
  )
}