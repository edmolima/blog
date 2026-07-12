import { baseUrl } from '@/app/sitemap'
import { getBlogPosts, pieceType, pieceUrl } from '@/components/utils'

export async function GET(): Promise<Response> {
  const allBlogs = getBlogPosts()

  const itemsXml = allBlogs
    .sort((a, b) => {
      if (new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt)) {
        return -1
      }
      return 1
    })
    .map(
      (post) =>
        `<item>
          <title>${escapeXml(post.metadata.title)}</title>
          <link>${baseUrl}${pieceUrl(post)}</link>
          <description>${escapeXml(post.metadata.summary)}</description>
          <pubDate>${new Date(post.metadata.publishedAt).toUTCString()}</pubDate>
          <guid isPermaLink="true">${baseUrl}${pieceUrl(post)}</guid>
          <author>noreply@edmolima.com (Edmo Lima)</author>
          <category>${escapeXml(pieceType(post))}</category>
          ${post.metadata.tags ? post.metadata.tags.map(tag => `<category>${escapeXml(tag)}</category>`).join('\n          ') : ''}
        </item>`
    )
    .join('\n')

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
    <channel>
        <title>Inference by Edmo Lima</title>
        <link>${baseUrl}</link>
        <description>Edmo Lima on building software for the age of AI: making intelligent systems reliable and deterministic, and taking AI seriously without the hype. Essays, notes, fragments, and definitions.</description>
        <language>en-US</language>
        <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
        <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml"/>
        <managingEditor>noreply@edmolima.com (Edmo Lima)</managingEditor>
        <webMaster>noreply@edmolima.com (Edmo Lima)</webMaster>
        <copyright>Copyright ${new Date().getFullYear()} Edmo Lima. All rights reserved.</copyright>
        <image>
          <url>${baseUrl}/og?title=${encodeURIComponent('Inference by Edmo Lima')}</url>
          <title>Inference by Edmo Lima</title>
          <link>${baseUrl}</link>
        </image>
        ${itemsXml}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      case '"':
        return '&quot;'
      default:
        return c
    }
  })
}