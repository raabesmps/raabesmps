import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { MAX_ASSET, validate } from '../scripts/validate-readme.mjs'

const readme = readFileSync('README.md', 'utf8')
const pt = '\n## Versão em português\n'

test('the profile README passes validation', () => assert.deepEqual(validate(readme), []))

test('approved metrics appear in both languages', () => {
  const plain = readme.replace(/<[^>]+>|\*\*/g, ' ').replace(/\s+/g, ' ')
  for (const text of [
    '70% of new purchases via PIX and boleto.',
    '−60% in scheduling errors due to disconnected accounts.',
    '5K paying customers.',
    '70% das novas compras via PIX e boleto.',
    '−60% em erros de agendamento',
    '5 mil clientes pagantes.',
  ]) assert.ok(plain.includes(text), text)
  assert.doesNotMatch(readme, /5K\+|5 mil\+|Mid\/Senior|Pleno|Sênior|Boca Miúda/)
})

test('reports a missing asset and an image without alt', () => {
  const errors = validate(`<img src="assets/x.webp">${pt}`, { exists: () => false })
  assert.equal(errors.length, 2)
})

test('reports an asset over budget', () => {
  const errors = validate(`![banner](a.webp)${pt}`, { exists: () => true, size: () => MAX_ASSET + 1 })
  assert.match(errors[0], /over budget/)
})

test('reports a broken anchor and unequal links', () => {
  const errors = validate(`[x](#nope) [y](https://example.com)${pt}`)
  assert.equal(errors.length, 2)
})

test('the banner follows the colour scheme and keeps a light fallback', () => {
  assert.match(readme, /<source media="\(prefers-color-scheme: dark\)" srcset="assets\/banners\/hero-dark\.webp">/)
  assert.match(readme, /<img src="assets\/banners\/hero-light\.webp"[^>]+alt="Raabe Sampaio/)
})

test('each featured project has its cover with alt text', () => {
  for (const name of ['mes-certo', 'howler', 'erilea', 'divino'])
    assert.match(readme, new RegExp(`<img src="assets/projects/${name}\\.webp"[^>]+alt="[^"]+">`))
})

test('the Portuguese version stays collapsed and unillustrated', () => {
  const portuguese = readme.split('## Versão em português')[1].split('## Contact')[0]
  assert.match(portuguese, /<details>/)
  assert.doesNotMatch(portuguese, /<details open|<img|<picture/)
})

test('headings are structural: none inside tables and no skipped level', () => {
  for (const [table] of readme.matchAll(/<table[\s\S]*?<\/table>/g)) assert.doesNotMatch(table, /<h[1-6]/)
  const levels = [...readme.matchAll(/^(#{1,6}) |<h([1-6])/gm)].map(([, hashes, tag]) => hashes?.length ?? Number(tag))
  assert.equal(levels.filter((level) => level === 1).length, 1)
  levels.reduce((previous, level) => (assert.ok(level <= previous + 1, `h${previous} to h${level}`), level))
})
