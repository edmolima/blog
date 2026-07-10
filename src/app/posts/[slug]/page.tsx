import { baseUrl } from '@/app/sitemap'
import { CustomMDX } from '@/components/mdx'
import { formatDate, getBlogPosts } from '@/components/utils'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateStaticParams() {
  const posts = getBlogPosts()

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPosts().find((post) => post.slug === slug)
  if (!post) {
    return
  }

  const {
    title,
    publishedAt: publishedTime,
    summary: description,
    image,
  } = post.metadata
  const ogImage = image
    ? image
    : `${baseUrl}/og?title=${encodeURIComponent(title)}`

  return {
    title,
    description,
    authors: [{ name: 'Edmo Lima', url: 'https://www.edmolima.com' }],
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: `${baseUrl}/posts/${post.slug}`,
      siteName: 'Looped by Edmo Lima',
      locale: 'en_US',
      authors: ['Edmo Lima'],
      tags: post.metadata.tags,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@edmolima',
      images: [ogImage],
    },
    alternates: {
      canonical: `${baseUrl}/posts/${post.slug}`,
    },
  }
}

export default async function Blog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPosts().find((post) => post.slug === slug)

  if (!post) {
    notFound()
  }

  const postTags = post.metadata.tags ?? []
  const related = getBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      shared: (p.metadata.tags ?? []).filter((t) => postTags.includes(t)).length,
    }))
    .sort((a, b) => {
      if (b.shared !== a.shared) return b.shared - a.shared
      return (
        new Date(b.post.metadata.publishedAt).getTime() -
        new Date(a.post.metadata.publishedAt).getTime()
      )
    })
    .slice(0, 3)
    .map((r) => r.post)

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${baseUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.metadata.title,
        item: `${baseUrl}/posts/${post.slug}`,
      },
    ],
  }

  const blogPostSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.metadata.title,
    datePublished: post.metadata.publishedAt,
    dateModified: post.metadata.publishedAt,
    description: post.metadata.summary,
    image: post.metadata.image
      ? `${baseUrl}${post.metadata.image}`
      : `${baseUrl}/og?title=${encodeURIComponent(post.metadata.title)}`,
    url: `${baseUrl}/posts/${post.slug}`,
    author: {
      '@type': 'Person',
      name: 'Edmo Lima',
      url: 'https://www.edmolima.com',
    },
    publisher: {
      '@type': 'Person',
      name: 'Edmo Lima',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/posts/${post.slug}`,
    },
    keywords: post.metadata.tags?.join(', '),
    articleBody: post.content.substring(0, 500),
  }

  const postUrl = `${baseUrl}/posts/${post.slug}`
  const shareOnX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    post.metadata.title
  )}&url=${encodeURIComponent(postUrl)}`
  const shareOnLinkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    postUrl
  )}`
  const heroWidth = Number(post.metadata.imageWidth ?? '1200')
  const heroHeight = Number(post.metadata.imageHeight ?? '800')

  return (
    <section>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostSchema),
        }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <header>
        {post.metadata.tags && post.metadata.tags.length > 0 && (
          <Link
            href={`/tags/${post.metadata.tags[0]}`}
            className="no-underline eyebrow text-[#002FA7]"
            aria-label={`View posts tagged with ${post.metadata.tags[0]}`}
          >
            {post.metadata.tags[0]}
          </Link>
        )}
        <h1 className="title post-title font-medium tracking-tight mt-3">
          {post.metadata.title}
        </h1>
        <time
          dateTime={post.metadata.publishedAt}
          className="block mt-4 md:mt-5 text-sm text-[#4C5470] dark:text-[#A4AAC2]"
        >
          {formatDate(post.metadata.publishedAt, false)}
        </time>
      </header>
      {post.metadata.image && (
        <figure className="hero-figure mt-8 md:mt-10">
          <Image
            src={post.metadata.image}
            width={heroWidth}
            height={heroHeight}
            alt={post.metadata.imageAlt ?? post.metadata.title}
            priority
            sizes="(max-width: 672px) 100vw, 672px"
            className="w-full h-auto"
          />
          {post.metadata.imageCaption && (
            <figcaption className="hero-caption">
              {post.metadata.imageCaption}
            </figcaption>
          )}
        </figure>
      )}
      <article className="prose mt-10 md:mt-14">
        <CustomMDX source={post.content} />
      </article>
      <div className="mt-12 md:mt-16">
        <Link
          href="/"
          className="no-underline text-[#002FA7] font-medium hover:underline underline-offset-4"
        >
          Read more essays &rarr;
        </Link>
      </div>
      <div className="mt-8 md:mt-10 flex items-center gap-3">
        <span className="eyebrow text-[#4C5470] dark:text-[#A4AAC2]">Share</span>
        <a
          href={shareOnX}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className="no-underline inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141B34]/15 dark:border-white/15 text-[#141B34] dark:text-[#E8EAF3] hover:border-[#002FA7] hover:text-[#002FA7] transition-colors"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644z" />
          </svg>
        </a>
        <a
          href={shareOnLinkedIn}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          className="no-underline inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141B34]/15 dark:border-white/15 text-[#141B34] dark:text-[#E8EAF3] hover:border-[#002FA7] hover:text-[#002FA7] transition-colors"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
          </svg>
        </a>
      </div>
      {related.length > 0 && (
        <aside
          className="mt-14 md:mt-16 pt-8 md:pt-10 border-t border-[#141B34]/10 dark:border-white/10"
          aria-label="Related content"
        >
          <h2 className="eyebrow text-[#4C5470] dark:text-[#A4AAC2] mb-5">
            Related content
          </h2>
          <ul className="flex flex-col gap-5">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/posts/${r.slug}`} className="no-underline group flex flex-col gap-1">
                  <span className="text-base md:text-lg text-[#141B34] dark:text-[#E8EAF3] group-hover:text-[#002FA7] transition-colors">
                    {r.metadata.title}
                  </span>
                  <time dateTime={r.metadata.publishedAt} className="text-sm text-[#4C5470] dark:text-[#A4AAC2]">
                    {formatDate(r.metadata.publishedAt, false)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </section>
  )
}
