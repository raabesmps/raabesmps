// The Technical Library's drawings: four volumes on a shelf and the librarian cat on its own shelf.
// Both use tones that hold on white and on GitHub's dark, so one file serves both themes.
// Committed because WebP encoders differ between platforms; run again when a drawing changes.
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { siLaravel, siPhp, siTypescript, siVuedotjs } from 'simple-icons'
import { LIBRARIAN } from './art.mjs'
import { shelfShapes } from './generate.mjs'
import { canvas, measure, sprig, star } from './type.mjs'

const tones = { wood: '#84553a', woodLine: '#5e3a26', leaf: '#76955f', gold: '#c29a55' }
const ink = '#2a1420'
const gold = '#e0b45c'
const cream = '#fbe8c4'

const volumes = [
  { name: 'PHP', logo: siPhp, cover: '#44498a', spine: '#30346a', mark: '#4f5b93', height: 236 },
  { name: 'Laravel', logo: siLaravel, cover: '#9a3227', spine: '#741f19', mark: '#d9261c', height: 222 },
  { name: 'Vue.js', logo: siVuedotjs, cover: '#2f6a4c', spine: '#1f4b35', mark: '#2e8b62', height: 230 },
  { name: 'TypeScript', logo: siTypescript, cover: '#285a8c', spine: '#1b4069', mark: '#2a67ab', height: 240 },
]

/** Mottled leather: the same short strokes on every run. */
function leather(seed, width, height) {
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const strokes = (count, colour, opacity) => {
    let d = ''
    for (let i = 0; i < count; i++) d += `M${(6 + next() * (width - 16)).toFixed(1)} ${(6 + next() * (height - 12)).toFixed(1)}q${(next() * 5 - 2.5).toFixed(1)} ${(next() * 4 - 2).toFixed(1)} ${(next() * 6 - 3).toFixed(1)} ${(next() * 4 - 2).toFixed(1)}`
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.2" stroke-linecap="round" opacity="${opacity}"/>`
  }
  return strokes(260, '#000', 0.16) + strokes(150, '#fff', 0.09)
}

/** One volume, 170 wide, standing with its foot at (0, 0). */
function volume(c, { name, logo, cover, spine, mark, height }, x, foot, seed) {
  const h = height
  const corner = (cx, cy, sx, sy) => `<path d="M${cx} ${cy + 20 * sy}V${cy}H${cx + 20 * sx}M${cx + 5 * sx} ${cy + 11 * sy}Q${cx + 5 * sx} ${cy + 5 * sy} ${cx + 11 * sx} ${cy + 5 * sy}" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>`
  c.raw(`<g transform="translate(${x} ${foot - h})">`)
  // back board and page edges
  c.raw(`<rect x="12" y="8" width="158" height="${h - 8}" rx="9" fill="${spine}" stroke="${ink}" stroke-width="3"/>`)
  c.raw(`<rect x="18" y="${h - 22}" width="146" height="17" rx="3" fill="#f3d9a4" stroke="${ink}" stroke-width="2"/><path d="M24 ${h - 16}H158M24 ${h - 11}H158" stroke="#b9854a" stroke-width="1.2"/>`)
  // front board
  c.raw(`<rect x="0" y="0" width="164" height="${h - 18}" rx="9" fill="${cover}" stroke="${ink}" stroke-width="3.5"/>`)
  c.raw(leather(seed, 164, h - 18))
  c.raw(`<path d="M5 9Q5 4 12 4H28V${h - 22}H12Q5 ${h - 22} 5 ${h - 28}Z" fill="${spine}"/><path d="M28 3V${h - 20}" stroke="${ink}" stroke-width="2.5"/>`)
  for (const y of [30, h / 2 - 12, h - 58]) c.raw(`<rect x="-4" y="${y}" width="36" height="10" rx="5" fill="#b4652f" stroke="${ink}" stroke-width="2.4"/><path d="M2 ${y + 3}H26" stroke="#f0a868" stroke-width="1.6" stroke-linecap="round"/>`)
  c.raw(`<rect x="40" y="13" width="112" height="${h - 44}" rx="4" fill="none" stroke="${gold}" stroke-width="1.6"/>`)
  c.raw(corner(46, 19, 1, 1) + corner(146, 19, -1, 1) + corner(46, h - 37, 1, -1) + corner(146, h - 37, -1, -1))
  // parchment medallion with the official mark
  c.raw(`<circle cx="96" cy="82" r="40" fill="${cream}" stroke="${ink}" stroke-width="3"/><circle cx="96" cy="82" r="34" fill="none" stroke="#c99a4e" stroke-width="1.4" stroke-dasharray="3 3"/>`)
  c.raw(`<path transform="translate(72 58) scale(2)" d="${logo.path}" fill="${mark}"/>`)
  const size = Math.min(30, Math.floor((90 / measure('display', name, 100)) * 100))
  c.text('display', name, 96, h - 52, size, cream)
  c.raw(star(96, 134, 6, gold) + star(62, 132, 4, gold) + star(130, 136, 4, gold))
  c.raw(sprig(166, 34, 0.9, '#7f9d48', true) + sprig(164, 6, 0.6, '#96b25a', true))
  c.raw('</g>')
}

/** Books along one plank. `offset` is the number of the first book, to keep each one's texture. */
function row(c, books, foot, offset) {
  books.forEach((book, i) => volume(c, book, 14 + i * 186, foot, 11 + (offset + i) * 97))
  const width = books.length * 186 + 8
  c.raw(`<g transform="translate(0 ${foot - 12})">${shelfShapes(tones, width)}</g>`)
}

/** Drawing units, and the pixels drawn per unit. */
export const layouts = {
  row: { width: 752, height: 272, density: 1.6 },
  stacked: { width: 380, height: 540, density: 2 },
}

function shelf(layout) {
  const { width, height } = layouts[layout]
  const c = canvas(width, height)
  if (layout === 'row') row(c, volumes, 248, 0)
  else {
    row(c, volumes.slice(0, 2), 248, 0)
    row(c, volumes.slice(2), 516, 2)
  }
  return c.toString()
}

const render = (svg, density) => sharp(Buffer.from(svg), { density: 72 * density }).webp({ quality: 80, alphaQuality: 90 })

/** The librarian cat asleep on its books, on a shelf of their own. Widths follow the float, as in the bookshelf. */
export const catCanvases = { small: 720, medium: 1080, wide: 380 }
async function cat(width) {
  const plank = `<svg xmlns="http://www.w3.org/2000/svg" width="372" height="34">${shelfShapes(tones, 372)}</svg>`
  const left = Math.round((width - 360) / 2)
  return sharp({ create: { width, height: 236, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: Buffer.from(plank), left: Math.round((width - 372) / 2), top: 193 },
      // 216 is the foot of the lowest book in the drawing, set on the plank
      { input: await sharp(LIBRARIAN).extract({ left: 0, top: 16, width: 360, height: 216 }).png().toBuffer(), left, top: 0 },
    ])
    .webp({ quality: 84, alphaQuality: 90 })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  mkdirSync('assets/editorial/library', { recursive: true })
  for (const [name, { density }] of Object.entries(layouts)) console.log(name, (await render(shelf(name), density).toFile(`assets/editorial/library/volumes-${name}.webp`)).size)
  for (const [name, width] of Object.entries(catCanvases)) console.log('cat', name, (await (await cat(width)).toFile(`assets/editorial/library/librarian-${name}.webp`)).size)
}
