import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { titles } from '../scripts/data.mjs'
import { balance, build, withBookshelf, withClosing, withCode, withLibrary, withOpening } from '../scripts/editorial/generate.mjs'
import { families } from '../scripts/editorial/type.mjs'
import { editorial } from '../scripts/tokens.mjs'
import { MAX_ASSET } from '../scripts/validate-readme.mjs'

const files = build()
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const svgs = Object.entries(files).filter(([path]) => path.endsWith('.svg'))
const page = files['docs/previews/foundation.md']

test('editorial: the committed files are what the generator writes', () => {
  for (const [path, content] of Object.entries(files)) assert.equal(read(path), content, path)
})

test('editorial: components are self-contained, transparent SVG', () => {
  for (const [path, svg] of svgs) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+" viewBox="0 0 \d+ \d+">/, path)
    assert.match(svg, /<\/svg>\n$/, path)
    assert.doesNotMatch(svg, /<script|<foreignObject|<style|<text|href="(?!#|data:image\/webp;base64,)|url\((?!#)/, path)
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id))
    for (const [, a, b] of svg.matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) assert.ok(ids.has(a ?? b), `${path}: #${a ?? b}`)
    assert.ok(statSync(path).size <= MAX_ASSET, path)
  }
})

test('editorial: each light component has its dark pair and is used by the preview', () => {
  for (const [path] of svgs) {
    if (path.includes('-light')) assert.ok(files[path.replace('-light', '-dark')], path)
    assert.ok(path.startsWith('docs/previews/') || page.includes(path.replace('assets/', '../../assets/')) || read('README.md').includes(path), path)
  }
  for (const [, ref] of page.matchAll(/(?:src|srcset)="([^"]+)"/g)) assert.ok(existsSync(ref.replace('../../', '')), ref)
})

test('editorial: each title has a unique anchor, a heading and its words as alt text', () => {
  assert.equal(new Set(titles.map((t) => t.anchor)).size, titles.length)
  for (const { anchor, text } of titles) {
    assert.ok(page.includes(`<a name="${anchor}"></a>\n<h2 align="center">`), anchor)
    assert.ok(page.includes(`href="#${anchor}"`), anchor)
    assert.ok(page.includes(`alt="${text}"`), text)
  }
})

test('editorial: title ink reads on the theme it is drawn for', () => {
  const luminance = (hex) => {
    const [r, g, b] = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  for (const theme of Object.values(editorial)) {
    const [high, low] = [luminance(theme.heading), luminance(theme.page)].sort((a, b) => b - a)
    assert.ok((high + 0.05) / (low + 0.05) >= 4.5)
  }
})

test('editorial: every font is pinned, licensed under the OFL and credited', () => {
  const { devDependencies } = JSON.parse(read('package.json'))
  const credits = read('docs/licenses.md')
  for (const name of Object.keys(devDependencies).filter((d) => d.startsWith('@fontsource/'))) {
    assert.match(devDependencies[name], /^\d/, `${name} must be pinned`)
    assert.match(read(`node_modules/${name}/LICENSE`), /SIL Open Font License, Version 1\.1/, name)
    assert.ok(credits.includes(`\`${name}\` ${devDependencies[name]}`), `${name} is not credited`)
  }
  for (const { package: name } of Object.values(families)) assert.ok(devDependencies[name], name)
})

test('editorial: narrow titles fit and leave no word alone', () => {
  for (const { text } of titles) {
    const lines = balance(text, 34, 290)
    assert.ok(lines.length <= 2 && lines.join(' ') === text, text)
    if (lines.length === 2) assert.ok(lines[1].includes(' ') || lines[1].length > 4, lines.join(' / '))
  }
})

const readme = read('README.md')

test('opening: the README carries what the generator writes', () => assert.equal(withOpening(readme), readme))

test('colophon: the README carries what the generator writes', () => {
  assert.equal(withCode(readme), readme)
  assert.equal(withClosing(readme), readme)
})

test('library: the README carries what the generator writes', () => assert.equal(withLibrary(readme), readme))

test('bookshelf: the README carries what the generator writes', () => assert.equal(withBookshelf(readme), readme))

test('opening: one main heading, then second level sections in order', () => {
  const top = readme.split('<!-- editorial:bookshelf,')[0]
  assert.equal(top.match(/<h1\b/g).length, 1)
  assert.match(top, /<h1 align="center"><picture>.*alt="Raabe Sampaio, Full Stack Developer\./)
  assert.deepEqual([...top.matchAll(/<h2 [^>]*>.*?alt="([^"]+)"/g)].map(([, alt]) => alt), ['Hello, curious human.', 'Professional impact'])
})

test('opening: markers are decorative and each result is a native caption', () => {
  const impact = readme.split('name="professional-impact"')[1].split('<!-- editorial:bookshelf,')[0]
  const images = [...impact.matchAll(/<img src="assets\/editorial\/markers\/[^>]+>/g)]
  assert.equal(images.length, 3)
  for (const [tag] of images) assert.match(tag, /alt=""/)
  for (const [, value] of impact.matchAll(/<b>([^<]+)<\/b>/g)) assert.ok(['70%', '−60%', '5K'].includes(value), value)
  assert.equal(impact.match(/<b>/g).length, 3)
  assert.doesNotMatch(impact, /<table|\+/)
})
