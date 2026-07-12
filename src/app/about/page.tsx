import Link from 'next/link'
import type { Metadata } from 'next'
import { baseUrl } from '../sitemap'

export const metadata: Metadata = {
  title: 'About',
  description:
    'About Inference, the blog where Edmo Lima writes about building software for the age of AI: what it is, how to read it, and who writes it.',
  openGraph: {
    title: 'About | Edmo Lima',
    description: 'About Inference, where Edmo Lima writes about building software for the age of AI.',
    url: `${baseUrl}/about`,
    type: 'website',
  },
  alternates: { canonical: `${baseUrl}/about` },
}

const accentLink =
  'text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'

const TYPES = [
  { href: '/essays', name: 'Essays', gloss: 'an argument, made carefully.' },
  { href: '/notes', name: 'Notes', gloss: 'how something works, in practice.' },
  { href: '/fragments', name: 'Fragments', gloss: 'one thought, said once.' },
  { href: '/definitions', name: 'Definitions', gloss: 'a term, pinned down.' },
]

function SectionHead({ no, title }: { no: string; title: string }) {
  return (
    <div className="spec-row">
      <span className="spec-no" aria-hidden="true">
        {no}
      </span>
      <h2 className="eyebrow text-[var(--muted)]">{title}</h2>
    </div>
  )
}

export default function AboutPage() {
  const section =
    'rise mt-10 md:mt-12 pt-7 md:pt-8 border-t border-[var(--border-soft)]'

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'About Inference',
    url: `${baseUrl}/about`,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'Blog', '@id': baseUrl, name: 'Inference', url: baseUrl },
    mainEntity: {
      '@type': 'Person',
      name: 'Edmo Lima',
      url: 'https://www.edmolima.com',
      sameAs: [baseUrl, 'https://x.com/soedmo', 'https://github.com/edmolima'],
      worksFor: { '@type': 'Organization', name: 'Dataqore' },
      alumniOf: [
        { '@type': 'Organization', name: 'Nubank' },
        { '@type': 'Organization', name: 'C6 Bank' },
        { '@type': 'Organization', name: 'Creditas' },
        { '@type': 'Organization', name: 'OneFootball' },
      ],
      knowsAbout: [
        'high-availability systems',
        'distributed systems',
        'resilience engineering',
        'systems at scale',
        'fintech infrastructure',
        'adtech infrastructure',
        'building software for the age of AI',
        'reliable and deterministic systems',
        'AI agents',
        'idempotency',
      ],
    },
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${baseUrl}/about` },
    ],
  }

  return (
    <section aria-label="About">
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <header className="rise pt-2 md:pt-6">
        <h1 className="post-title font-medium tracking-tight">About</h1>
        <p className="mt-4 text-[1.0625rem] text-[var(--muted)]">
          What this blog is, and who writes it.
        </p>
      </header>

      <section aria-label="This blog" className={section} style={{ animationDelay: '90ms' }}>
        <SectionHead no="1" title="This blog" />
        <p className="spec-indent mt-4 max-w-[38rem] text-lg text-[var(--fg)]" style={{ lineHeight: 1.6 }}>
          The blog is called Inference. It is where I write about building
          software in the age of AI, and it circles one question: what makes an
          intelligent system worth trusting. Everything lands in one feed,{' '}
          <Link href="/inference" className={accentLink}>
            Inference
          </Link>
          , numbered in order of publication. There are four kinds of pieces:
        </p>
        <ul className="list-none p-0 m-0 mt-5 flex flex-col gap-3">
          {TYPES.map((t, i) => (
            <li key={t.href} className="spec-row">
              <span className="spec-no" aria-hidden="true">
                1.{i + 1}
              </span>
              <p className="text-lg text-[var(--muted)]" style={{ lineHeight: 1.6 }}>
                <Link href={t.href} className={`font-medium ${accentLink}`}>
                  {t.name}
                </Link>
                : {t.gloss}
              </p>
            </li>
          ))}
        </ul>
        <p className="spec-indent mt-5 text-[1.0625rem] text-[var(--muted)]">
          What I am doing right now is on{' '}
          <Link href="/now" className={accentLink}>
            Now
          </Link>
          .
        </p>
      </section>

      <section aria-label="Who writes it" className={section} style={{ animationDelay: '180ms' }}>
        <SectionHead no="2" title="Who writes it" />
        <div className="prose spec-indent mt-4 max-w-[40rem]">
          <p>
            I am Edmo Lima. I build Dataqore, a context layer: it connects the
            systems a company already runs and turns them into answers that
            people, and now AI agents, can trust. I designed the whole thing
            before writing a line of code, because the mistakes that cost you
            are the ones you make at the start.
          </p>
          <p>
            Before that, years building high-availability systems in fintech and
            adtech, at Nubank, Creditas, and OneFootball, among others. The kind
            that has to stay up and stay correct under millions of requests,
            where scale and resilience are the actual problem, not an
            afterthought. It taught me the thing that is easy to forget: getting
            software to work once is not the hard part. Keeping it correct when
            everything around it fails is.
          </p>
          <p>
            On the side,{' '}
            <a
              href="https://github.com/edmolima/nanocompile"
              target="_blank"
              rel="noopener noreferrer"
              className={accentLink}
            >
              nanocompile
            </a>{' '}
            and a book on building software you can trust. The full story (bio,
            work, how to reach me) is on my main site,{' '}
            <a
              href="https://www.edmolima.com"
              target="_blank"
              rel="noopener noreferrer"
              className={accentLink}
            >
              edmolima.com
            </a>
            .
          </p>
        </div>
      </section>

      <section aria-label="Elsewhere" className={section} style={{ animationDelay: '270ms' }}>
        <SectionHead no="3" title="Elsewhere" />
        <p className="spec-indent mt-4 max-w-[36rem] text-lg text-[var(--fg)]" style={{ lineHeight: 1.6 }}>
          The main site is{' '}
          <a href="https://www.edmolima.com" target="_blank" rel="noopener noreferrer" className={accentLink}>
            edmolima.com
          </a>
          . I am on{' '}
          <a href="https://x.com/soedmo" target="_blank" rel="noopener noreferrer" className={accentLink}>
            X
          </a>
          , and the code is on{' '}
          <a href="https://github.com/edmolima" target="_blank" rel="noopener noreferrer" className={accentLink}>
            GitHub
          </a>
          . Corrections and arguments are welcome.
        </p>
      </section>
    </section>
  )
}
