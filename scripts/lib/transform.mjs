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
