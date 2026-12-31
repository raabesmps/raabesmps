// The four books of the shelf: each approved cover standing on an illustrated shelf, in the three widths the float needs.
// The covers stay untouched. Committed because WebP encoders differ between platforms; run again when a cover changes.
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { projects } from '../data.mjs'
import { shelfShapes } from './generate.mjs'

/** Base of the Howler cover: a transparent bite, filled with the strip beside it. Nothing is drawn. */
export const HOWLER_PATCH = { left: 150, top: 493, width: 106, height: 19, from: 262 }
/** Row of each cover where the book itself ends and meets the shelf; ribbons may hang below it. */
const BASE = { 'mes-certo': 488, howler: 507, erilea: 516, divino: 518 }
/** Row of the canvas where the top of the shelf runs. */
const SHELF = 531

/** Canvas widths. `small` and `medium` are wider than their columns, so the text always falls below the book. */
export const CANVASES = { small: 720, medium: 1080, wide: 540 }
const HEIGHT = 600
/** Empty rows cut from the top of every canvas, and what each keeps: only the ribbon of Mês Certo hangs lower. */
const TRIM = 44
const heightOf = (id) => (id === 'mes-certo' ? 554 : 518)
/** One file serves both themes, so the shelf uses tones that hold on white and on GitHub's dark. */
const tones = { wood: '#84553a', woodLine: '#5e3a26', leaf: '#76955f', gold: '#c29a55' }

export async function cover(id) {
  const source = `assets/projects/${id}.webp`
  if (id !== 'howler') return sharp(source).png().toBuffer()
  const { left, top, width, height, from } = HOWLER_PATCH
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const original = Buffer.from(data)
  for (let x = 0; x < width; x++) {
    // the page edges lean slightly: one pixel more at the left end of the patch than at the right
    const lean = Math.round(-2 + x / (width - 1))
    for (let y = 0; y < height; y++) {
      const at = (row, column) => (row * info.width + column) * 4
      original.copy(data, at(top + y, left + x), at(top + y + lean, from + x), at(top + y + lean, from + x) + 4)
    }
  }
  return sharp(data, { raw: info }).png().toBuffer()
}
async function book(id, canvas) {
  const art = await cover(id)
  const shelf = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="34">${shelfShapes(tones, 540)}</svg>`
  const whole = await sharp({ create: { width: canvas, height: HEIGHT, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      // shelf first, so a hanging ribbon falls in front of it; 9 is where the plank starts inside its drawing
      { input: Buffer.from(shelf), left: (canvas - 540) / 2, top: SHELF - 9 },
      { input: art, left: (canvas - 480) / 2, top: SHELF - BASE[id] },
    ])
    .png()
    .toBuffer()
  return sharp(whole)
    .extract({ left: 0, top: TRIM, width: canvas, height: heightOf(id) })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(`assets/editorial/books/${id}-${canvas === CANVASES.small ? 'small' : canvas === CANVASES.medium ? 'medium' : 'wide'}.webp`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  mkdirSync('assets/editorial/books', { recursive: true })
  for (const { id } of projects) for (const canvas of Object.values(CANVASES)) console.log(id, canvas, (await book(id, canvas)).size)
}
