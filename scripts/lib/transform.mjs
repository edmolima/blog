export function slugify(input) {
  return String(input)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function transformBody(markdown) {
  let body = String(markdown).replace(/\r\n/g, '\n')

  // Obsidian comments %%...%%
  body = body.replace(/%%[\s\S]*?%%/g, '')

  // Leading hero embed ![[file]]
  let hero = null
  body = body.replace(/^\s*!\[\[([^\]]+?)\]\]\s*\n?/, (_m, name) => {
    hero = name.trim()
    return ''
  })

  // Remaining inline embeds ![[file]] -> ![](/file)
  const inlineImages = []
  body = body.replace(/!\[\[([^\]]+?)\]\]/g, (_m, name) => {
    const file = name.trim()
    inlineImages.push(file)
    return `![](/${file})`
  })

  // Wikilinks [[Page|Label]] -> Label ; [[Page]] -> Page
  body = body.replace(/\[\[([^\]]+?)\]\]/g, (_m, inner) => {
    const parts = inner.split('|')
    return (parts[1] ?? parts[0]).trim()
  })

  return { body: body.trim(), hero, inlineImages }
}

// Note: values are not escaped; this relies on the blog parser's greedy
// outer-quote strip (src/components/utils.tsx) so embedded quotes round-trip,
// but values must stay single-line.
const dq = (s) => `"${String(s).replace(/\s+/g, ' ').trim()}"`
const sq = (s) => `'${String(s)}'`

export function emitFrontmatter(meta) {
  const lines = ['---']
  lines.push(`title: ${dq(meta.title)}`)
  lines.push(`publishedAt: ${sq(meta.publishedAt)}`)
  lines.push(`summary: ${dq(meta.summary)}`)
  lines.push(`tags: [${meta.tags.join(', ')}]`)
  lines.push(`slug: ${sq(meta.slug)}`)
  lines.push(`type: ${meta.type}`)
  if (meta.image) lines.push(`image: ${sq(meta.image)}`)
  if (meta.imageAlt) lines.push(`imageAlt: ${dq(meta.imageAlt)}`)
  if (meta.imageCaption) lines.push(`imageCaption: ${dq(meta.imageCaption)}`)
  if (meta.imageWidth) lines.push(`imageWidth: ${sq(String(meta.imageWidth))}`)
  if (meta.imageHeight) lines.push(`imageHeight: ${sq(String(meta.imageHeight))}`)
  if (meta.pos) lines.push(`pos: ${sq(meta.pos)}`)
  lines.push('---')
  return lines.join('\n')
}

export const VALID_TYPES = ['essay', 'note', 'fragment', 'definition']

function toISODate(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10)
  return String(d).slice(0, 10)
}

export function deriveMeta(data, fileName, { today, hero }) {
  const errors = []
  const type = String(data.type ?? '').trim()
  if (!VALID_TYPES.includes(type)) errors.push(`invalid or missing type: "${type}"`)

  if (!data.summary || !String(data.summary).trim()) errors.push('missing summary')

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : []
  if (tags.length === 0) errors.push('missing tags')

  if (errors.length) return { ok: false, meta: null, errors }

  const title = (data.title ? String(data.title) : fileName.replace(/\.md$/i, '')).trim()
  const slug = slugify(data.slug ? String(data.slug) : title)
  const publishedAt = data.date ? toISODate(data.date) : today
  const summary = String(data.summary).replace(/\s+/g, ' ').trim()
  const imageName = data.image ? String(data.image).replace(/^\//, '') : hero
  const image = imageName ? `/${imageName}` : undefined

  const meta = { title, slug, publishedAt, summary, tags, type, image }
  if (data.imageAlt) meta.imageAlt = String(data.imageAlt)
  if (data.imageCaption) meta.imageCaption = String(data.imageCaption)
  if (data.imageWidth) meta.imageWidth = String(data.imageWidth)
  if (data.imageHeight) meta.imageHeight = String(data.imageHeight)
  if (data.pos) meta.pos = String(data.pos)
  return { ok: true, meta, errors: [] }
}
