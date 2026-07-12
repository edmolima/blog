'use client'

import { useEffect, useRef } from 'react'

/**
 * A hairline rail at the top of the viewport that fills as you read.
 * The one moment of motion on the essay page. Driven by rAF so the scroll
 * handler never does layout work on the main thread; width is a transform so
 * it stays off the paint path. Honors prefers-reduced-motion by dropping the
 * easing transition (the bar still tracks position, it just does not glide).
 */
export function ReadingProgress() {
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fill = fillRef.current
    if (!fill) return

    let ticking = false

    const update = () => {
      ticking = false
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0
      fill.style.transform = `scaleX(${p})`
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
