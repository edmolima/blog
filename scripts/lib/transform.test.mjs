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
