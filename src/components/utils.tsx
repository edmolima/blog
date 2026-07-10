import fs from 'fs'
import path from 'path'

export type PieceType = 'essay' | 'note' | 'fragment' | 'definition'

type Metadata = {
  title: string
  publishedAt: string
  summary: string
  image?: string
  imageAlt?: string
  imageCaption?: string
  imageWidth?: string
  imageHeight?: string
  tags?: string[]
  slug?: string
  type?: PieceType
  pos?: string
}

export type Piece = {
  metadata: Metadata
  slug: string
  content: string
}

function parseFrontmatter(fileContent: string) {
  const frontmatterRegex = /---\s*([\s\S]*?)\s*---/
  const match = frontmatterRegex.exec(fileContent)
  const frontMatterBlock = match![1]
  const content = fileContent.replace(frontmatterRegex, '').trim()
  const frontMatterLines = frontMatterBlock.trim().split('\n')
  const metadata: Partial<Metadata> = {}

  frontMatterLines.forEach((line) => {
    const [key, ...valueArr] = line.split(': ')
    let value = valueArr.join(': ').trim()
    value = value.replace(/^['"](.*)['"]$/, '$1') // Remove quotes

    // Parse tags array
    if (key.trim() === 'tags') {
      metadata.tags = value
        .replace(/^\[|\]$/g, '') // Remove brackets
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
    } else {
      metadata[key.trim() as keyof Metadata] = value as any
    }
  })

  return { metadata: metadata as Metadata, content }
}

function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === '.mdx')
}

function readMDXFile(filePath: string) {
  const rawContent = fs.readFileSync(filePath, 'utf-8')
  return parseFrontmatter(rawContent)
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir)
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file))
    // Use slug from frontmatter if available, otherwise fall back to filename
    const slug = metadata.slug || path.basename(file, path.extname(file))

    return {
      metadata,
      slug,
      content,
    }
  })
}

export function getBlogPosts() {
  return getMDXData(path.join(process.cwd(), 'content'))
}

const TYPE_TO_SEGMENT: Record<PieceType, string> = {
  essay: 'essays',
  note: 'notes',
  fragment: 'fragments',
  definition: 'definitions',
}

export function pieceType(piece: { metadata: Metadata }): PieceType {
  return piece.metadata.type ?? 'essay'
}

export function pieceUrl(piece: { metadata: Metadata; slug: string }): string {
  return `/${TYPE_TO_SEGMENT[pieceType(piece)]}/${piece.slug}`
}

export function getPiecesByType(type: PieceType) {
  return getBlogPosts().filter((p) => pieceType(p) === type)
}

export function getAllTags() {
  const posts = getBlogPosts()
  const tagsMap = new Map<string, number>()

  posts.forEach((post) => {
    post.metadata.tags?.forEach((tag) => {
      tagsMap.set(tag, (tagsMap.get(tag) || 0) + 1)
    })
  })

  return Array.from(tagsMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
}

export function getPostsByTag(tag: string) {
  return getBlogPosts().filter((post) =>
    post.metadata.tags?.includes(tag)
  )
}

export function formatDate(date: string, includeRelative = false) {
  const currentDate = new Date()
  if (!date.includes('T')) {
    date = `${date}T00:00:00`
  }
  const targetDate = new Date(date)

  const yearsAgo = currentDate.getFullYear() - targetDate.getFullYear()
  const monthsAgo = currentDate.getMonth() - targetDate.getMonth()
  const daysAgo = currentDate.getDate() - targetDate.getDate()

  let formattedDate = ''

  if (yearsAgo > 0) {
    formattedDate = `${yearsAgo}y ago`
  } else if (monthsAgo > 0) {
    formattedDate = `${monthsAgo}mo ago`
  } else if (daysAgo > 0) {
    formattedDate = `${daysAgo}d ago`
  } else {
    formattedDate = 'Today'
  }

  const fullDate = targetDate.toLocaleString('en-us', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  if (!includeRelative) {
    return fullDate
  }

  return `${fullDate} (${formattedDate})`
}