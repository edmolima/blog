import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import matter from 'gray-matter'
import { imageSize } from 'image-size'
import { transformBody, deriveMeta, emitFrontmatter } from './lib/transform.mjs'

const ROOT = process.cwd()
const CONTENT_DIR = path.join(ROOT, 'content')
const PUBLIC_DIR = path.join(ROOT, 'public')
const args = process.argv.slice(2)
const DRY = args.includes('--dry')
const PUSH = args.includes('--push')

// Load VAULT_DIR from env, falling back to a KEY=VALUE line in .env.local.
function vaultDir() {
  if (process.env.VAULT_DIR) return process.env.VAULT_DIR
  const envLocal = path.join(ROOT, '.env.local')
  if (fs.existsSync(envLocal)) {
    for (const line of fs.readFileSync(envLocal, 'utf-8').split('\n')) {
      const m = line.match(/^\s*VAULT_DIR\s*=\s*(.+?)\s*$/)
      if (m) return m[1].replace(/^['"]|['"]$/g, '')
    }
  }
  return null
}

function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.name.toLowerCase().endsWith('.md')) out.push(full)
  }
  return out
}

function main() {
  const VAULT = vaultDir()
  if (!VAULT || !fs.existsSync(VAULT)) {
    console.error(
      `error: VAULT_DIR is unset or does not exist.\nSet VAULT_DIR in .env.local (see .env.example).\nGot: ${VAULT ?? '(unset)'}`
    )
    process.exit(1)
  }

  fs.mkdirSync(CONTENT_DIR, { recursive: true })

  const today = new Date().toISOString().slice(0, 10)
  const created = []
  const updated = []
  const skipped = []
  const warnings = []
  const seenSlugs = new Set()

  for (const file of walk(VAULT)) {
    let parsed
    try {
      parsed = matter(fs.readFileSync(file, 'utf-8'))
    } catch (e) {
      warnings.push(`${file}: could not parse frontmatter (${e.message})`)
      continue
    }
    if (parsed.data.publish !== true) continue

    const fileName = path.basename(file)
    const { body, hero, inlineImages } = transformBody(parsed.content)
    const { ok, meta, errors } = deriveMeta(parsed.data, fileName, { today, hero })
    if (!ok) {
      skipped.push(`${fileName}: ${errors.join('; ')}`)
      continue
    }

    // Hero image dimensions from public/, if the file is there.
    if (meta.image && !meta.imageWidth) {
      const imgPath = path.join(PUBLIC_DIR, meta.image.replace(/^\//, ''))
      if (fs.existsSync(imgPath)) {
        try {
          const { width, height } = imageSize(fs.readFileSync(imgPath))
          meta.imageWidth = String(width)
          meta.imageHeight = String(height)
        } catch {
          warnings.push(`${fileName}: could not read dimensions of ${meta.image}`)
        }
      } else {
        warnings.push(`${fileName}: place ${meta.image.replace(/^\//, '')} in public/`)
      }
    }
    for (const img of inlineImages) {
      if (!fs.existsSync(path.join(PUBLIC_DIR, img))) {
        warnings.push(`${fileName}: inline image ${img} not found in public/`)
      }
    }

    if (seenSlugs.has(meta.slug)) {
      warnings.push(`${fileName}: slug "${meta.slug}" already used this run; skipped to avoid overwrite`)
      continue
    }
    seenSlugs.add(meta.slug)

    const outPath = path.join(CONTENT_DIR, `${meta.slug}.mdx`)
    const existed = fs.existsSync(outPath)
    const mdx = `${emitFrontmatter(meta)}\n\n${body}\n`
    if (!DRY) fs.writeFileSync(outPath, mdx, 'utf-8')
    ;(existed ? updated : created).push(`${meta.slug}.mdx  <- ${fileName}`)
    if (DRY) console.log(`\n--- ${meta.slug}.mdx ---\n${emitFrontmatter(meta)}`)
  }

  const line = (label, arr) => arr.length && console.log(`${label} (${arr.length}):\n  ${arr.join('\n  ')}`)
  console.log(DRY ? '\n[dry run - nothing written]' : '\n[sync complete]')
  line('created', created)
  line('updated', updated)
  line('skipped', skipped)
  line('warnings', warnings)
  if (!created.length && !updated.length && !skipped.length) console.log('nothing to publish')

  if (PUSH && !DRY && (created.length || updated.length)) {
    const titles = [...created, ...updated].map((s) => s.split('.mdx')[0]).join(', ')
    execSync('git add content/', { cwd: ROOT, stdio: 'inherit' })
    let committed = true
    try {
      execSync(`git commit -m "content: publish/update ${titles}"`, { cwd: ROOT, stdio: 'inherit' })
    } catch {
      committed = false
      console.log('nothing to commit (content already up to date)')
    }
    if (committed) {
      try {
        execSync('git push', { cwd: ROOT, stdio: 'inherit' })
      } catch (e) {
        console.log(`git push failed: ${e.message}`)
      }
    }
  }
}

main()
