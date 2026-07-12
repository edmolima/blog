'use client'

import { sendGAEvent } from '@next/third-parties/google'
import Link from 'next/link'
import { useEffect } from 'react'

const accentLink =
  'text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[route error]', error)
    sendGAEvent('event', 'exception', {
      description: `route: ${(error?.message ?? 'error').slice(0, 260)}`,
      fatal: false,
    })
  }, [error])

  return (
    <section aria-label="Error">
      <header className="rise pt-2 md:pt-6">
        <p className="eyebrow text-[var(--muted)]">Error</p>
        <h1 className="post-title font-medium tracking-tight mt-4">Something broke</h1>
        <p className="mt-5 max-w-[34rem] text-lg text-[var(--fg)]" style={{ lineHeight: 1.6 }}>
          Something on this page failed. That is on me, not you. It has been
          logged; try again, or head back to the writing.
        </p>
      </header>
      <div className="rise mt-8 flex items-center gap-5" style={{ animationDelay: '90ms' }}>
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
        >
          Try again
        </button>
        <Link href="/" className={accentLink}>
          Go home
        </Link>
      </div>
    </section>
  )
}
