import { getBlogPosts, getAllTags } from '@/components/utils'
import type { MetadataRoute } from 'next'

export const baseUrl = 'https://blog.edmolima.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogs = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const tags = getAllTags().map(({ tag }) => ({
    url: `${baseUrl}/tags/${tag}`,
    lastModified: new Date().toISOString().split('T')[0],
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  const routes = ['', '/tags'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split('T')[0],
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.9,
  }))

  return [...routes, ...blogs, ...tags]
}
