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
