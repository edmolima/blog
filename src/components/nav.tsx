import Link from 'next/link'
import { ThemeToggle } from './theme-toggle'

const navItems = {
  '/': {
    name: 'home',
  },
  '/tags': {
    name: 'tags',
  },
  'https://www.edmolima.com/about': {
    name: 'about',
  },
}

export function Navbar() {
  return (
    <aside className="-ml-[8px] mb-6 md:mb-10 tracking-tight">
      <div className="lg:sticky lg:top-20">
        <nav
          className="flex flex-row items-center justify-between relative px-0 pb-0 fade md:overflow-auto scroll-pr-6 md:relative"
          id="nav"
          role="navigation"
          aria-label="Main navigation"
        >
          <div className="flex flex-row items-center space-x-0 pr-4 md:pr-10">
            <Link
              href="/"
              className="flex items-center py-1 px-2 m-1 mr-1 md:mr-2 font-mono text-[rgb(255,111,97)] text-2xl md:text-3xl font-bold hover:opacity-70 transition-opacity"
              style={{ textDecoration: 'none', backgroundImage: 'none' }}
              aria-label="Home - Looped by Edmo"
            >
              ∞
            </Link>
            {Object.entries(navItems).map(([path, { name }]) => {
              const isExternal = path.startsWith('http')
              const className = "transition-all hover:text-neutral-800 dark:hover:text-neutral-200 flex align-middle relative py-1 px-1.5 md:px-2 m-1 text-sm md:text-base"

              if (isExternal) {
                return (
                  <a
                    key={path}
                    href={path}
                    className={className}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} (opens in new tab)`}
                  >
                    {name}
                  </a>
                )
              }

              return (
                <Link
                  key={path}
                  href={path}
                  className={className}
                >
                  {name}
                </Link>
              )
            })}
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </aside>
  )
}