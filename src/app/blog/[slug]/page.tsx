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
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: `${baseUrl}/blog/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

export default async function Blog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPosts().find((post) => post.slug === slug)

  if (!post) {
    notFound()
  }

  return (
    <section>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${baseUrl}${post.metadata.image}`
              : `/og?title=${encodeURIComponent(post.metadata.title)}`,
            url: `${baseUrl}/blog/${post.slug}`,
            author: {
              '@type': 'Person',
              name: 'My Portfolio',
            },
          }),
        }}
      />
      <h1 className="title font-bold tracking-tight mb-3 md:mb-4" style={{ fontSize: '3rem' }}>
        {post.metadata.title}
      </h1>
      <div className="flex justify-between items-center mt-2 mb-4 text-xs md:text-sm">
        <p className="text-xs md:text-sm text-[#555555] dark:text-[#B3B3B3]">
          {formatDate(post.metadata.publishedAt)}
        </p>
      </div>
      {post.metadata.tags && post.metadata.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 md:gap-2 mb-6 md:mb-8">
          {post.metadata.tags.map((tag) => (
            <Link
              key={tag}
              href={`/tags/${tag}`}
              className="no-underline px-2 py-0.5 md:py-1 text-xs rounded bg-white dark:bg-[#1E1E1E] text-[#2E2E2E] dark:text-[#E6E6E6] hover:bg-[#FFFFFF] dark:hover:bg-[#2A2A2A] transition-colors border border-[#DDDDDD] dark:border-[#333333]"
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
