import { getAllTags, getBlogPosts, pieceUrl } from '@/components/utils'
import type { MetadataRoute } from 'next'

export const baseUrl = 'https://blog.edmolima.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allPosts = getBlogPosts()

  // Sort posts by date to find the most recent
  const sortedPosts = [...allPosts].sort((a, b) =>
    new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime()
  )

  const mostRecentPostDate = sortedPosts.length > 0
    ? sortedPosts[0].metadata.publishedAt
    : new Date().toISOString().split('T')[0]

  const blogs = allPosts.map((post) => ({
    url: `${baseUrl}${pieceUrl(post)}`,
    lastModified: post.metadata.publishedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const tags = getAllTags().map(({ tag }) => ({
    url: `${baseUrl}/tags/${tag}`,
    lastModified: mostRecentPostDate,
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }))

  const routes = [
    {
      url: baseUrl,
      lastModified: mostRecentPostDate,
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tags`,
      lastModified: mostRecentPostDate,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ]

  return [...routes, ...blogs, ...tags]
}
