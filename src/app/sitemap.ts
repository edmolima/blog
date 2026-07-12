import {
  getBlogPosts,
  getPiecesByType,
  pieceUrl,
  type PieceType,
} from '@/components/utils'
import type { MetadataRoute } from 'next'

export const baseUrl = 'https://blog.edmolima.com'

const today = () => new Date().toISOString().split('T')[0]

// Latest publish date in a set (ISO dates sort lexicographically).
function maxDate(dates: string[]): string {
  if (dates.length === 0) return today()
  const sorted = [...dates].sort()
  return sorted[sorted.length - 1]
}

const TYPE_SEGMENTS: Array<[PieceType, string]> = [
  ['essay', 'essays'],
  ['note', 'notes'],
  ['fragment', 'fragments'],
  ['definition', 'definitions'],
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allPosts = getBlogPosts()
  const mostRecent = maxDate(allPosts.map((p) => p.metadata.publishedAt))

  const pieces = allPosts.map((post) => ({
    url: `${baseUrl}${pieceUrl(post)}`,
    lastModified: post.metadata.publishedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  // Only advertise type indexes that actually have pieces, and only as fresh
  // as their most recent one. Empty indexes stay out of the sitemap.
  const typeIndexes = TYPE_SEGMENTS.filter(
    ([type]) => getPiecesByType(type).length > 0
  ).map(([type, seg]) => ({
    url: `${baseUrl}/${seg}`,
    lastModified: maxDate(getPiecesByType(type).map((p) => p.metadata.publishedAt)),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  const routes = [
    { url: baseUrl, lastModified: mostRecent, changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: mostRecent, changeFrequency: 'monthly' as const, priority: 0.6 },
    { url: `${baseUrl}/now`, lastModified: mostRecent, changeFrequency: 'weekly' as const, priority: 0.6 },
  ]

  return [...routes, ...typeIndexes, ...pieces]
}
