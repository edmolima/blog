function ArrowIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2.07102 11.3494L0.963068 10.2415L9.2017 1.98864H2.83807L2.85227 0.454545H11.8438V9.46023H10.2955L10.3097 3.09659L2.07102 11.3494Z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="mb-12 md:mb-16" role="contentinfo">
      <nav aria-label="Footer links">
        <ul className="text-sm md:font-sm mt-6 md:mt-8 flex flex-col space-x-0 space-y-2 text-neutral-600 md:flex-row md:space-x-4 md:space-y-0 md:items-center dark:text-neutral-300">
          <li>
            <a
              className="flex items-center transition-all hover:text-neutral-800 dark:hover:text-neutral-100 py-1"
              rel="noopener noreferrer"
              target="_blank"
              href="/rss"
              aria-label="RSS Feed"
            >
              <ArrowIcon />
              <span className="ml-2 flex items-center">rss</span>
            </a>
          </li>
          <li>
            <a
              className="flex items-center transition-all hover:text-neutral-800 dark:hover:text-neutral-100 py-1"
              rel="noopener noreferrer"
              target="_blank"
              href="https://github.com/edmolima"
              aria-label="GitHub Profile (opens in new tab)"
            >
              <ArrowIcon />
              <span className="ml-2 flex items-center">github</span>
            </a>
          </li>
          <li>
            <a
              className="flex items-center transition-all hover:text-neutral-800 dark:hover:text-neutral-100 py-1"
              rel="noopener noreferrer"
              target="_blank"
              href="https://www.edmolima.com"
              aria-label="Personal Website (opens in new tab)"
            >
              <ArrowIcon />
              <span className="ml-2 flex items-center">website</span>
            </a>
          </li>
        </ul>
      </nav>
      <p className="mt-6 md:mt-8 text-sm text-neutral-600 dark:text-neutral-300">
        © {new Date().getFullYear()} Edmo Lima
      </p>
    </footer>
  )
}