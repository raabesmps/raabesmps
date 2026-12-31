// Editorial toolkit: Fraunces drawn as glyph outlines, paper grain and hand-drawn ornaments.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

/** Families of the editorial edition. Body and mono join when a component draws them. */
export const families = {
  display: { package: '@fontsource/fraunces', file: 'fraunces-latin-700-normal.woff' },
  body: { package: '@fontsource/source-sans-3', file: 'source-sans-3-latin-400-normal.woff' },
}
const loaded = new Map()
function face(font) {
  if (!loaded.has(font)) {
    const { package: name, file } = families[font]
    const bytes = readFileSync(new URL(`../../node_modules/${name}/files/${file}`, import.meta.url))
    loaded.set(font, opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)))
  }
  return loaded.get(font)
}

export const measure = (font, text, size) => face(font).getAdvanceWidth(text, size)

export function wrap(font, text, width, size) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (!lines.at(-1) || measure(font, next, size) <= width) lines[lines.length - 1] = next
    else lines.push(word)
  }
  return lines
}

const round = (n) => Math.round(n * 100) / 100

/** A repeated 48px tile of paper grain. Same strokes on every run, a few hundred bytes per file. */
function grainTile(colour) {
  let seed = 7
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  let d = ''
  for (let i = 0; i < 46; i++) d += `M${Math.round(next() * 46)} ${Math.round(next() * 46)}l${round(next() * 3 - 1.5)} ${round(next() * 1.2 - 0.6)}`
  return `<pattern id="grain" width="48" height="48" patternUnits="userSpaceOnUse"><path d="${d}" stroke="${colour}" stroke-width="0.8" stroke-linecap="round" fill="none"/></pattern>`
}

export const star = (x, y, r, fill) =>
  `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`

/** One stem and five leaves, growing to the right of (x, y); `flip` mirrors it. */
export function sprig(x, y, scale, colour, flip = false) {
  const leaf = (lx, ly, angle) => `<path d="M0 0Q8 -7 17 0Q8 7 0 0Z" transform="translate(${lx} ${ly}) rotate(${angle})" fill="${colour}"/>`
  return `<g transform="translate(${round(x)} ${y}) scale(${flip ? -scale : scale} ${scale})"><path d="M0 0Q26 -4 52 -18" fill="none" stroke="${colour}" stroke-width="1.6" stroke-linecap="round"/>${leaf(12, -2, -62)}${leaf(20, -3, 38)}${leaf(32, -8, -68)}${leaf(40, -11, 22)}${leaf(52, -18, -30)}</g>`
}

/** `lift` trims that many units of empty space off the top of the drawing. */
export function canvas(width, height, lift = 0) {
  const glyphs = new Map()
  const body = []
  let grain = ''

  const uses = (font, text, x, y, size) => {
    const type = face(font)
    let cursor = x - measure(font, text, size) / 2
    let previous
    let out = ''
    for (const glyph of type.stringToGlyphs(text)) {
      if (previous) cursor += (type.getKerningValue(previous, glyph) / type.unitsPerEm) * size
      const id = `${font}-${glyph.index}`
      const d = glyph.getPath(0, 0, 100).toPathData(0)
      if (d) {
        glyphs.set(id, d)
        out += `<use href="#${id}" transform="translate(${round(cursor)} ${y}) scale(${round(size / 100)})"/>`
      }
      cursor += (glyph.advanceWidth / type.unitsPerEm) * size
      previous = glyph
    }
    return out
  }

  return {
    raw: (markup) => body.push(markup),
    /** Centred on x. */
    text: (font, text, x, y, size, fill) => body.push(`<g fill="${fill}">${uses(font, text, x, y, size)}</g>`),
    image: (path, x, y, w, h) => body.push(`<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/webp;base64,${readFileSync(path).toString('base64')}"/>`),
    /** Centred lines `[text, x, y]` with the grain showing only inside the letters. */
    pressed: (lines, size, fill, speckle) => {
      const shapes = lines.map(([text, x, y]) => uses('display', text, x, y, size)).join('')
      grain = `${grainTile(speckle)}<clipPath id="ink">${shapes}</clipPath>`
      body.push(`<g fill="${fill}">${shapes}</g><rect width="${width}" height="${height + lift}" fill="url(#grain)" opacity="0.6" clip-path="url(#ink)"/>`)
    },
    toString: () => {
      const paths = [...glyphs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')
      const defs = paths || grain ? `<defs>${paths}${grain}</defs>` : ''
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${defs}${lift ? `<g transform="translate(0 -${lift})">${body.join('')}</g>` : body.join('')}</svg>\n`
    },
  }
}
