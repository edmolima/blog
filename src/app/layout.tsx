import Footer from '@/components/footer'
import { Navbar } from '@/components/nav'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import type { Metadata } from 'next'
import '../app/globals.css'
import { baseUrl } from './sitemap'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Looped by Edmo Lima - Software Engineering Blog',
    template: '%s | Edmo Lima',
  },
  description: 'Software engineering insights on architecture, development practices, and building better systems.',
  keywords: ['software engineering', 'architecture', 'system design', 'development', 'programming', 'algorithms', 'backend', 'frontend'],
  authors: [{ name: 'Edmo Lima', url: 'https://www.edmolima.com' }],
  creator: 'Edmo Lima',
  openGraph: {
    title: 'Looped by Edmo Lima',
    description: 'Software engineering insights on architecture, development practices, and building better systems.',
    url: baseUrl,
    siteName: 'Looped by Edmo Lima',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/og?title=${encodeURIComponent('Looped by Edmo Lima')}`,
        width: 1200,
        height: 630,
        alt: 'Looped by Edmo Lima - Software Engineering Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Looped by Edmo Lima',
    description: 'Software engineering insights on architecture, development practices, and building better systems.',
    creator: '@edmolima',
    images: [`${baseUrl}/og?title=${encodeURIComponent('Looped by Edmo Lima')}`],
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
  return (
    <html
      lang="en"
      className={cx(
        'text-[#2E2E2E] bg-[#F5F2E9] dark:text-[#E6E6E6] dark:bg-[#121212]',
        GeistSans.variable,
        GeistMono.variable
      )}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <meta name="theme-color" content="#F5F2E9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)" />
        {/* Preconnect to Google Fonts and load Source Serif 4 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400;1,8..60,500;1,8..60,600;1,8..60,700&display=swap" rel="stylesheet" />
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
        </main>
      </body>
    </html>
  )
}