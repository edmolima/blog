import { formatDate, getBlogPosts, pieceType, pieceUrl } from './utils'

import Link from 'next/link'

const TYPE_LABEL: Record<string, string> = {
  essay: 'Essay',
  note: 'Note',
  fragment: 'Fragment',
  definition: 'Definition',
}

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
        .map((post) => {
          const thumb =
            post.metadata.image ??
            `/og?title=${encodeURIComponent(post.metadata.title)}`
          return (
            <Link
              key={post.slug}
              href={pieceUrl(post)}
              role="listitem"
              className="group flex items-center gap-4 py-3 border-b border-[var(--border-soft)] no-underline"
            >
              <span className="block w-24 h-16 flex-shrink-0 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumb}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="flex flex-col min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="eyebrow text-[var(--muted)] text-[0.65rem]">
                    {TYPE_LABEL[pieceType(post)]}
                  </span>
                  <time
                    className="text-xs text-[var(--muted)] tabular-nums"
                    dateTime={post.metadata.publishedAt}
                  >
                    {formatDate(post.metadata.publishedAt, false)}
                  </time>
                </span>
                <span className="mt-0.5 text-base md:text-lg leading-snug tracking-tight text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                  {post.metadata.title}
                </span>
              </span>
            </Link>
          )
        })}
    </div>
  )
}
