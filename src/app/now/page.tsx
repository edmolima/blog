import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { baseUrl } from '../sitemap'

export const metadata: Metadata = {
  title: 'Now',
  description: 'What Edmo Lima is working on right now.',
  openGraph: {
    title: 'Now | Edmo Lima',
    description: 'What I am working on right now.',
    url: `${baseUrl}/now`,
    type: 'website',
  },
  alternates: { canonical: `${baseUrl}/now` },
}

// Update this whenever you revise the page.
const UPDATED = '2026-07-11'

// Keep this current. It is the one page that is supposed to change.
const ITEMS: Array<{ label: string; body: ReactNode }> = [
  {
    label: 'Building',
    body: (
      <>
        The core of Dataqore. The part that has to be correct before anything
        else is allowed to be fast.
      </>
    ),
  },
  {
    label: 'On the side',
    body: <>nanocompile, on weekends. It compiles, barely.</>,
  },
  {
    label: 'Writing',
    body: (
      <>Early chapters of a book on building software you can trust. Mostly deleting.</>
    ),
  },
  {
    label: 'Thinking about',
    body: (
      <>
        How much of what we call trust in software is just consistency with a
        better name.
      </>
    ),
  },
]

export default function NowPage() {
  const updatedLabel = new Date(`${UPDATED}T00:00:00`).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <section aria-label="Now">
      <header className="rise pt-2 md:pt-6">
        <h1 className="post-title font-medium tracking-tight">Now</h1>
        <p className="mt-4 text-[1.0625rem] text-[var(--muted)]">
          Current state, as of{' '}
          <time dateTime={UPDATED} className="text-[var(--fg)]">{updatedLabel}</time>.
        </p>
      </header>

      <dl
        className="rise mt-8 md:mt-10 pt-7 md:pt-8 border-t border-[var(--border-soft)] flex flex-col gap-7"
        style={{ animationDelay: '90ms' }}
      >
        {ITEMS.map(({ label, body }, i) => (
          <div key={label}>
            <dt className="spec-row">
              <span className="spec-no" aria-hidden="true">
                {i + 1}
              </span>
              <span className="eyebrow text-[var(--muted)]">{label}</span>
            </dt>
            <dd className="spec-indent mt-1.5 max-w-[36rem] text-lg text-[var(--fg)]" style={{ lineHeight: 1.55 }}>
              {body}
            </dd>
          </div>
        ))}
      </dl>

      <p className="spec-indent rise mt-12 text-sm text-[var(--muted)]" style={{ animationDelay: '180ms' }}>
        This is a{' '}
        <a
          href="https://nownownow.com/about"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
        >
          now page
        </a>
        . If you have a site, make one too.
      </p>
    </section>
  )
}
