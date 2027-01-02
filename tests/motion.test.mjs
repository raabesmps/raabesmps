import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import test from 'node:test'
import sharp from 'sharp'
import { OUT, chunks, scenes } from '../scripts/editorial/motion.mjs'
import { MAX_ASSET } from '../scripts/validate-readme.mjs'

const file = (name) => `${OUT}/${name}.webp`
const u24 = (body, at) => body.readUIntLE(at, 3)
const frames = (name) => chunks(readFileSync(file(name))).filter((c) => c.name === 'ANMF')

test('every animation plays once, lasts at most five seconds and uses no frame a browser would slow down', async () => {
  for (const name of Object.keys(scenes)) {
    const { loop, delay } = await sharp(file(name), { animated: true }).metadata()
    assert.equal(loop, 1, name)
    assert.ok(delay.reduce((a, b) => a + b, 0) <= 5000, name)
    assert.ok(frames(name).every((f) => u24(f.body, 12) >= 20), name)
  }
})

test('every animation fits the file budget and keeps the size of its static alternative', async () => {
  for (const [name, scene] of Object.entries(scenes)) {
    assert.ok(statSync(file(name)).size <= MAX_ASSET, name)
    const moving = await sharp(file(name), { animated: true }).metadata()
    const still = await sharp(scene.static).metadata()
    const scale = name.startsWith('curious') ? 2 : 1
    assert.deepEqual([moving.width, moving.pageHeight], [still.width * scale, still.height * scale], name)
  }
})

test('the first frame of a raster scene is its static file, bitstream untouched', () => {
  for (const [name, scene] of Object.entries(scenes)) {
    if (scene.static.endsWith('.svg')) continue
    const image = chunks(readFileSync(scene.static)).find((c) => c.name === 'VP8 ').body
    assert.ok(frames(name)[0].body.includes(image), name)
  }
})

test('every animation ends on the pose it started from', async () => {
  for (const name of Object.keys(scenes)) {
    const { data, info } = await sharp(file(name), { animated: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const { pageHeight, pages } = await sharp(file(name), { animated: true }).metadata()
    const page = info.width * pageHeight * 4
    let sum = 0
    for (let i = 0; i < page; i += 4) {
      for (let c = 0; c < 3; c++) sum += Math.abs(data[i + c] * data[i + 3] - data[(pages - 1) * page + i + c] * data[(pages - 1) * page + i + 3]) / 255
    }
    // what is left is the lossy re-encoding of the patches, below one level in 255 on average
    assert.ok(sum / ((page / 4) * 3) < 1, name)
  }
})
