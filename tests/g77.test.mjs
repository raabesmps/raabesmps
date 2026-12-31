import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { build, metric, root, volumes } from '../scripts/g77/generate.mjs'
import { MAX_ASSET, MAX_TOTAL } from '../scripts/validate-readme.mjs'

const files = build()
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const svgs = Object.entries(files).filter(([path]) => path.endsWith('.svg'))
const pages = ['README.md', 'alternatives.md', 'motion.md']
const refs = (page) => [...new Set([...files[page].matchAll(/\b(?:src|srcset)="([^"\s]+)/g)].map(([, path]) => path))]

test('proof: the committed files are what the generator writes', () => {
  for (const [path, content] of Object.entries(files)) assert.equal(read(`${root}/${path}`), content, path)
})

test('proof: SVGs are self-contained, with valid internal references', () => {
  for (const [path, svg] of svgs) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+" viewBox="0 0 \d+ \d+">/, path)
    assert.match(svg, /<\/svg>\n$/, path)
    assert.doesNotMatch(svg, /<script|<foreignObject|<text|href="(?!#)|url\((?!#)/, path)
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id))
    for (const [, a, b] of svg.matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) assert.ok(ids.has(a ?? b), `${path}: #${a ?? b}`)
  }
})

test('proof: every referenced asset exists and every theme has its pair', () => {
  for (const page of pages) for (const ref of refs(page)) assert.ok(existsSync(`${root}/${ref}`), `${page}: ${ref}`)
  for (const [path] of svgs) if (path.includes('-light')) assert.ok(files[path.replace('-light', '-dark')], path)
})

test('proof: graphic text matches the data it was drawn from', () => {
  assert.ok(files['README.md'].includes(`alt="${metric.value} ${metric.text}"`))
  for (const v of volumes) {
    const words = files['README.md'].replace(/<br>\n/g, ' ')
    assert.ok(words.includes(v.text), v.id)
    for (const tech of v.tech) assert.ok(words.includes(`<code>${tech}</code>`), `${v.id}: ${tech}`)
    for (const [, url] of v.links) for (const page of ['README.md', 'alternatives.md']) assert.ok(files[page].includes(url), `${page}: ${url}`)
  }
})

test('proof: images have alt text', () => {
  for (const page of pages) for (const [tag] of files[page].matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\balt="/, `${page}: ${tag}`)
})

test('proof: every moving variant is finite and has a still image for reduced motion', () => {
  const motion = files['motion.md']
  for (const block of motion.match(/<picture>.*?-motion\..*?<\/picture>/g)) {
    assert.match(block, /prefers-reduced-motion: reduce\)" srcset="assets\/bookmark-light\.svg"/)
  }
  const animated = files['assets/bookmark-light-motion.svg']
  const [, duration, times] = animated.match(/swing ([\d.]+)s ease-in-out (\d+)/)
  assert.ok(duration * times <= 5)
  assert.doesNotMatch(files['assets/bookmark-light.svg'], /animation/)
})

test('proof: the demonstration page stays inside the asset budget', () => {
  const sizes = refs('README.md').map((ref) => statSync(`${root}/${ref}`).size)
  for (const size of sizes) assert.ok(size <= MAX_ASSET)
  assert.ok(sizes.reduce((sum, size) => sum + size, 0) <= MAX_TOTAL)
  // the oversized motion candidates exist only to be measured
  assert.doesNotMatch(files['README.md'], /-motion\./)
})

test('proof: the profile README is untouched', () => {
  assert.equal(createHash('sha256').update(read('README.md')).digest('hex'), '276255f735f402c9e2a693041e5c65e0d821245ca81fc6075f987f4bcdac2250')
})
