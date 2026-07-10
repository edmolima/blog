import { getBlogPosts, pieceUrl } from '@/components/utils'
import { BlogPosts } from '../components/posts'
import { baseUrl } from './sitemap'

export default function Page() {
  const allPosts = getBlogPosts()

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Looped by Edmo Lima',
    description: 'Software engineering insights on architecture, development practices, and building better systems.',
    url: baseUrl,
    author: {
      '@type': 'Person',
      name: 'Edmo Lima',
      url: 'https://www.edmolima.com',
    },
    blogPost: allPosts.slice(0, 10).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.metadata.title,
      datePublished: post.metadata.publishedAt,
      url: `${baseUrl}${pieceUrl(post)}`,
      author: {
        '@type': 'Person',
        name: 'Edmo Lima',
      },
    })),
  }

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Looped by Edmo Lima',
    description: 'Software engineering insights on architecture, development practices, and building better systems.',
    url: baseUrl,
    author: {
      '@type': 'Person',
      name: 'Edmo Lima',
      url: 'https://www.edmolima.com',
    },
    inLanguage: 'en-US',
  }

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogSchema),
        }}
      />
      <div className="max-w-xl">
        <section aria-label="Main content">
          <h1 className="mb-6 md:mb-8 font-semibold tracking-wide" style={{ color: '#002FA7', fontSize: '4rem' }}>
            Looped by Edmo
          </h1>
          <p className="mb-4 text-base md:text-lg leading-relaxed">
            {`What I'm learning, what I know, and what I'm learning again.
            Essays on timeless fundamentals and evolving ideas in software engineering.`}
          </p>
          <div className="my-6 md:my-8">
            <h2 className="mb-3 md:mb-4 text-xl md:text-2xl underline decoration-[#141B34] dark:decoration-white decoration-1 underline-offset-5" style={{ color: '#002FA7' }}>Articles</h2>
            <BlogPosts />
          </div>
        </section>
      </div>
    </>
  )
}