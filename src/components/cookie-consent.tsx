'use client'

import { GoogleAnalytics } from '@next/third-parties/google'
import { useEffect, useState } from 'react'

type Consent = 'accepted' | 'declined'

/**
 * LGPD/GDPR consent gate for Google Analytics. GA (which sets cookies) loads
 * only after the visitor accepts; declining keeps it off. Vercel Analytics is
 * cookieless and lives in the layout, so it is not gated here.
 * `undefined` = not yet read from storage (render nothing, avoids a flash).
 */
export function CookieConsent({ gaId }: { gaId: string }) {
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined)

  useEffect(() => {
    const stored = localStorage.getItem('consent')
    setConsent(stored === 'accepted' || stored === 'declined' ? stored : null)
  }, [])

  const choose = (value: Consent) => {
    try {
      localStorage.setItem('consent', value)
    } catch {}
    setConsent(value)
  }

  return (
    <>
      {consent === 'accepted' && <GoogleAnalytics gaId={gaId} />}

      {consent === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="no-print fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 md:p-6"
        >
          <div className="consent-card flex w-full max-w-2xl flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 sm:flex-row sm:items-center sm:gap-4 md:p-5">
            <p className="flex-1 text-sm text-[var(--muted)]" style={{ lineHeight: 1.5 }}>
              This site uses analytics cookies to understand what gets read. No
              ads, and no tracking across other sites.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => choose('declined')}
                className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--fg)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => choose('accepted')}
                className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-sm font-medium text-white hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
