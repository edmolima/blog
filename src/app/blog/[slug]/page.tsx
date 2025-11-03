import { baseUrl } from '@/app/sitemap'
import { CustomMDX } from '@/components/mdx'
import { formatDate, getBlogPosts } from '@/components/utils'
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
      url: `${baseUrl}/blog/${post.slug}`,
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
      canonical: `${baseUrl}/blog/${post.slug}`,
    },
  }
}

export default async function Blog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPosts().find((post) => post.slug === slug)

  if (!post) {
    notFound()
  }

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
        item: `${baseUrl}/blog/${post.slug}`,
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
    url: `${baseUrl}/blog/${post.slug}`,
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
      '@id': `${baseUrl}/blog/${post.slug}`,
    },
    keywords: post.metadata.tags?.join(', '),
    articleBody: post.content.substring(0, 500),
  }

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
      <h1 className="title font-bold tracking-tight mb-3 md:mb-4 underline decoration-[rgb(255,111,97)]" style={{ fontSize: '3rem' }}>
        {post.metadata.title}
      </h1>
      <div className="flex justify-between items-center mt-2 mb-4 text-xs md:text-sm">
        <time
          className="text-xs md:text-sm text-[#555555] dark:text-[#B3B3B3]"
          dateTime={post.metadata.publishedAt}
        >
          {formatDate(post.metadata.publishedAt)}
        </time>
      </div>
      {post.metadata.tags && post.metadata.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 md:gap-2 mb-6 md:mb-8" role="list" aria-label="Post tags">
          {post.metadata.tags.map((tag) => (
            <Link
              key={tag}
              href={`/tags/${tag}`}
              className="no-underline px-2 py-0.5 md:py-1 text-xs rounded bg-white dark:bg-[#1E1E1E] text-[#2E2E2E] dark:text-[#E6E6E6] hover:bg-[#FFFFFF] dark:hover:bg-[#2A2A2A] transition-colors border border-[#DDDDDD] dark:border-[#333333]"
              role="listitem"
              aria-label={`View posts tagged with ${tag}`}
            >
              {tag}
            </Link>
          ))}
        </div>
      )}
      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
    </section>
  )
}
