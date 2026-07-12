'use client'

import { useEffect } from 'react'

// Catches errors in the root layout itself. It replaces the whole document,
// so it must render its own <html>/<body> and cannot rely on the app's CSS.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[global error]', error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F5F2E9',
          color: '#141B34',
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}
      >
        <main style={{ maxWidth: '32rem', padding: '2rem', textAlign: 'left' }}>
          <p
            style={{
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#4C5470',
              margin: 0,
            }}
          >
            Error
          </p>
          <h1 style={{ fontSize: '2rem', margin: '0.75rem 0 0', fontWeight: 500 }}>
            Something broke
          </h1>
          <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: '#4C5470' }}>
            The site hit an unexpected error and could not load. It has been
            logged.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '1rem',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '6px',
              background: '#002FA7',
              color: '#fff',
              fontSize: '0.9375rem',
              padding: '0.5rem 1rem',
            }}
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  )
}
