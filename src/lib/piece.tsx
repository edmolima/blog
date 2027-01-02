import { baseUrl } from '@/app/sitemap'
import { CustomMDX } from '@/components/mdx'
import { CopyLink } from '@/components/copy-link'
import { ReadingProgress } from '@/components/reading-progress'
import {
  formatDate,
  getBlogPosts,
  getPiecesByType,
  pieceType,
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

  const { title, publishedAt, summary, image, imageWidth, imageHeight, imageAlt } =
    piece.metadata
  const url = `${baseUrl}${pieceUrl(piece)}`
  // Sharing an article uses the article's own image (at its real dimensions);
  // pieces without one fall back to the branded OG card.
  const ogImage = image
    ? `${baseUrl}${image}`
    : `${baseUrl}/og?title=${encodeURIComponent(title)}&kind=${type}`
  const ogWidth = image ? Number(imageWidth ?? 1200) : 1200
  const ogHeight = image ? Number(imageHeight ?? 630) : 630
  const ogAlt = imageAlt ?? title

  return {
    title,
    description: summary,
    keywords: piece.metadata.tags,
    authors: [{ name: 'Edmo Lima', url: 'https://www.edmolima.com' }],
    openGraph: {
      title,
      description: summary,
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: publishedAt,
      url,
      siteName: 'Inference by Edmo Lima',
      locale: 'en_US',
      authors: ['https://www.edmolima.com'],
      tags: piece.metadata.tags,
      images: [{ url: ogImage, width: ogWidth, height: ogHeight, alt: ogAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: summary,
      site: '@typedmo',
      creator: '@typedmo',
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

// The person's canonical home is the main site. The blog is a thing they publish.
const AUTHOR = {
  '@type': 'Person',
  name: 'Edmo Lima',
  url: 'https://www.edmolima.com',
  sameAs: [baseUrl, 'https://x.com/typedmo', 'https://github.com/edmolima'],
}

const PUBLISHER = {
  '@type': 'Person',
  name: 'Edmo Lima',
  url: 'https://www.edmolima.com',
  image: { '@type': 'ImageObject', url: `${baseUrl}/favicon.svg` },
}

// Notes are how-to / technical; the rest are posts. Answer engines treat these differently.
const SCHEMA_TYPE: Record<PieceType, string> = {
  essay: 'BlogPosting',
  note: 'TechArticle',
  fragment: 'BlogPosting',
  definition: 'BlogPosting',
}

function Schema({ piece }: { piece: Piece }) {
  const t = pieceType(piece)
  const url = `${baseUrl}${pieceUrl(piece)}`
  const image = piece.metadata.image
    ? `${baseUrl}${piece.metadata.image}`
    : `${baseUrl}/og?title=${encodeURIComponent(piece.metadata.title)}&kind=${t}`
  const wordCount = piece.content.trim().split(/\s+/).filter(Boolean).length

  const article = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[t],
    headline: piece.metadata.title,
    name: piece.metadata.title,
    description: piece.metadata.summary,
    datePublished: piece.metadata.publishedAt,
    dateModified: piece.metadata.publishedAt,
    image,
    url,
    inLanguage: 'en-US',
    wordCount,
    articleSection: t.charAt(0).toUpperCase() + t.slice(1),
    keywords: piece.metadata.tags?.join(', '),
    author: AUTHOR,
    publisher: PUBLISHER,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    isPartOf: {
      '@type': 'Blog',
      '@id': baseUrl,
      name: 'Inference',
      url: baseUrl,
      publisher: { '@type': 'Person', name: 'Edmo Lima', url: 'https://www.edmolima.com' },
    },
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Inference', item: `${baseUrl}/inference` },
      { '@type': 'ListItem', position: 3, name: piece.metadata.title, item: url },
    ],
  }

  // A definition is a term with an answer. This is what answer engines quote.
  const definedTerm =
    t === 'definition'
      ? {
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: piece.metadata.title,
          description: piece.metadata.summary,
          url,
          inDefinedTermSet: {
            '@type': 'DefinedTermSet',
            name: 'Definitions by Edmo Lima',
            url: `${baseUrl}/definitions`,
          },
        }
      : null

  return (
    <>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {definedTerm && (
        <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTerm) }} />
      )}
    </>
  )
}

/* The first full sentence of the summary — the hook, not the whole deck. */
function hookOf(piece: Piece): string {
  const s = piece.metadata.summary?.trim()
  if (!s) return piece.metadata.title
  const m = s.match(/^.*?[.!?](?=\s|$)/)
  return (m ? m[0] : s).trim()
}

function ShareRow({ piece }: { piece: Piece }) {
  const url = `${baseUrl}${pieceUrl(piece)}`
  const hook = hookOf(piece)
  const summary = piece.metadata.summary?.trim() || piece.metadata.title

  // X: hook + link, attributed. Twitter appends the url after the text.
  const shareOnX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    hook
  )}&url=${encodeURIComponent(url)}&via=typedmo`

  // LinkedIn dropped custom text from share-offsite; the feed composer is the
  // only URL that still pre-fills a phrase. Text carries the summary + link.
  const shareOnLinkedIn = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
    `${summary}\n\n${url}`
  )}`

  const btn =
    'no-underline inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'
  return (
    <div className="no-print mt-8 md:mt-10 flex items-center gap-3">
      <span className="eyebrow text-[var(--muted)]">Share</span>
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
      <CopyLink url={url} />
    </div>
  )
}

function Related({ piece }: { piece: Piece }) {
  const related = relatedFor(piece)
  if (related.length === 0) return null
  return (
    <aside
      className="mt-14 md:mt-16 pt-8 md:pt-10 border-t border-[var(--border)]"
      aria-label="See also"
    >
      <h2 className="eyebrow text-[var(--muted)] mb-5">See also</h2>
      <ul className="flex flex-col gap-5">
        {related.map((r) => (
          <li key={r.slug}>
            <Link href={pieceUrl(r)} className="no-underline group flex flex-col gap-1">
              <span className="text-base md:text-lg text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                {r.metadata.title}
              </span>
              <time
                dateTime={r.metadata.publishedAt}
                className="text-sm text-[var(--muted)]"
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

// --- Per-type layouts (each an "entry" in the reference work) ---

/* The lexicographic meta line under a piece's title: class · [extra] · date */
function Meta({
  label,
  date,
  extra,
}: {
  label: string
  date: string
  extra?: string
}) {
  return (
    <p className="lex-apparatus mt-4">
      <em>{label}</em>
      {extra ? <> &middot; {extra}</> : null} &middot;{' '}
      <time dateTime={date}>{formatDate(date, false)}</time>
    </p>
  )
}

/* The end mark: an essay closes on the therefore mark, set between hairlines. */
function EndMark() {
  return (
    <div className="essay-end" aria-hidden="true">
      <span className="essay-end-rule" />
      <span className="essay-end-mark">&#8756;</span>
      <span className="essay-end-rule" />
    </div>
  )
}

function EssayLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  const heroW = Number(m.imageWidth ?? '1200')
  const heroH = Number(m.imageHeight ?? '800')
  const published = new Date(`${m.publishedAt}T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  return (
    <>
      <ReadingProgress />
      <header className="rise essay-head">
        <p className="eyebrow text-[var(--muted)]">Essay</p>
        <h1 className="title post-title font-medium tracking-tight mt-5 md:mt-6">{m.title}</h1>
        {m.summary && <p className="essay-deck mt-6 md:mt-7">{m.summary}</p>}
        <p className="essay-byline mt-8 md:mt-9">
          <span className="essay-byline-name">Edmo Lima</span>
          <span className="essay-byline-sep">&middot;</span>
          <time dateTime={m.publishedAt}>{published}</time>
        </p>
      </header>
      {m.image && (
        <figure className="essay-plate rise mt-14 md:mt-16">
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
      <EndMark />
      <ShareRow piece={piece} />
      <Related piece={piece} />
    </>
  )
}

function NoteLayout({ piece }: { piece: Piece }) {
  const m = piece.metadata
  return (
    <>
      <header className="rise">
        <h1 className="note-title font-semibold tracking-tight">{m.title}</h1>
        <Meta label="note" date={m.publishedAt} />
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
      <article className="prose-fragment rise">
        <CustomMDX source={piece.content} />
      </article>
      <p className="lex-apparatus mt-8">
        <em>fragment</em> &middot;{' '}
        <time dateTime={m.publishedAt}>{formatDate(m.publishedAt, false)}</time>
      </p>
      <div className="mt-10">
        <Link
          href="/inference"
          className="no-underline text-[var(--accent)] font-medium hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
        >
          More in Inference &rarr;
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
      <header className="rise">
        <h1 className="lex-headword">{m.title}</h1>
        <Meta label={m.pos ?? 'noun'} extra={domain} date={m.publishedAt} />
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

// --- Type index (listing) pages: /essays, /notes, /fragments, /definitions ---

const TYPE_META: Record<
  PieceType,
  { label: string; plural: string; blurb: string }
> = {
  essay: { label: 'Essays', plural: 'essays', blurb: 'Arguments, made carefully.' },
  note: { label: 'Notes', plural: 'notes', blurb: 'How something works, in practice.' },
  fragment: { label: 'Fragments', plural: 'fragments', blurb: 'One thought each.' },
  definition: { label: 'Definitions', plural: 'definitions', blurb: 'Terms pinned down.' },
}

/**
 * Every piece gets a permanent number: its position in the feed, in order of
 * publication. 01 is the first thing published. The number never changes,
 * so it works like a monotonic id. Shared by home, Inference, and the
 * per-type indexes.
 */
export function pieceNumbers(): Map<string, string> {
  const ascending = getBlogPosts().sort(
    (a, b) =>
      new Date(a.metadata.publishedAt).getTime() -
        new Date(b.metadata.publishedAt).getTime() ||
      a.slug.localeCompare(b.slug)
  )
  return new Map(
    ascending.map((p, i) => [p.slug, String(i + 1).padStart(2, '0')])
  )
}

export function pieceIndexMetadata(type: PieceType) {
  const m = TYPE_META[type]
  const url = `${baseUrl}/${m.plural}`
  const empty = getPiecesByType(type).length === 0
  return {
    title: m.label,
    description: m.blurb,
    openGraph: { title: `${m.label} | Edmo Lima`, description: m.blurb, url, type: 'website' as const },
    alternates: { canonical: url },
    // An index with nothing in it yet is thin content: keep it out of the index.
    robots: empty ? { index: false, follow: true } : undefined,
  }
}

export function PieceIndex({ type }: { type: PieceType }) {
  const meta = TYPE_META[type]
  const pieces = getPiecesByType(type).sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() -
      new Date(a.metadata.publishedAt).getTime()
  )
  const nos = pieceNumbers()
  const others = (Object.keys(TYPE_META) as PieceType[]).filter((t) => t !== type)
  const url = `${baseUrl}/${meta.plural}`

  const accentLink =
    'text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: meta.label,
    description: meta.blurb,
    url,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'Blog', '@id': baseUrl, name: 'Inference', url: baseUrl },
    mainEntity: {
      '@type': 'ItemList',
      itemListOrder: 'https://schema.org/ItemListOrderDescending',
      numberOfItems: pieces.length,
      itemListElement: pieces.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${baseUrl}${pieceUrl(p)}`,
        name: p.metadata.title,
      })),
    },
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: meta.label, item: url },
    ],
  }

  return (
    <section aria-label={meta.label}>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <header className="rise pt-2 md:pt-6">
        <h1 className="post-title font-medium tracking-tight">{meta.label}</h1>
        <p className="mt-4 max-w-[36rem] text-[1.0625rem] text-[var(--muted)]">
          {meta.blurb}
          {pieces.length > 0 &&
            ' The number on each piece is its place in the full feed.'}
        </p>
      </header>

      {pieces.length === 0 ? (
        <div
          className="rise mt-8 md:mt-10 pt-7 md:pt-8 border-t border-[var(--border-soft)]"
          style={{ animationDelay: '90ms' }}
        >
          <p className="spec-indent max-w-[34rem] text-lg text-[var(--fg)]" style={{ lineHeight: 1.6 }}>
            No {meta.plural} yet. When there are, this is where they will live.
          </p>
          <p className="spec-indent mt-4 text-[1.0625rem] text-[var(--muted)]">
            For now, the writing that exists is in{' '}
            <Link href="/inference" className={accentLink}>
              Inference
            </Link>
            .
          </p>
        </div>
      ) : (
        <ol
          role="list"
          className="rise mt-8 md:mt-10 list-none p-0 m-0 border-t border-[var(--border-soft)]"
          style={{ animationDelay: '90ms' }}
        >
          {pieces.map((p) => (
            <li key={p.slug} className="spec-row py-5 border-b border-[var(--border-soft)]">
              <span className="spec-no spec-no-muted" aria-hidden="true">
                {nos.get(p.slug)}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-[var(--muted)] tabular-nums">
                  <time dateTime={p.metadata.publishedAt}>
                    {formatDate(p.metadata.publishedAt, false)}
                  </time>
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
      )}

      <p className="spec-indent rise mt-8 text-[var(--muted)]" style={{ animationDelay: '180ms' }}>
        More:{' '}
        {others.map((t, i) => (
          <span key={t}>
            <Link href={`/${TYPE_META[t].plural}`} className={accentLink}>
              {TYPE_META[t].label.toLowerCase()}
            </Link>
            {i < others.length - 1 ? ', ' : ''}
          </span>
        ))}
        . Or the whole feed, in order:{' '}
        <Link href="/inference" className={accentLink}>Inference</Link>.
      </p>
    </section>
  )
}
