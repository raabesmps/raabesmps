// Draws the metric cards, project cards and the technical library for both themes and two widths.
import { mkdirSync, writeFileSync } from 'node:fs'
import { siLaravel, siPhp, siTypescript, siVuedotjs } from 'simple-icons'
import { core, metrics, projects, shelves } from './data.mjs'
import { canvas, measure, wrap } from './svg.mjs'
import { brands, identities, themes } from './tokens.mjs'

const icons = {
  card: 'M2 5h20v14H2zM2 10h20M5 15h5',
  calendar: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5M9 15l2 2 4-4',
  people: 'M3 20c0-7 12-7 12 0M9 4a4 4 0 1 0 .01 0M16 5a3.5 3.5 0 0 1 0 7M18 14c2 1 3 3 3 6',
  data: 'M4 5c0-4 16-4 16 0s-16 4-16 0v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0',
  frontend: 'M3 4h18v16H3zM3 9h18M6 6.5h.1',
  architecture: 'M12 8v4M6 16v-4h12v4M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6z',
  delivery: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  testing: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.5 14.5L20 20M7.5 10l2 2 3.5-3.5',
}
const logos = { php: siPhp, laravel: siLaravel, vue: siVuedotjs, typescript: siTypescript }

const save = (folder, name, drawing) => {
  mkdirSync(`assets/components/${folder}`, { recursive: true })
  writeFileSync(`assets/components/${folder}/${name}.svg`, drawing.toString())
}
const paragraph = (c, lines, x, y, size, leading, fill, weight = 400, anchor = 'start') =>
  lines.forEach((line, i) => c.text(line, x, y + i * leading, size, fill, weight, anchor))

function metric(m, theme, narrow) {
  const t = themes[theme]
  const width = narrow ? 290 : 264
  const height = narrow ? 104 : 190
  const c = canvas(width, height)
  c.rect(1, 1, width - 2, height - 2, 18, t.surface, t.line, 2)
  const [cx, cy] = narrow ? [42, 52] : [width / 2, 40]
  c.raw(`<circle cx="${cx}" cy="${cy}" r="24" fill="${t.raised}" stroke="${t.orange}" stroke-width="2"/>`)
  c.icon(icons[m.icon], cx - 13, cy - 13, 26, t.purple)
  if (narrow) {
    c.text(m.value, 80, 46, 36, t.purple, 800)
    paragraph(c, wrap(m.text, 196, 14), 80, 68, 14, 18, t.muted)
  } else {
    c.text(m.value, width / 2, 116, 52, t.purple, 800, 'middle')
    paragraph(c, wrap(m.text, 224, 15), width / 2, 146, 15, 20, t.muted, 400, 'middle')
  }
  c.rect(width / 2 - 28, height - 5, 56, 5, 2.5, t.orange)
  return c
}

/** Chips flow left to right and wrap. Returns the height used. */
function chips(c, items, x, y, width, size, colour, t) {
  let cx = x
  let cy = y
  for (const item of items) {
    const w = measure(item, size, 600) + 18
    if (cx + w > x + width) { cx = x; cy += size + 17 }
    c.rect(cx, cy, w, size + 11, (size + 11) / 2, t.raised, colour, 1)
    c.text(item, cx + 9, cy + size + 2, size, colour, 600)
    cx += w + 6
  }
  return cy + size + 11 - y
}

function card(p, theme, narrow) {
  const t = themes[theme]
  const colour = identities[p.identity][theme]
  const width = narrow ? 300 : 394
  const height = narrow ? 318 : 250
  const c = canvas(width, height)
  c.rect(1, 1, width - 2, height - 2, 18, t.surface, colour, 2)
  c.rect(18, 0, 74, 7, 3, colour)
  const art = `assets/components/art/${p.id}.webp`
  if (narrow) {
    c.image(art, 10, 16, 96, 112)
    paragraph(c, wrap(p.name, 170, 25, 800), 116, p.name.length > 8 ? 62 : 72, 25, 28, colour, 800)
    if (p.note) c.text(p.note, 116, 108, 12.5, t.muted, 600)
    paragraph(c, wrap(p.text, 268, 15), 16, 152, 15, 20, t.ink)
    chips(c, p.tech, 16, 254, 270, 12.5, colour, t)
  } else {
    c.image(art, 10, 24, 128, 149)
    c.text(p.name, 150, 48, 25, colour, 800)
    paragraph(c, wrap(p.text, 228, 14.5), 150, 76, 14.5, 20, t.ink)
    if (p.note) c.text(p.note, 150, 184, 12.5, t.muted, 600)
    chips(c, p.tech, 18, 200, 360, 12.5, colour, t)
  }
  return c
}

function logo(c, id, x, y, size, theme) {
  c.raw(`<path transform="translate(${x} ${y}) scale(${size / 24})" d="${logos[id].path}" fill="${brands[id][theme]}"/>`)
}

function library(theme, narrow, only = shelves) {
  const t = themes[theme]
  const books = 'assets/components/art/books.webp'
  const shelfText = (s, w) => wrap(s.tech.join('  ·  '), w, 14)
  const boxHeight = (s, w) => 50 + shelfText(s, w - 28).length * 20
  const shelfBox = (c, s, x, y, w, h) => {
    c.rect(x, y, w, h, 12, t.raised, t.line, 1)
    c.icon(icons[s.icon], x + 14, y + 12, 22, t.orange)
    c.text(s.name, x + 44, y + 29, 16, t.purple, 800)
    paragraph(c, shelfText(s, w - 28), x + 14, y + 56, 14, 20, t.ink)
  }
  const coreTile = (c, item, x, y, w) => {
    c.rect(x, y, w, 72, 14, t.raised, brands[item.id][theme], 2)
    logo(c, item.id, x + w / 2 - 15, y + 9, 30, theme)
    c.text(item.name, x + w / 2, y + 61, 16, t.ink, 800, 'middle')
  }
  const frame = (width, height) => {
    const c = canvas(width, height)
    c.rect(1, 1, width - 2, height - 2, 20, t.surface, t.line, 2)
    return c
  }

  if (narrow) {
    const top = 334
    const c = frame(320, top + only.reduce((sum, s) => sum + boxHeight(s, 292) + 8, 0) + 8)
    c.image(books, 62, 4, 196, 136)
    c.text('Core Technologies', 160, 162, 18, t.purple, 800, 'middle')
    core.forEach((item, i) => coreTile(c, item, 14 + (i % 2) * 150, 174 + Math.floor(i / 2) * 80, 142))
    let y = top
    for (const s of only) {
      shelfBox(c, s, 14, y, 292, boxHeight(s, 292))
      y += boxHeight(s, 292) + 8
    }
    return c
  }

  // two columns of shelves, both stretched to end on the same line
  const columns = [only.filter((_, i) => i < 3), only.filter((_, i) => i >= 3)]
  const natural = columns.map((list) => list.reduce((sum, s) => sum + boxHeight(s, 274), 0) + (list.length - 1) * 8)
  const tallest = Math.max(...natural)
  const top = 130
  const c = frame(846, top + tallest + 16)
  c.image(books, 8, Math.round((top + tallest + 16 - 175) / 2), 252, 175)
  c.text('Core Technologies', 272, 34, 18, t.purple, 800)
  core.forEach((item, i) => coreTile(c, item, 272 + i * 141, 46, 133))
  columns.forEach((list, column) => {
    const extra = list.length ? (tallest - natural[column]) / list.length : 0
    let y = top
    for (const s of list) {
      const h = boxHeight(s, 274) + extra
      shelfBox(c, s, 272 + column * 283, y, 274, h)
      y += h + 8
    }
  })
  return c
}

// Identification shown only on narrow screens, where the text painted on the banner is too small to read.
function identity(theme) {
  const t = themes[theme]
  const c = canvas(320, 92)
  c.text('Raabe Sampaio', 160, 32, 30, t.purple, 800, 'middle')
  c.text('Full Stack Developer', 160, 56, 17, t.ink, 800, 'middle')
  c.text('PHP  ·  Laravel  ·  Vue.js  ·  TypeScript', 160, 80, 13.5, t.muted, 600, 'middle')
  return c
}

/** Rodolfo floats beside the text on wide screens; the wider canvas makes him stack on narrow ones. */
function curious(width) {
  const c = canvas(width, 146)
  c.image('assets/components/art/curious.webp', (width - 210) / 2, 0, 210, 146)
  return c
}

save('header', 'blank', canvas(1, 1))
for (const theme of ['light', 'dark']) save('header', `identity-${theme}`, identity(theme))
save('decorations', 'curious', curious(230))
save('decorations', 'curious-narrow', curious(330))

for (const theme of ['light', 'dark']) {
  for (const narrow of [false, true]) {
    const suffix = `${theme}${narrow ? '-narrow' : ''}`
    for (const m of metrics) save('metrics', `${m.id}-${suffix}`, metric(m, theme, narrow))
    for (const p of projects) save('project-cards', `${p.id}-${suffix}`, card(p, theme, narrow))
    save('technical-library', `library-${suffix}`, library(theme, narrow))
  }
}
