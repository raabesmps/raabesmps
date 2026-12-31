// G7.7 proof: approved families drawn as glyph outlines, so no visitor needs them installed.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const load = (family, weight) => {
  const file = readFileSync(new URL(`../../node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`, import.meta.url))
  return opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
}
export const fonts = {
  display: load('fraunces', 700),
  body: load('source-sans-3', 400),
  mono: load('jetbrains-mono', 600),
}

export const measure = (font, text, size) => fonts[font].getAdvanceWidth(text, size)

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

/** Seeded generator: the paper grain is the same on every run. */
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function grain(seed, x, y, width, height, count, colour, opacity) {
  const next = random(seed)
  let d = ''
  for (let i = 0; i < count; i++) d += `M${round(x + next() * width)} ${round(y + next() * height)}l${round(next() * 3 - 1.5)} ${round(next() * 1.2 - 0.6)}`
  return `<path d="${d}" stroke="${colour}" stroke-width="0.8" stroke-linecap="round" opacity="${opacity}" fill="none"/>`
}

export const star = (x, y, r, fill) =>
  `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`

/** A small botanical sprig: one stem and five leaves. */
export function sprig(x, y, scale, colour, flip = false) {
  const leaf = (lx, ly, angle) => `<path d="M0 0Q8 -7 17 0Q8 7 0 0Z" transform="translate(${lx} ${ly}) rotate(${angle})" fill="${colour}"/>`
  return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})"><path d="M0 0Q26 -4 52 -18" fill="none" stroke="${colour}" stroke-width="1.6" stroke-linecap="round"/>${leaf(12, -2, -62)}${leaf(20, -3, 38)}${leaf(32, -8, -68)}${leaf(40, -11, 22)}${leaf(52, -18, -30)}</g>`
}

export function canvas(width, height) {
  const glyphs = new Map()
  const defs = []
  const body = []

  const uses = (font, text, x, y, size, anchor) => {
    const face = fonts[font]
    let cursor = anchor === 'middle' ? x - measure(font, text, size) / 2 : x
    let previous
    let out = ''
    for (const glyph of face.stringToGlyphs(text)) {
      if (previous) cursor += (face.getKerningValue(previous, glyph) / face.unitsPerEm) * size
      const id = `${font}-${glyph.index}`
      const d = glyph.getPath(0, 0, 100).toPathData(1)
      if (d) {
        glyphs.set(id, d)
        out += `<use href="#${id}" transform="translate(${round(cursor)} ${y}) scale(${round(size / 100)})"/>`
      }
      cursor += (glyph.advanceWidth / face.unitsPerEm) * size
      previous = glyph
    }
    return out
  }

  return {
    raw: (markup) => body.push(markup),
    text: (font, text, x, y, size, fill, anchor = 'start') => body.push(`<g fill="${fill}">${uses(font, text, x, y, size, anchor)}</g>`),
    /** Letterpress effect: grain visible only inside the letters. */
    pressed: (id, lines, size, fill, speckle) => {
      const shapes = lines.map(([text, x, y]) => uses('display', text, x, y, size, 'middle')).join('')
      defs.push(`<clipPath id="${id}">${shapes}</clipPath>`)
      body.push(`<g fill="${fill}">${shapes}</g><g clip-path="url(#${id})">${speckle}</g>`)
    },
    toString: (style = '') => {
      const paths = [...glyphs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${style}<defs>${paths}${defs.join('')}</defs>${body.join('')}</svg>\n`
    },
  }
}
