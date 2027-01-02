// Writes the small decorative SVGs. No dependencies. Colours are mid tones that read on light and dark.
import { mkdirSync, writeFileSync } from 'node:fs'

const PURPLE = '#8f62c4'
const ORANGE = '#d9771a'
const PINK = '#bd5b93'

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n`
const line = (d, colour, width = 2) => `<path d="${d}" stroke="${colour}" stroke-width="${width}"/>`
const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${fill}"/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`

// A short shelf with a few book spines, used between sections.
const shelf = svg(320, 28, [
  line('M8 25H312', PURPLE),
  rect(138, 7, 7, 17, PURPLE), rect(147, 3, 9, 21, ORANGE), rect(158, 10, 6, 14, PINK), rect(166, 6, 8, 18, PURPLE),
  `<path d="M178 24l9-17 6 3-9 16z" fill="${ORANGE}"/>`,
  dot(8, 25, 3, ORANGE), dot(312, 25, 3, ORANGE),
].join(''))

const glyphs = {
  data: line('M4 5c0-4 16-4 16 0s-16 4-16 0v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0', PURPLE),
  frontend: line('M3 5h18v14H3zM3 9h18', PURPLE) + dot(6, 7, 0.9, ORANGE),
  architecture: line('M12 8v4M6 16v-4h12v4', PURPLE) + rect(9, 3, 6, 5, ORANGE) + rect(3, 16, 6, 5, PURPLE) + rect(15, 16, 6, 5, PURPLE),
  delivery: line('M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', PURPLE),
  testing: line('M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.5 14.5L20 20', PURPLE) + line('M7.5 10l2 2 3.5-3.5', ORANGE),
  portfolio: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18', PURPLE),
  linkedin: line('M4 4h16v16H4zM8 11v5M12 16v-5M12 13c0-3 4-3 4 0v3', PURPLE) + dot(8, 8, 1.2, ORANGE),
  email: line('M3 6h18v12H3zM3 7l9 7 9-7', PURPLE),
}

// The three professional impact seals: a payment card, a calendar and people.
const seals = {
  payments: line('M-13-9h26v18h-26zM-13-3h26M-8 4h7', PURPLE, 2.2),
  scheduling: line('M-11-8h22v19h-22zM-11-2h22M-5-11v5M5-11v5', PURPLE, 2.2) + line('M-4 4l3 3 6-6', ORANGE, 2.2),
  customers: line('M-12 10c0-10 14-10 14 0M-5-8a5 5 0 1 0 .01 0M4-7a4.5 4.5 0 0 1 0 9M7 3c4 1 6 3 6 7', PURPLE, 2.2),
}

const seal = (glyph, width) => {
  const c = width / 2
  const rule = width > 100 ? line(`M10 28H${c - 34}M${c + 34} 28H${width - 10}`, ORANGE) : ''
  return svg(width, 56, `${rule}<circle cx="${c}" cy="28" r="24" stroke="${ORANGE}" stroke-width="2"/><g transform="translate(${c} 28)">${glyph}</g>`)
}

mkdirSync('assets/decorations', { recursive: true })
mkdirSync('assets/icons', { recursive: true })
writeFileSync('assets/decorations/shelf.svg', shelf)
// a bare ledge for Rodolfo to sit on
writeFileSync('assets/decorations/ledge.svg', svg(320, 8, line('M8 3H312', PURPLE) + dot(8, 3, 3, ORANGE) + dot(312, 3, 3, ORANGE)))
for (const [name, body] of Object.entries(glyphs)) writeFileSync(`assets/icons/${name}.svg`, svg(24, 24, body))
for (const [name, glyph] of Object.entries(seals)) {
  for (const [suffix, width] of [['', 250], ['-medium', 180], ['-stacked', 260], ['-small', 224]])
    writeFileSync(`assets/decorations/seal-${name}${suffix}.svg`, seal(glyph, width))
}
