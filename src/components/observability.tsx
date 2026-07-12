'use client'

import { sendGAEvent } from '@next/third-parties/google'
import { useReportWebVitals } from 'next/web-vitals'
import { useEffect } from 'react'

/**
 * Client-side observability: reports Core Web Vitals (LCP, INP, CLS, FCP, TTFB)
 * and uncaught errors / promise rejections. Web Vitals also flow to Vercel
 * Speed Insights independently; this adds them to GA and captures runtime
 * errors as `exception` events. GA delivery is best-effort (nothing ships
 * before analytics consent), but errors are always logged to the console.
 */
export function Observability() {
  useReportWebVitals((metric) => {
    sendGAEvent('event', metric.name, {
      // GA convention: CLS is unitless, scale it up; others are milliseconds
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      metric_id: metric.id,
      metric_rating: metric.rating,
      non_interaction: true,
    })
  })

  useEffect(() => {
    const report = (description: string) => {
      sendGAEvent('event', 'exception', {
        description: description.slice(0, 300),
        fatal: false,
      })
    }
    const onError = (e: ErrorEvent) => {
      console.error('[observability] error:', e.error ?? e.message)
      report(String(e.message ?? 'error'))
    }
    const onRejection = (e: PromiseRejectionEvent) => {
      console.error('[observability] unhandledrejection:', e.reason)
      report(String(e.reason ?? 'unhandledrejection'))
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  return null
}
