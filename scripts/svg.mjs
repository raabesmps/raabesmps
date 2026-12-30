// Small SVG toolkit. Text is drawn as glyph outlines, so it looks the same on every device and needs no web font.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const load = (weight) => {
  const file = readFileSync(new URL(`../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-${weight}-normal.woff`, import.meta.url))
  return opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
}
const fonts = { 400: load(400), 600: load(600), 800: load(800) }

export function measure(text, size, weight = 400) {
  return fonts[weight].getAdvanceWidth(text, size)
}

export function wrap(text, width, size, weight = 400) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (measure(next, size, weight) <= width || !lines.at(-1)) lines[lines.length - 1] = next
    else lines.push(word)
  }
  return lines
}

export function canvas(width, height) {
  const glyphs = new Map()
  const body = []
  const round = (n) => Math.round(n * 100) / 100
  const api = {
    raw: (markup) => body.push(markup),
    rect: (x, y, w, h, r, fill, stroke = 'none', strokeWidth = 1) =>
      body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`),
    image: (path, x, y, w, h) =>
      body.push(`<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/webp;base64,${readFileSync(path).toString('base64')}"/>`),
    /** 24x24 line icon. */
    icon: (d, x, y, size, stroke) =>
      body.push(`<path transform="translate(${x} ${y}) scale(${round(size / 24)})" d="${d}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),
    text: (text, x, y, size, fill, weight = 400, anchor = 'start') => {
      const font = fonts[weight]
      let cursor = anchor === 'middle' ? x - measure(text, size, weight) / 2 : x
      const uses = []
      let previous
      for (const glyph of font.stringToGlyphs(text)) {
        if (previous) cursor += (font.getKerningValue(previous, glyph) / font.unitsPerEm) * size
        const id = `g${weight}-${glyph.index}`
        const d = glyph.getPath(0, 0, 100).toPathData(1)
        if (d) {
          glyphs.set(id, d)
          uses.push(`<use href="#${id}" transform="translate(${round(cursor)} ${y}) scale(${size / 100})"/>`)
        }
        cursor += (glyph.advanceWidth / font.unitsPerEm) * size
        previous = glyph
      }
      body.push(`<g fill="${fill}">${uses.join('')}</g>`)
    },
    toString: () => {
      const defs = [...glyphs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${body.join('')}</svg>\n`
    },
  }
  return api
}
