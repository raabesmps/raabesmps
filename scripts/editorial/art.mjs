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

export const LIBRARIAN = 'assets/editorial/art/books.webp'
/** Boxes of the librarian cat drawing where only paper is pale: the floor wash and the gaps behind the leaves. */
export const washes = [[0, 217, 359, 249], [0, 192, 97, 249], [46, 50, 76, 74], [88, 48, 106, 68], [64, 115, 82, 132]]
const isWash = (r, g, b) => r > 165 && g > 125 && b > 88 && r - g < 75

const library = await sharp('assets/rodolfo/books.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
let washed = 0
for (const [left, top, right, bottom] of washes) {
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const i = (y * library.info.width + x) * 4
      if (!library.data[i + 3] || !isWash(library.data[i], library.data[i + 1], library.data[i + 2])) continue
      library.data[i + 3] = 0
      washed++
    }
  }
}
// the floor wash also has darker strips: clear what touches the transparent area, stopping at any outline
const { width, height } = library.info
const floor = (i) => library.data[i] > 125 && library.data[i + 1] > 90 && library.data[i + 2] > 70 && library.data[i] >= library.data[i + 1] && library.data[i] - library.data[i + 1] < 80
const pending = []
for (let y = 196; y < height; y++) for (let x = 0; x < width; x++) if (!library.data[(y * width + x) * 4 + 3]) pending.push([x, y])
while (pending.length) {
  const [x, y] = pending.pop()
  for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
    if (nx < 0 || nx >= width || ny < 196 || ny >= height) continue
    const i = (ny * width + nx) * 4
    if (!library.data[i + 3] || !floor(i)) continue
    library.data[i + 3] = 0
    washed++
    pending.push([nx, ny])
  }
}
console.log('librarian wash', washed, 'pixels')
await sharp(library.data, { raw: library.info }).webp({ quality: 90, alphaQuality: 100 }).toFile(LIBRARIAN)

export const SITTING = 'assets/editorial/closing/cat.webp'
const sitting = await sharp('assets/rodolfo/footer.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
{
  const { width, height } = sitting.info
  const data = sitting.data
  // the floor wash under the sitting cat: clear what touches the transparent area, stopping at any outline
  const wash = (i) => data[i] > 125 && data[i + 1] > 90 && data[i + 2] > 70 && data[i] >= data[i + 1] && data[i] - data[i + 1] < 80
  const queue = []
  for (let y = 196; y < height; y++) for (let x = 0; x < width; x++) if (!data[(y * width + x) * 4 + 3]) queue.push([x, y])
  let cleared = 0
  while (queue.length) {
    const [x, y] = queue.pop()
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || nx >= width || ny < 196 || ny >= height) continue
      const i = (ny * width + nx) * 4
      if (!data[i + 3] || !wash(i)) continue
      data[i + 3] = 0
      cleared++
      queue.push([nx, ny])
    }
  }
  console.log('sitting cat wash', cleared, 'pixels')
}
mkdirSync('assets/editorial/closing', { recursive: true })
await sharp(sitting.data, { raw: sitting.info }).extract({ left: 0, top: 12, width: 360, height: 220 }).webp({ quality: 86, alphaQuality: 100 }).toFile(SITTING)
