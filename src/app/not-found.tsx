import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Not found',
  description: 'This page does not exist.',
  robots: { index: false, follow: true },
}

const accentLink =
  'text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'

const LINKS = [
  { href: '/', label: 'Home', gloss: 'the front page.' },
  { href: '/inference', label: 'Inference', gloss: 'every piece, newest first.' },
  { href: 'https://www.edmolima.com/about', label: 'About', gloss: 'who writes this, on the main site.' },
]

export default function NotFound() {
  return (
    <section aria-label="Page not found">
      <header className="rise pt-2 md:pt-6">
        <p className="eyebrow text-[var(--muted)]">Error 404</p>
        <h1 className="post-title font-medium tracking-tight mt-4">Not here</h1>
        <p
          className="mt-5 max-w-[34rem] text-lg text-[var(--fg)]"
          style={{ lineHeight: 1.6 }}
        >
          This page does not exist, or it did once and no longer does. Links
          rot. That is the nature of the medium, not a mistake on your end.
        </p>
      </header>

      <nav
        aria-label="Where to go"
        className="rise mt-8 md:mt-10 pt-7 md:pt-8 border-t border-[var(--border-soft)]"
        style={{ animationDelay: '90ms' }}
      >
        <ol role="list" className="list-none p-0 m-0 flex flex-col gap-4">
          {LINKS.map((l, i) => (
            <li key={l.href} className="spec-row">
              <span className="spec-no" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-lg text-[var(--muted)]" style={{ lineHeight: 1.6 }}>
                <Link href={l.href} className={`font-medium ${accentLink}`}>
                  {l.label}
                </Link>
                : {l.gloss}
              </p>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  )
}
