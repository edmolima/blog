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
