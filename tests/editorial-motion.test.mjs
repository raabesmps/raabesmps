import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import test from 'node:test'
import sharp from 'sharp'
import { projects } from '../scripts/data.mjs'
import { CANDIDATES, DIR, coverSvg, markerMoment, markerStems, markerSvg, still, variants } from '../scripts/editorial/editorial-motion.mjs'
import { MAX_ASSET } from '../scripts/validate-readme.mjs'

const covers = projects.flatMap(({ id }) => variants.map((variant) => ({ id, variant, path: `${DIR}/${id}-${variant}.svg` })))
const all = [...covers.map((c) => c.path), ...markerStems.map((stem) => `${DIR}/marker-${stem}.svg`)]
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
// the compass patches are PNG, whose bytes vary between encoder builds
const portable = (svg) => svg.replace(/data:image\/png;base64,[^"]+/g, 'png')

test('every editorial animation is finite, short, still under reduced motion and self-contained', () => {
  for (const path of all) {
    const svg = read(path)
    const rules = [...svg.matchAll(/animation:\w+ ([\d.]+)s linear (\w+)/g)]
    assert.ok(rules.length, path)
    for (const [, seconds, count] of rules) assert.ok(Number(seconds) <= 5 && count === '1', path)
    assert.match(svg, /@media \(prefers-reduced-motion:reduce\)\{[^}]*animation:none\}/, path)
    assert.doesNotMatch(svg, /infinite|<script|<foreignObject|href="(?!data:|#)/, path)
    assert.ok(statSync(path).size <= MAX_ASSET, path)
  }
})

test('a cover embeds its committed art byte for byte, at the same size, and hides every added part at rest', async () => {
  for (const { id, variant, path } of covers) {
    const svg = read(path)
    assert.ok(svg.includes(`data:image/webp;base64,${readFileSync(still(id, variant)).toString('base64')}`), path)
    const { width, height } = await sharp(still(id, variant)).metadata()
    assert.ok(svg.includes(`width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`), path)
    const parts = svg.match(/class="a\d+"/g).length
    assert.equal(svg.match(/\.a\d+\{opacity:0;/g).length, parts, path)
  }
})

test('a marker at rest, before and after swinging, looks like the homologated one', async () => {
  const pixels = (svg) => sharp(Buffer.from(svg), { density: 144 }).raw().toBuffer()
  for (const stem of markerStems) {
    const [id, theme, compact] = stem.split('-')
    const original = await pixels(read(`assets/editorial/markers/${id}-${theme}${compact ? '-compact' : ''}.svg`))
    for (const t of [0, 4.6]) {
      const moment = await pixels(markerMoment(stem, t))
      let changed = 0
      for (let i = 0; i < original.length; i++) if (Math.abs(original[i] - moment[i]) > 8) changed++
      // only the joint where the cord is split in two differs
      assert.ok(changed < 40, `${stem} ${t}: ${changed}`)
    }
  }
})

test('the lot stays within 350 KB of additional referenced weight', () => {
  const size = (path) => statSync(path).size
  let added = 0
  for (const { id, variant, path } of covers) added += size(path) - size(still(id, variant))
  for (const stem of markerStems) added += size(`${DIR}/marker-${stem}.svg`) - size(`assets/editorial/markers/${stem}.svg`)
  assert.ok(added <= 350_000, `${added}`)
})

test('the committed editorial animations are what the generator draws', async () => {
  for (const stem of markerStems) assert.equal(read(`${DIR}/marker-${stem}.svg`), markerSvg(stem), stem)
  for (const { id, variant, path } of covers) assert.equal(portable(read(path)), portable(await coverSvg(id, variant)), path)
})

test('the WebP candidates also play once within five seconds', async () => {
  for (const { id } of projects) {
    const { loop, delay } = await sharp(`${CANDIDATES}/${id}-wide.webp`, { animated: true }).metadata()
    assert.equal(loop, 1, id)
    assert.ok(delay.reduce((a, b) => a + b, 0) <= 5000, id)
  }
})

test('the WebP candidates end on the committed cover', async () => {
  for (const { id } of projects) {
    const path = `${CANDIDATES}/${id}-wide.webp`
    const { pages, pageHeight, width } = await sharp(path, { animated: true }).metadata()
    const data = await sharp(path, { animated: true }).ensureAlpha().raw().toBuffer()
    const page = width * pageHeight * 4
    let changed = 0
    for (let i = 0; i < page; i += 4) {
      let off = 0
      for (let c = 0; c < 3; c++) off += Math.abs(data[i + c] * data[i + 3] - data[(pages - 1) * page + i + c] * data[(pages - 1) * page + i + 3]) / 255
      if (off > 60) changed++
    }
    // only stray pixels of the lossy re-encoding
    assert.ok(changed < 40, `${id}: ${changed}`)
  }
})
