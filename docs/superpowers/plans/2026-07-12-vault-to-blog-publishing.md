# Vault → Blog Publishing (`pnpm sync`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `pnpm sync` command that imports Obsidian-vault markdown notes flagged `publish: true` into the blog's `content/*.mdx`, with correct frontmatter, ready to deploy.

**Architecture:** Pure, unit-tested transform helpers in `scripts/lib/transform.mjs` (slugify, body transform, frontmatter emit, metadata derivation) plus a side-effecting orchestrator `scripts/sync.mjs` (discover vault files, read image dimensions from `public/`, write MDX, optional git push). The blog renders `content/*.mdx` unchanged.

**Tech Stack:** Node ESM (`.mjs`, no build step); `gray-matter` (parse vault frontmatter); `image-size` (hero dimensions); Node's built-in test runner (`node --test`, no test framework).

## Global Constraints

- English only; no i18n. The user marks `publish: true` only on English notes.
- Output frontmatter MUST match the blog's line-based parser in `src/components/utils.tsx`: one `key: value` per line, `tags` as `[a, b, c]`, values single-lined. Strings wrapped in double quotes, `publishedAt`/`slug`/`image`/`imageWidth`/`imageHeight`/`pos` in single quotes, `type` and `tags` unquoted (matches existing `content/the-age-of-trust.mdx`).
- No em-dashes in any generated copy or code comments.
- Images are manual: the user drops the hero into `public/`. Never fail on a missing image; warn.
- Do not change the blog's runtime parser. Only add `scripts/`, `package.json` scripts, `.env.example`, and devDependencies.
- The script lives in `scripts/`. The vault path is the required env var `VAULT_DIR` (no hardcoded path in the repo).
- Valid types: `essay`, `note`, `fragment`, `definition`.
- Required vault frontmatter: `type`, `summary`, `tags`. Missing any → skip with warning.
- v1 assumes prose bodies (no raw `<` / `{` that would break MDX). Out of scope: MDX-escaping, Obsidian callouts/highlights, bilingual, image auto-copy, pruning/unpublish.

## File Structure

- `scripts/lib/transform.mjs` — pure functions: `slugify`, `transformBody`, `emitFrontmatter`, `deriveMeta`, `VALID_TYPES`. No I/O, no deps.
- `scripts/lib/transform.test.mjs` — `node --test` unit tests for the above.
- `scripts/sync.mjs` — orchestrator: load env, discover vault notes, transform, read image dims, write `content/*.mdx`, report, optional `--push`. Uses `gray-matter`, `image-size`.
- `package.json` — add `sync` and `test` scripts + devDependencies.
- `.env.example` — document `VAULT_DIR`.

---

### Task 1: `slugify`

**Files:**
- Create: `scripts/lib/transform.mjs`
- Test: `scripts/lib/transform.test.mjs`

**Interfaces:**
- Produces: `slugify(input: string): string` — lowercased, accent-stripped, non-alphanumerics collapsed to single hyphens, trimmed.

- [ ] **Step 1: Write the failing test**

Create `scripts/lib/transform.test.mjs`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { slugify } from './transform.mjs'

test('slugify: basic title', () => {
  assert.equal(slugify('The Age of Trust'), 'the-age-of-trust')
})

test('slugify: strips accents', () => {
  assert.equal(slugify('A Era da Confiança'), 'a-era-da-confianca')
})

test('slugify: punctuation collapses to single hyphens', () => {
  assert.equal(
    slugify('Designing Idempotent APIs: Safe Retries!'),
    'designing-idempotent-apis-safe-retries'
  )
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/lib/`
Expected: FAIL — cannot import `slugify` from `./transform.mjs` (module/function does not exist).

- [ ] **Step 3: Write minimal implementation**

Create `scripts/lib/transform.mjs`:

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test scripts/lib/`
Expected: PASS (3 passing).

- [ ] **Step 5: Commit**

```bash
git add scripts/lib/transform.mjs scripts/lib/transform.test.mjs
git commit -m "feat(sync): slugify helper"
```

---

### Task 2: `transformBody`

**Files:**
- Modify: `scripts/lib/transform.mjs`
- Test: `scripts/lib/transform.test.mjs`

**Interfaces:**
- Produces: `transformBody(markdown: string): { body: string, hero: string | null, inlineImages: string[] }` — strips a leading `![[file]]` hero embed (returned as `hero`), converts remaining `![[file]]` to `![](/file)` (collected in `inlineImages`), converts `[[Page|Label]]`→`Label` and `[[Page]]`→`Page`, removes `%%...%%` comments, trims.

- [ ] **Step 1: Write the failing test**

Append to `scripts/lib/transform.test.mjs`:

```js
import { transformBody } from './transform.mjs'

test('transformBody: strips leading hero embed', () => {
  const r = transformBody('![[brutalist-essay.png]]\n\nWe trust people.')
  assert.equal(r.hero, 'brutalist-essay.png')
  assert.equal(r.body, 'We trust people.')
})

test('transformBody: rewrites inline embeds and records them', () => {
  const r = transformBody('Text\n\n![[chart.png]]\n\nMore.')
  assert.equal(r.hero, null)
  assert.match(r.body, /!\[\]\(\/chart\.png\)/)
  assert.deepEqual(r.inlineImages, ['chart.png'])
})

test('transformBody: wikilinks become plain text', () => {
  assert.equal(transformBody('See [[Idempotency|the note]].').body, 'See the note.')
  assert.equal(transformBody('See [[Idempotency]].').body, 'See Idempotency.')
})

test('transformBody: removes obsidian comments', () => {
  assert.equal(transformBody('Keep %%drop this%% going.').body, 'Keep  going.')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/lib/`
Expected: FAIL — `transformBody` is not exported.

- [ ] **Step 3: Write minimal implementation**

Append to `scripts/lib/transform.mjs`:

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test scripts/lib/`
Expected: PASS (all Task 1 + Task 2 tests).

- [ ] **Step 5: Commit**

```bash
git add scripts/lib/transform.mjs scripts/lib/transform.test.mjs
git commit -m "feat(sync): transformBody (hero, embeds, wikilinks, comments)"
```

---

### Task 3: `emitFrontmatter`

**Files:**
- Modify: `scripts/lib/transform.mjs`
- Test: `scripts/lib/transform.test.mjs`

**Interfaces:**
- Produces: `emitFrontmatter(meta: object): string` — returns a `---`-delimited block. `meta` fields: `title`, `publishedAt`, `summary`, `tags` (string[]), `slug`, `type` (all required by the emitter's callers) and optional `image`, `imageAlt`, `imageCaption`, `imageWidth`, `imageHeight`, `pos`. Output must round-trip through the blog's parser shape (double-quoted strings, single-quoted `publishedAt`/`slug`/`image`/dimensions/`pos`, unquoted `type` and `tags`).

- [ ] **Step 1: Write the failing test**

Append to `scripts/lib/transform.test.mjs`:

```js
import { emitFrontmatter } from './transform.mjs'

test('emitFrontmatter: required fields in blog format', () => {
  const fm = emitFrontmatter({
    title: 'The Age of Trust',
    publishedAt: '2026-07-10',
    summary: 'Capable and reliable are not the same thing.',
    tags: ['ai', 'trust', 'reliability'],
    slug: 'the-age-of-trust',
    type: 'essay',
  })
  assert.match(fm, /^---\n/)
  assert.match(fm, /\n---$/)
  assert.match(fm, /title: "The Age of Trust"/)
  assert.match(fm, /publishedAt: '2026-07-10'/)
  assert.match(fm, /tags: \[ai, trust, reliability\]/)
  assert.match(fm, /slug: 'the-age-of-trust'/)
  assert.match(fm, /type: essay/)
})

test('emitFrontmatter: optional image fields only when present', () => {
  const withImg = emitFrontmatter({
    title: 'X', publishedAt: '2026-01-01', summary: 'S',
    tags: ['a'], slug: 'x', type: 'essay',
    image: '/hero.jpg', imageWidth: '1122', imageHeight: '1402',
  })
  assert.match(withImg, /image: '\/hero.jpg'/)
  assert.match(withImg, /imageWidth: '1122'/)
  const noImg = emitFrontmatter({
    title: 'X', publishedAt: '2026-01-01', summary: 'S',
    tags: ['a'], slug: 'x', type: 'note',
  })
  assert.doesNotMatch(noImg, /image:/)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/lib/`
Expected: FAIL — `emitFrontmatter` is not exported.

- [ ] **Step 3: Write minimal implementation**

Append to `scripts/lib/transform.mjs`:

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test scripts/lib/`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/lib/transform.mjs scripts/lib/transform.test.mjs
git commit -m "feat(sync): emitFrontmatter in blog-compatible format"
```

---

### Task 4: `deriveMeta`

**Files:**
- Modify: `scripts/lib/transform.mjs`
- Test: `scripts/lib/transform.test.mjs`

**Interfaces:**
- Consumes: `slugify` (Task 1).
- Produces:
  - `VALID_TYPES: string[]` = `['essay','note','fragment','definition']`.
  - `deriveMeta(data: object, fileName: string, opts: { today: string, hero: string | null }): { ok: boolean, meta: object | null, errors: string[] }`. Validates required `type`/`summary`/`tags`. On success `meta` has `title` (from `data.title` or file name), `slug` (from `data.slug` or title), `publishedAt` (from `data.date` or `opts.today`), normalized `summary`, `tags`, `type`, and `image` (`/` + `data.image` or `opts.hero`), plus optional `imageAlt`/`imageCaption`/`imageWidth`/`imageHeight`/`pos` passthrough.

- [ ] **Step 1: Write the failing test**

Append to `scripts/lib/transform.test.mjs`:

```js
import { deriveMeta, VALID_TYPES } from './transform.mjs'

test('deriveMeta: derives title/slug/date and hero fallback', () => {
  const r = deriveMeta(
    { type: 'essay', summary: 'S', tags: ['ai'] },
    'The Age of Trust.md',
    { today: '2026-07-12', hero: 'brutalist-essay.png' }
  )
  assert.equal(r.ok, true)
  assert.equal(r.meta.title, 'The Age of Trust')
  assert.equal(r.meta.slug, 'the-age-of-trust')
  assert.equal(r.meta.publishedAt, '2026-07-12')
  assert.equal(r.meta.image, '/brutalist-essay.png')
})

test('deriveMeta: frontmatter overrides + date', () => {
  const r = deriveMeta(
    { type: 'note', summary: 'S', tags: ['a', 'b'], title: 'Custom', slug: 'My Slug', date: '2026-02-03', image: 'pic.jpg' },
    'file.md',
    { today: '2026-07-12', hero: null }
  )
  assert.equal(r.meta.title, 'Custom')
  assert.equal(r.meta.slug, 'my-slug')
  assert.equal(r.meta.publishedAt, '2026-02-03')
  assert.equal(r.meta.image, '/pic.jpg')
})

test('deriveMeta: missing required fields fails', () => {
  const r = deriveMeta({ type: 'essay' }, 'f.md', { today: '2026-07-12', hero: null })
  assert.equal(r.ok, false)
  assert.ok(r.errors.length >= 1)
})

test('deriveMeta: invalid type fails', () => {
  const r = deriveMeta({ type: 'poem', summary: 'S', tags: ['a'] }, 'f.md', { today: '2026-07-12', hero: null })
  assert.equal(r.ok, false)
})

test('VALID_TYPES', () => {
  assert.deepEqual(VALID_TYPES, ['essay', 'note', 'fragment', 'definition'])
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/lib/`
Expected: FAIL — `deriveMeta`/`VALID_TYPES` not exported.

- [ ] **Step 3: Write minimal implementation**

Append to `scripts/lib/transform.mjs`:

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test scripts/lib/`
Expected: PASS (all tests across Tasks 1-4).

- [ ] **Step 5: Commit**

```bash
git add scripts/lib/transform.mjs scripts/lib/transform.test.mjs
git commit -m "feat(sync): deriveMeta with validation and defaults"
```

---

### Task 5: Orchestrator `scripts/sync.mjs` + config

**Files:**
- Create: `scripts/sync.mjs`
- Modify: `package.json` (scripts + devDependencies)
- Modify: `.env.example`

**Interfaces:**
- Consumes: `transformBody`, `deriveMeta`, `emitFrontmatter` from `./lib/transform.mjs`; `gray-matter`; `image-size`.
- Produces: CLI `node scripts/sync.mjs [--dry] [--push]`.

- [ ] **Step 1: Install dependencies**

Run:
```bash
pnpm add -D gray-matter image-size
```
Expected: both appear under `devDependencies` in `package.json`.

- [ ] **Step 2: Add scripts to `package.json`**

In the `"scripts"` block add:
```json
"sync": "node scripts/sync.mjs",
"test": "node --test scripts/lib/"
```

- [ ] **Step 3: Document the env var in `.env.example`**

Append to `.env.example`:
```
# Absolute path to the Obsidian vault that holds the source articles.
# Required by `pnpm sync`. Set the real value in .env.local (gitignored).
VAULT_DIR=/Users/edmolima/Documents/Dataqore/afpar/Projetos/edmolima.com/Inference
```

- [ ] **Step 4: Write the orchestrator**

Create `scripts/sync.mjs`:

```js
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

  const today = new Date().toISOString().slice(0, 10)
  const created = []
  const updated = []
  const skipped = []
  const warnings = []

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
    try {
      execSync(`git commit -m "content: publish/update ${titles}"`, { cwd: ROOT, stdio: 'inherit' })
      execSync('git push', { cwd: ROOT, stdio: 'inherit' })
    } catch {
      console.log('nothing to commit (content already up to date)')
    }
  }
}

main()
```

- [ ] **Step 5: Verify the unit suite still passes**

Run: `node --test scripts/lib/`
Expected: PASS (all Task 1-4 tests).

- [ ] **Step 6: Dry-run against the real vault**

Run: `VAULT_DIR="/Users/edmolima/Documents/Dataqore/afpar/Projetos/edmolima.com/Inference" node scripts/sync.mjs --dry`
Expected: prints `[dry run - nothing written]` and, for any vault note marked `publish: true`, a `--- <slug>.mdx ---` block with correct frontmatter. If no note is flagged yet, prints `nothing to publish`. No files change (`git status` clean).

- [ ] **Step 7: Live acceptance (one note)**

Temporarily add `publish: true`, `type`, `summary`, `tags` to one English vault note, then:
```bash
VAULT_DIR="...Inference" pnpm sync
pnpm build
```
Expected: `content/<slug>.mdx` created; `pnpm build` compiles successfully and the piece appears in the feed. Revert the test note flag afterward if it was only for testing.

- [ ] **Step 8: Commit**

```bash
git add scripts/sync.mjs package.json pnpm-lock.yaml .env.example
git commit -m "feat(sync): pnpm sync orchestrator (discover, transform, write, --dry/--push)"
```

---

## Notes for the implementer

- `content/the-age-of-trust.mdx` already exists; re-syncing its source would overwrite it. That is expected (idempotent). Do not hand-edit `content/`.
- The blog parser tolerates colons inside quoted values (it rejoins on `: `), so summaries with colons are safe. Keep summaries single-line (the emitter/`deriveMeta` already collapse whitespace).
- `--push` respects the repo's git identity (`devedmo@gmail.com`) already configured locally.
