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
