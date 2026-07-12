'use client'

import { sendGAEvent } from '@next/third-parties/google'
import { useEffect, useRef } from 'react'

/**
 * A hairline rail at the top of the viewport that fills as you read, and the
 * source of reading-depth analytics: it fires a GA `scroll_depth` event as the
 * reader crosses 25/50/75/100% of the page (each once). Driven by one rAF loop
 * so there is no extra scroll listener. Honors prefers-reduced-motion for the
 * bar's easing (the analytics fire regardless).
 */
const MILESTONES = [25, 50, 75, 100]

export function ReadingProgress() {
  const fillRef = useRef<HTMLDivElement>(null)
  const firedRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    const fill = fillRef.current
    if (!fill) return

    let ticking = false
    let readComplete = false
    const start = performance.now()
    const fired = firedRef.current

    const update = () => {
      ticking = false
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0
      fill.style.transform = `scaleX(${p})`

      const pct = p * 100
      for (const m of MILESTONES) {
        if (pct >= m && !fired.has(m)) {
          fired.add(m)
          sendGAEvent('event', 'scroll_depth', { percent: m })
        }
      }

      // Read complete: reached the end AND spent at least 15s (filters skimmers)
      const seconds = (performance.now() - start) / 1000
      if (!readComplete && pct >= 90 && seconds >= 15) {
        readComplete = true
        sendGAEvent('event', 'read_complete', { seconds: Math.round(seconds) })
      }
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="reading-progress" aria-hidden="true">
      <div ref={fillRef} className="reading-progress-fill" />
    </div>
  )
}
