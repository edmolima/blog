import { baseUrl } from '@/app/sitemap'
import { CustomMDX } from '@/components/mdx'
import { getBlogPosts } from '@/components/utils'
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
      <header className="mb-8 md:mb-10">
        {post.metadata.tags && post.metadata.tags.length > 0 && (
          <Link
            href={`/tags/${post.metadata.tags[0]}`}
            className="no-underline eyebrow text-[#FF6F61]"
            aria-label={`View posts tagged with ${post.metadata.tags[0]}`}
          >
            {post.metadata.tags[0]}
          </Link>
        )}
        <h1 className="title post-title font-medium tracking-tight mt-2 mb-4">
          {post.metadata.title}
        </h1>
        {post.metadata.summary && (
          <p className="deck text-[#555555] dark:text-[#B3B3B3]">
            {post.metadata.summary}
          </p>
        )}
        <div className="mt-5 md:mt-6 pb-4 border-b border-black/10 dark:border-white/10 text-sm text-[#555555] dark:text-[#B3B3B3]">
          <span>Edmo Lima</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.metadata.publishedAt}>
            {new Date(post.metadata.publishedAt).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
          </time>
        </div>
      </header>
      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
      {post.metadata.tags && post.metadata.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-black/10 dark:border-white/10 text-sm" role="list" aria-label="Post tags">
          <span className="text-[#555555] dark:text-[#B3B3B3]">tags: </span>
          {post.metadata.tags.map((tag, index) => (
            <span key={tag} role="listitem">
              <Link
                href={`/tags/${tag}`}
                className="text-[#2E2E2E] dark:text-[#E6E6E6] hover:underline hover:decoration-[rgb(255,111,97)]"
                aria-label={`View posts tagged with ${tag}`}
              >
                {tag}
              </Link>
              {index < (post.metadata.tags?.length ?? 0) - 1 && <span className="text-[#555555] dark:text-[#B3B3B3]">, </span>}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
