// Removes leftovers of the paper background from the curious cat. Nothing is redrawn: pixels only turn transparent.
// The source stays untouched; the result is committed because WebP encoders differ between platforms.
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'

export const SOURCE = 'assets/rodolfo/curious.webp'
export const CLEANED = 'assets/editorial/art/curious.webp'

/** Each leftover: a seed pixel and the box the fill may not leave. */
export const patches = [
  { name: 'flap beside the left paw', seed: [113, 122], box: [100, 108, 127, 138] },
  { name: 'triangle between the leaves', seed: [80, 157], box: [72, 147, 88, 169] },
]
/** Paper is light and warm; leaves have red close to green, outlines are dark. */
const isPaper = (r, g) => r > 185 && g > 135 && r - g > 6

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const at = (x, y) => (y * info.width + x) * 4
for (const { name, seed, box: [left, top, right, bottom] } of patches) {
  const queue = [seed]
  const seen = new Set()
  let removed = 0
  while (queue.length) {
    const [x, y] = queue.pop()
    const i = at(x, y)
    if (x < left || x > right || y < top || y > bottom || seen.has(i)) continue
    seen.add(i)
    if (!data[i + 3] || !isPaper(data[i], data[i + 1])) continue
    data[i + 3] = 0
    removed++
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
  console.log(name, removed, 'pixels')
}
mkdirSync('assets/editorial/art', { recursive: true })
await sharp(data, { raw: info }).webp({ quality: 90, alphaQuality: 100 }).toFile(CLEANED)
