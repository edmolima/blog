import Link from 'next/link'
import { ThemeToggle } from './theme-toggle'

const navItems = {
  '/': { name: 'Home' },
  '/now': { name: 'Now' },
  'https://www.edmolima.com/about': { name: 'About' },
}

export function Navbar() {
  return (
    <aside className="mb-8 md:mb-12 tracking-tight">
      <div className="lg:sticky lg:top-20">
        <nav
          className="flex items-center justify-between gap-4 fade md:overflow-auto scroll-pr-6"
          id="nav"
          role="navigation"
          aria-label="Main navigation"
        >
          <div className="flex items-center gap-4 md:gap-6 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 no-underline hover:opacity-70 transition-opacity"
              style={{ backgroundImage: 'none' }}
              aria-label="Home - Inference by Edmo Lima"
            >
              <span className="font-mono text-[var(--accent)] text-2xl md:text-3xl font-bold leading-none">
                ∴
              </span>
              <span className="text-[0.9375rem] tracking-tight text-[var(--fg)] whitespace-nowrap">
                Inference{' '}
                <span className="text-[var(--muted)] hidden sm:inline">by Edmo Lima</span>
              </span>
            </Link>

            <div className="flex items-center gap-4 md:gap-5 text-[0.9375rem]">
              {Object.entries(navItems).map(([path, { name }]) => (
                <Link
                  key={path}
                  href={path}
                  className="text-[var(--fg)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>

          <ThemeToggle />
        </nav>
      </div>
    </aside>
  )
}
