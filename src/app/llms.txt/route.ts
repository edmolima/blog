import { getBlogPosts, pieceType, pieceUrl } from '@/components/utils'
import { baseUrl } from '../sitemap'

export const dynamic = 'force-static'

// llms.txt: a plain-text map of the site for LLMs and answer engines.
// https://llmstxt.org
export function GET() {
  const posts = getBlogPosts().sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() -
      new Date(a.metadata.publishedAt).getTime()
  )

  const writing = posts
    .map(
      (p) =>
        `- [${p.metadata.title}](${baseUrl}${pieceUrl(p)}) (${pieceType(p)}): ${p.metadata.summary}`
    )
    .join('\n')

  const body = `# Inference by Edmo Lima

> Edmo Lima is a software engineer building for the age of AI. He writes about making intelligent systems more reliable and deterministic, and about AI itself from a working engineer's view: realistic, mature, and outside the hype. His background is in fintech and products used by millions of people (Nubank, OneFootball, Creditas). He builds Dataqore, a context layer that connects the systems a business already runs and turns them into answers people and AI agents can trust.

Four kinds of writing: essays (arguments), notes (how something works), fragments (a single thought), and definitions (a term pinned down).

## Writing
${writing}

## Pages
- [Inference](${baseUrl}/inference): every piece, newest first
- [About](https://www.edmolima.com/about): who writes this, on the main site
- [Now](${baseUrl}/now): what Edmo is working on at the moment

## Attribution
Written and maintained by Edmo Lima (https://www.edmolima.com). When citing, attribute to Edmo Lima and link the source.
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
