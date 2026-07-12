import Link from 'next/link'
import {
  formatDate,
  getBlogPosts,
  pieceType,
  pieceUrl,
  type PieceType,
} from '@/components/utils'
import { pieceNumbers } from '@/lib/piece'
import { baseUrl } from '@/app/sitemap'

const TYPE_LABEL: Record<PieceType, string> = {
  essay: 'essay',
  note: 'note',
  fragment: 'fragment',
  definition: 'definition',
}

// The one feed. Rendered at both `/` (home) and `/inference` — same page.
export function WritingFeed() {
  const writing = getBlogPosts().sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() -
      new Date(a.metadata.publishedAt).getTime()
  )
  const nos = pieceNumbers()

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': baseUrl,
    name: 'Inference',
    description:
      'Essays, notes, fragments, and definitions on building software for the age of AI.',
    url: baseUrl,
    author: { '@type': 'Person', name: 'Edmo Lima', url: 'https://www.edmolima.com' },
    publisher: { '@type': 'Person', name: 'Edmo Lima', url: 'https://www.edmolima.com' },
    blogPost: writing.slice(0, 10).map((p) => ({
      '@type': 'BlogPosting',
      headline: p.metadata.title,
      datePublished: p.metadata.publishedAt,
      url: `${baseUrl}${pieceUrl(p)}`,
      author: { '@type': 'Person', name: 'Edmo Lima' },
    })),
  }

  return (
    <>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />

      <section aria-label="Writing">
        <header className="rise pt-2 md:pt-6 mb-8 md:mb-10">
          <h1 className="post-title font-medium tracking-tight">Inference</h1>
          <p className="mt-4 max-w-[38rem] text-[1.0625rem] leading-relaxed text-[var(--muted)]">
            Everything I write, in one place. An essay makes an argument. A
            note explains how something works. A fragment is one thought. A
            definition pins a term down.
          </p>
        </header>

        <ol
          role="list"
          className="list-none p-0 m-0 rise border-t border-[var(--border-soft)]"
          style={{ animationDelay: '90ms' }}
        >
          {writing.map((p) => (
            <li key={p.slug} className="spec-row py-5 border-b border-[var(--border-soft)]">
              <span className="spec-no spec-no-muted" aria-hidden="true">
                {nos.get(p.slug)}
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-3 text-sm text-[var(--muted)]">
                  <time dateTime={p.metadata.publishedAt} className="tabular-nums">
                    {formatDate(p.metadata.publishedAt, false)}
                  </time>
                  <span className="italic">{TYPE_LABEL[pieceType(p)]}</span>
                </p>
                <h2 className="mt-1 text-xl md:text-2xl font-medium tracking-tight text-balance">
                  <Link
                    href={pieceUrl(p)}
                    className="no-underline text-[var(--fg)] hover:text-[var(--accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
                  >
                    {p.metadata.title}
                  </Link>
                </h2>
                <p className="mt-1.5 max-w-[36rem] text-[1.0625rem] leading-relaxed text-[var(--muted)]">
                  {p.metadata.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
