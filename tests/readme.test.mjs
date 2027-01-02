import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { projects, technicalLibrary } from '../scripts/data.mjs'
import { MAX_ASSET, validate } from '../scripts/validate-readme.mjs'

const readme = readFileSync('README.md', 'utf8')
const pt = '\n## Versão em português\n'

test('the profile README passes validation', () => assert.deepEqual(validate(readme), []))

test('approved metrics appear in both languages', () => {
  for (const text of [
    '<b>70%</b> of new purchases via PIX and boleto.',
    '<b>−60%</b> in scheduling errors due to disconnected accounts.',
    '<b>5K</b> paying customers.',
    '**70%** das novas compras via PIX e boleto.',
    '**−60%** em erros de agendamento',
    '**5 mil** clientes pagantes.',
  ]) assert.ok(readme.includes(text), text)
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

const shelf = readme.split('<!-- editorial:bookshelf,')[1].split('<!-- /editorial:bookshelf -->')[0]
const volumes = shelf.split('<br clear="all">').slice(0, -1)

test('the bookshelf writes each project as native text, in the approved order', () => {
  assert.equal(volumes.length, projects.length)
  projects.forEach((project, i) => {
    assert.ok(volumes[i].includes(`<p align="center">${project.name}. ${project.text}</p>`), project.id)
    assert.ok(volumes[i].includes(project.tech.join(' · ')), project.id)
    assert.ok(volumes[i].includes(`alt="${project.name}"></picture></h3>`), project.id)
    for (const [label, url] of project.links) assert.ok(volumes[i].includes(`<a href="${url}">${label}</a>`), url)
  })
})

test('the covers alternate sides without tables, and the private project has no links', () => {
  assert.deepEqual(volumes.map((v) => v.match(/ align="(left|right)"/)[1]), ['left', 'right', 'left', 'right'])
  assert.doesNotMatch(shelf, /<table/)
  assert.match(volumes[3], /Personal, private project/)
  assert.doesNotMatch(volumes[3], /<a href|<details/)
})

test('the library writes the favourites and the five numbered notes as native text', () => {
  const block = readme.split('<!-- editorial:library,')[1].split('<!-- /editorial:library -->')[0]
  assert.ok(block.includes(`<p align="center">${technicalLibrary.volumes.join(' · ')}</p>`))
  technicalLibrary.notes.forEach(({ title, tech }, i) => {
    assert.ok(block.includes(`<h3>0${i + 1} — ${title.replaceAll('&', '&amp;')}</h3>\n<br clear="left">\n<p>${tech.join(' · ')}</p>`), title)
  })
  assert.doesNotMatch(block, /<table|<details|badge/)
})

test('the Portuguese version stays collapsed and unillustrated', () => {
  const portuguese = readme.split('## Versão em português')[1].split('<!-- editorial:closing')[0]
  assert.match(portuguese, /<details>/)
  assert.doesNotMatch(portuguese, /<details open|<img|<picture/)
})

test('headings are native, outside tables and without skipped levels', () => {
  for (const [table] of readme.matchAll(/<table[\s\S]*?<\/table>/g)) assert.doesNotMatch(table, /<h[1-6]/)
  const levels = [...readme.matchAll(/^(#{1,6}) /gm)].map(([, hashes]) => hashes.length)
  levels.reduce((previous, level) => (assert.ok(level <= previous + 1), level), 1)
})

test('the colophon keeps its words native, in both languages, and never names the cat', () => {
  const closing = readme.split('<!-- editorial:closing,')[1]
  const portuguese = readme.split('## Versão em português')[1].split('<!-- editorial:closing')[0]
  for (const text of ['alt="A note from my cat"', 'OFFICIAL INSPECTION', 'Mostly from a comfortable sleeping position.', '— Chief Sleeping Officer', 'Approved by the cat.']) assert.ok(closing.includes(text), text)
  for (const text of ['Uma nota do meu gato', 'INSPEÇÃO OFICIAL', 'Principalmente de uma confortável posição de dormir.', '— Diretor de Sonecas', 'Aprovado pelo gato.']) assert.ok(portuguese.includes(text), text)
  assert.doesNotMatch(readme.replace(/(src|srcset)="[^"]*"/g, ''), /Rodolfo/i)
  assert.doesNotMatch(closing, /rodolfo|<table/i)
})

test('both languages name the same technologies and projects', () => {
  const [english, portuguese] = readme.split('## Versão em português')
  const names = [...technicalLibrary.volumes, ...technicalLibrary.notes.flatMap((n) => n.tech), ...projects.flatMap((p) => p.tech), 'Browser Image Editor', 'Hand Tracker', 'StudyPlan AI']
  for (const name of names) assert.ok(english.includes(name) && portuguese.includes(name), name)
  assert.doesNotMatch(readme, /AWS SQS/)
})

const components = readdirSync('assets/components', { recursive: true }).filter((file) => file.endsWith('.svg')).map((file) => `assets/components/${file}`)

test('components are self-contained SVG', () => {
  assert.ok(components.length >= 30)
  for (const file of components) {
    const svg = readFileSync(file, 'utf8')
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+"/, file)
    assert.match(svg, /<\/svg>\n$/, file)
    assert.doesNotMatch(svg, /<script|<foreignObject|<style|href="(?!#|data:image\/webp;base64,)/, file)
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id))
    for (const [, id] of svg.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${file}: #${id}`)
  }
})

test('generation is deterministic and the committed components are current', () => {
  const read = () => components.map((file) => readFileSync(file, 'utf8'))
  const committed = read()
  execFileSync(process.execPath, ['scripts/generate-assets.mjs'])
  assert.deepEqual(read(), committed)
})

test('the Portuguese version signs the presentation and names the favourite volumes like the English one', () => {
  const [english, portuguese] = readme.split('## Versão em português')
  assert.match(english, /— Raabe/)
  assert.match(portuguese, /envolva código\.\s+— Raabe\s+### Impacto/)
  assert.match(english, /Favorite volumes/)
  assert.match(portuguese, /\*\*Volumes favoritos:\*\* PHP, Laravel, Vue\.js, TypeScript/)
  assert.match(portuguese, /Vamos construir algo interessante\./)
})
