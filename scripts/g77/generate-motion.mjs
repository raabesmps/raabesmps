// Raster versions of the cord swing (GIF, animated WebP, APNG). Committed: encoder output varies by platform.
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { crc32 } from 'node:zlib'
import { bookmarkArt, root } from './generate.mjs'

const DELAY = 100
const SECONDS = 3
/** Damped swing that ends at rest, so the last frame equals the still image. */
const angles = Array.from({ length: SECONDS * 10 + 1 }, (_, i) => 6 * Math.sin((2 * Math.PI * i) / 10) * (1 - i / (SECONDS * 10)))

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}
const chunks = (png, type) => {
  const found = []
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    if (png.toString('latin1', at + 4, at + 8) === type) found.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)))
  }
  return found
}

/** The only region that moves, in raster pixels. */
const BOX = { left: 220, top: 0, width: 260, height: 360 }

/** Minimal APNG writer, played once: a full first frame, then only the moving region. */
function apng(frames, patches) {
  const [width, height] = [frames[0].readUInt32BE(16), frames[0].readUInt32BE(20)]
  const words = (...values) => Buffer.concat(values.map((v) => { const b = Buffer.alloc(4); b.writeUInt32BE(v); return b }))
  let sequence = 0
  const control = (w, h, x, y) => Buffer.concat([words(sequence++, w, h, x, y), Buffer.from([0, DELAY, 3, 232, 0, 0])])
  const out = [frames[0].subarray(0, 8), chunk('IHDR', chunks(frames[0], 'IHDR')[0]), chunk('acTL', words(frames.length, 1))]
  frames.forEach((frame, i) => {
    out.push(chunk('fcTL', i === 0 ? control(width, height, 0, 0) : control(BOX.width, BOX.height, BOX.left, BOX.top)))
    const data = Buffer.concat(chunks(i === 0 ? frame : patches[i], 'IDAT'))
    out.push(i === 0 ? chunk('IDAT', data) : chunk('fdAT', Buffer.concat([words(sequence++), data])))
  })
  return Buffer.concat([...out, chunk('IEND', Buffer.alloc(0))])
}

for (const theme of ['light', 'dark']) {
  const frames = await Promise.all(angles.map((angle) => sharp(Buffer.from(bookmarkArt(theme, { angle })), { density: 144 }).png({ compressionLevel: 9 }).toBuffer()))
  const joined = () => sharp(frames, { join: { animated: true } })
  const delay = frames.map(() => DELAY)
  const base = `${root}/assets/bookmark-${theme}-motion`
  await joined().gif({ loop: 1, delay, effort: 10 }).toFile(`${base}.gif`)
  await joined().webp({ loop: 1, delay, quality: 80, effort: 6 }).toFile(`${base}.webp`)
  const patches = await Promise.all(frames.map((frame) => sharp(frame).extract(BOX).png({ compressionLevel: 9 }).toBuffer()))
  writeFileSync(`${base}.png`, apng(frames, patches))
  for (const ext of ['gif', 'webp']) {
    const info = await sharp(`${base}.${ext}`, { animated: true }).metadata()
    console.log(theme, ext, info.pages, 'frames, loop', info.loop)
  }
}
