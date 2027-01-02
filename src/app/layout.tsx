import Footer from '@/components/footer'
import { Navbar } from '@/components/nav'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { CookieConsent } from '@/components/cookie-consent'
import { Observability } from '@/components/observability'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import type { Metadata } from 'next'
import '../app/globals.css'
import { baseUrl } from './sitemap'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Inference by Edmo Lima',
    template: '%s | Edmo Lima',
  },
  description:
    "Edmo Lima builds software for the age of AI. Notes on making intelligent systems reliable and deterministic, and on AI itself from a working engineer's view: realistic, mature, and outside the hype.",
  keywords: [
    'software engineering',
    'age of AI',
    'AI engineering',
    'reliable AI systems',
    'deterministic systems',
    'AI agents',
    'distributed systems',
    'idempotency',
    'Edmo Lima',
    'Dataqore',
  ],
  applicationName: 'Inference',
  category: 'technology',
  authors: [{ name: 'Edmo Lima', url: 'https://www.edmolima.com' }],
  creator: 'Edmo Lima',
  publisher: 'Edmo Lima',
  appleWebApp: { capable: true, title: 'Inference', statusBarStyle: 'default' },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title: 'Inference by Edmo Lima',
    description:
      "Edmo Lima builds software for the age of AI. Notes on making intelligent systems reliable and deterministic, and on AI itself from a working engineer's view: realistic, mature, and outside the hype.",
    url: baseUrl,
    siteName: 'Inference by Edmo Lima',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/og?title=${encodeURIComponent('Inference by Edmo Lima')}`,
        width: 1200,
        height: 630,
        alt: 'Inference by Edmo Lima',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Inference by Edmo Lima',
    description: "Building software for the age of AI. Notes on AI from a working engineer's view: realistic, mature, outside the hype.",
    site: '@typedmo',
    creator: '@typedmo',
    images: [`${baseUrl}/og?title=${encodeURIComponent('Inference by Edmo Lima')}`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: baseUrl,
    types: {
      'application/rss+xml': `${baseUrl}/rss`,
    },
  },
}

const cx = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ')

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? 'G-EZFTG3CLB0'
  return (
    <html
      lang="en"
      className={cx(
        'text-[var(--fg)] bg-[var(--bg)]',
        GeistSans.variable,
        GeistMono.variable
      )}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <meta name="theme-color" content="#F5F2E9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0A0F24" media="(prefers-color-scheme: dark)" />
        {/* Preconnect to Google Fonts. Fraunces = display (Anthropic/Copernicus feel), Newsreader = reading. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500;1,9..144,600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,500;1,6..72,600;1,6..72,700&display=swap" rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const shouldBeDark = theme === 'dark' || (!theme && prefersDark);

                if (shouldBeDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="antialiased max-w-2xl mx-4 mt-4 md:mt-8 lg:mx-auto">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <main id="main-content" className="flex-auto min-w-0 mt-4 md:mt-6 flex flex-col px-2 md:px-0">
          <Navbar />
          {children}
          <Footer />
          <Analytics />
          <SpeedInsights />
          <Observability />
        </main>
        {gaId ? <CookieConsent gaId={gaId} /> : null}
      </body>
    </html>
  )
}