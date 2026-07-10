import { baseUrl } from '@/app/sitemap'
import { CustomMDX } from '@/components/mdx'
import {
  formatDate,
  getBlogPosts,
  getPiecesByType,
  pieceUrl,
  type Piece,
  type PieceType,
} from '@/components/utils'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

// --- Route helpers (re-exported by each /essays|notes|fragments|definitions route) ---

export function pieceStaticParams(type: PieceType) {
  return getPiecesByType(type).map((p) => ({ slug: p.slug }))
}

export async function pieceMetadata(
  type: PieceType,
  params: Promise<{ slug: string }>
) {
  const { slug } = await params
  const piece = getPiecesByType(type).find((p) => p.slug === slug)
  if (!piece) return

  const { title, publishedAt, summary, image } = piece.metadata
  const url = `${baseUrl}${pieceUrl(piece)}`
  const ogImage = image ? image : `${baseUrl}/og?title=${encodeURIComponent(title)}`

  return {
    title,
    description: summary,
    authors: [{ name: 'Edmo Lima', url: 'https://www.edmolima.com' }],
    openGraph: {
      title,
      description: summary,
      type: 'article',
      publishedTime: publishedAt,
      url,
      siteName: 'Looped by Edmo Lima',
      locale: 'en_US',
      authors: ['Edmo Lima'],
      tags: piece.metadata.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: summary,
      creator: '@edmolima',
      images: [ogImage],
    },
    alternates: { canonical: url },
  }
}

// --- Shared pieces of chrome ---

function relatedFor(piece: Piece): Piece[] {
  const tags = piece.metadata.tags ?? []
  return getBlogPosts()
    .filter((p) => p.slug !== piece.slug)
    .map((p) => ({
      p,
      shared: (p.metadata.tags ?? []).filter((t) => tags.includes(t)).length,
    }))
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        new Date(b.p.metadata.publishedAt).getTime() -
          new Date(a.p.metadata.publishedAt).getTime()
    )
    .slice(0, 3)
    .map((r) => r.p)
}

function Schema({ piece }: { piece: Piece }) {
  const url = `${baseUrl}${pieceUrl(piece)}`
  const blogPostSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: piece.metadata.title,
    datePublished: piece.metadata.publishedAt,
    dateModified: piece.metadata.publishedAt,
    description: piece.metadata.summary,
    image: piece.metadata.image
      ? `${baseUrl}${piece.metadata.image}`
      : `${baseUrl}/og?title=${encodeURIComponent(piece.metadata.title)}`,
    url,
    author: { '@type': 'Person', name: 'Edmo Lima', url: 'https://www.edmolima.com' },
    publisher: { '@type': 'Person', name: 'Edmo Lima' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    keywords: piece.metadata.tags?.join(', '),
    articleBody: piece.content.substring(0, 500),
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: piece.metadata.title, item: url },
    ],
  }
  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostSchema) }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  )
}

function ShareRow({ piece }: { piece: Piece }) {
  const url = `${baseUrl}${pieceUrl(piece)}`
  const shareOnX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    piece.metadata.title
  )}&url=${encodeURIComponent(url)}`
  const shareOnLinkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    url
  )}`
  const btn =
    'no-underline inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141B34]/15 dark:border-white/15 text-[#141B34] dark:text-[#E8EAF3] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors'
  return (
    <div className="mt-8 md:mt-10 flex items-center gap-3">
      <span className="eyebrow text-[#4C5470] dark:text-[#A4AAC2]">Share</span>
      <a href={shareOnX} target="_blank" rel="noopener noreferrer" aria-label="Share on X" className={btn}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644z" />
        </svg>
      </a>
      <a href={shareOnLinkedIn} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn" className={btn}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
        </svg>
      </a>
    </div>
  )
}

function Related({ piece }: { piece: Piece }) {
  const related = relatedFor(piece)
  if (related.length === 0) return null
  return (
    <aside
      className="mt-14 md:mt-16 pt-8 md:pt-10 border-t border-[#141B34]/10 dark:border-white/10"
      aria-label="Related content"
    >
      <h2 className="eyebrow text-[#4C5470] dark:text-[#A4AAC2] mb-5">Related content</h2>
      <ul className="flex flex-col gap-5">
        {related.map((r) => (
          <li key={r.slug}>
            <Link href={pieceUrl(r)} className="no-underline group flex flex-col gap-1">
              <span className="text-base md:text-lg text-[#141B34] dark:text-[#E8EAF3] group-hover:text-[var(--accent)] transition-colors">
                {r.metadata.title}
              </span>
              <time
                dateTime={r.metadata.publishedAt}
                className="text-sm text-[#4C5470] dark:text-[#A4AAC2]"
              >
                {formatDate(r.metadata.publishedAt, false)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}

function EyebrowTag({ tag }: { tag: string }) {
  return (
    <Link
      href={`/tags/${tag}`}
      className="no-underline eyebrow text-[var(--accent)]"
      aria-label={`View posts tagged with ${tag}`}
    >
      {tag}
    </Link>
  )
}

function PieceDate({ value }: { value: string }) {
  return (
    <time
      dateTime={value}
      className="block mt-4 md:mt-5 text-sm text-[#4C5470] dark:text-[#A4AAC2]"
    >
      {formatDate(value, false)}
    </time>
  )
}

// --- Per-type layouts ---

function EssayLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  const heroW = Number(m.imageWidth ?? '1200')
  const heroH = Number(m.imageHeight ?? '800')
  return (
    <>
      <header>
        {m.tags && m.tags.length > 0 && <EyebrowTag tag={m.tags[0]} />}
        <h1 className="title post-title font-medium tracking-tight mt-3">{m.title}</h1>
        <PieceDate value={m.publishedAt} />
      </header>
      {m.image && (
        <figure className="hero-figure mt-8 md:mt-10">
          <Image
            src={m.image}
            width={heroW}
            height={heroH}
            alt={m.imageAlt ?? m.title}
            priority
            sizes="(max-width: 672px) 100vw, 672px"
            className="w-full h-auto"
          />
          {m.imageCaption && <figcaption className="hero-caption">{m.imageCaption}</figcaption>}
        </figure>
      )}
      <article className="prose prose-essay mt-10 md:mt-14">
        <CustomMDX source={piece.content} />
      </article>
      <ShareRow piece={piece} />
      <Related piece={piece} />
    </>
  )
}

function NoteLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  return (
    <>
      <header>
        <span className="eyebrow text-[var(--accent)]">Note</span>
        <h1 className="note-title font-semibold tracking-tight mt-3">{m.title}</h1>
        <PieceDate value={m.publishedAt} />
      </header>
      <article className="prose mt-8 md:mt-10">
        <CustomMDX source={piece.content} />
      </article>
      <ShareRow piece={piece} />
      <Related piece={piece} />
    </>
  )
}

function FragmentLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  return (
    <>
      <article className="fragment-body prose-fragment">
        <CustomMDX source={piece.content} />
      </article>
      <footer className="mt-8 flex items-center gap-3 text-sm text-[#4C5470] dark:text-[#A4AAC2]">
        <span className="eyebrow">Fragment</span>
        <span aria-hidden="true">·</span>
        <time dateTime={m.publishedAt}>{formatDate(m.publishedAt, false)}</time>
      </footer>
      <div className="mt-10">
        <Link
          href="/"
          className="no-underline text-[var(--accent)] font-medium hover:underline underline-offset-4"
        >
          Read more &rarr;
        </Link>
      </div>
    </>
  )
}

function DefinitionLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  const domain = m.tags && m.tags.length > 0 ? m.tags[0] : undefined
  return (
    <>
      <header className="definition-head">
        <p className="eyebrow text-[#4C5470] dark:text-[#A4AAC2]">
          {m.pos && <span className="italic normal-case tracking-normal text-base">{m.pos}</span>}
          {m.pos && domain && <span aria-hidden="true">  ·  </span>}
          {domain && <span>{domain}</span>}
        </p>
        <h1 className="definition-term title font-medium tracking-tight mt-2">{m.title}</h1>
        <PieceDate value={m.publishedAt} />
      </header>
      <article className="prose prose-definition mt-8 md:mt-10">
        <CustomMDX source={piece.content} />
      </article>
      <ShareRow piece={piece} />
      <Related piece={piece} />
    </>
  )
}

// --- Entry point used by each route ---

export async function PiecePage({
  type,
  params,
}: {
  type: PieceType
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const piece = getPiecesByType(type).find((p) => p.slug === slug)
  if (!piece) notFound()

  return (
    <section>
      <Schema piece={piece} />
      {type === 'essay' && <EssayLayout piece={piece} />}
      {type === 'note' && <NoteLayout piece={piece} />}
      {type === 'fragment' && <FragmentLayout piece={piece} />}
      {type === 'definition' && <DefinitionLayout piece={piece} />}
    </section>
  )
}
