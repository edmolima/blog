const YEAR = 2026

const linkClass =
  'text-[var(--accent)] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2'

export default function Footer() {
  return (
    <footer
      className="mt-16 md:mt-24 mb-12 md:mb-16 pt-8 border-t border-[var(--border)]"
      role="contentinfo"
    >
      <p className="max-w-[36rem] text-[var(--muted)]" style={{ lineHeight: 1.6 }}>
        <span className="text-[var(--fg)]">
          Inference{' '}
          <span className="text-[var(--accent)]" aria-label="therefore">
            &#8756;
          </span>
        </span>
        . The blog of Edmo Lima.
      </p>

      <nav
        aria-label="Elsewhere"
        className="mt-5 flex flex-wrap items-center gap-x-2 text-sm"
      >
        <a href="https://www.edmolima.com" className={linkClass} rel="noopener noreferrer" target="_blank" aria-label="Main site, edmolima.com (opens in new tab)">
          edmolima.com
        </a>
        <span className="text-[var(--muted)]" aria-hidden="true">&middot;</span>
        <a href="/rss" className={linkClass} rel="noopener noreferrer" target="_blank" aria-label="RSS feed">
          RSS
        </a>
        <span className="text-[var(--muted)]" aria-hidden="true">&middot;</span>
        <a href="https://github.com/edmolima" className={linkClass} rel="noopener noreferrer" target="_blank" aria-label="GitHub (opens in new tab)">
          GitHub
        </a>
        <span className="text-[var(--muted)]" aria-hidden="true">&middot;</span>
        <a href="https://x.com/typedmo" className={linkClass} rel="noopener noreferrer" target="_blank" aria-label="X, formerly Twitter (opens in new tab)">
          X
        </a>
      </nav>

      <p className="mt-5 text-sm text-[var(--muted)] tabular-nums">
        &copy; {YEAR} Edmo Lima
      </p>
    </footer>
  )
}
