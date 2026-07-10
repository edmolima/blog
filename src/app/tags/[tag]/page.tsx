import { baseUrl } from '@/app/sitemap'
import { formatDate, getAllTags, getPostsByTag, pieceUrl } from '@/components/utils'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateStaticParams() {
  const tags = getAllTags()
  return tags.map(({ tag }) => ({
    tag,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag } = await params
  const posts = getPostsByTag(tag)
  const count = posts.length

  return {
    title: `Posts tagged "${tag}"`,
    description: `Browse ${count} article${count !== 1 ? 's' : ''} about ${tag}. Software engineering insights and best practices.`,
    openGraph: {
      title: `Posts tagged "${tag}" | Edmo Lima`,
      description: `Browse ${count} article${count !== 1 ? 's' : ''} about ${tag}`,
      url: `${baseUrl}/tags/${tag}`,
      type: 'website',
    },
    alternates: {
      canonical: `${baseUrl}/tags/${tag}`,
    },
  }
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>
}) {
  const { tag } = await params
  const posts = getPostsByTag(tag)

  if (posts.length === 0) {
    notFound()
  }

  return (
    <section className="max-w-xl">
      <h1 className="mb-2 text-2xl font-semibold tracking-tighter">
        Posts tagged "{tag}"
      </h1>
      <nav aria-label="Breadcrumb">
        <Link
          href="/tags"
          className="text-sm text-[#4C5470] dark:text-[#A4AAC2] hover:text-[#141B34] dark:hover:text-[#E8EAF3]"
          aria-label="Back to all tags"
        >
          ← All tags
        </Link>
      </nav>
      <div className="my-8" role="list" aria-label={`Posts tagged with ${tag}`}>
        {posts
          .sort((a, b) => {
            if (
              new Date(a.metadata.publishedAt) >
              new Date(b.metadata.publishedAt)
            ) {
              return -1
            }
            return 1
          })
          .map((post) => (
            <Link
              key={post.slug}
              className="flex flex-col space-y-1 mb-4"
              href={pieceUrl(post)}
              role="listitem"
            >
              <div className="w-full flex flex-col md:flex-row space-x-0 md:space-x-2">
                <time
                  className="text-[#4C5470] dark:text-[#A4AAC2] w-[120px] tabular-nums"
                  dateTime={post.metadata.publishedAt}
                >
                  {formatDate(post.metadata.publishedAt, false)}
                </time>
                <span className="text-[#141B34] dark:text-[#E8EAF3] tracking-tight">
                  {post.metadata.title}
                </span>
              </div>
            </Link>
          ))}
      </div>
    </section>
  )
}
