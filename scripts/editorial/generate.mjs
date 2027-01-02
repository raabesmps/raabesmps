// Editorial foundation: section titles, ornaments, shelves and the page that shows them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { closing, metrics, opening, projects, technicalLibrary, titles } from '../data.mjs'
import { editorial, identities, markers } from '../tokens.mjs'
import { CLEANED, SITTING } from './art.mjs'
import { canvas, measure, sprig, star, wrap } from './type.mjs'

/** Widths at which a picture swaps to the narrow drawing. */
export const NARROW = 600

const stroke = (d, colour, width = 1.8) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`

/** Hand-drawn underline: two strokes that do not quite meet, with a star between them. */
const underline = (t, cx, y, half) =>
  stroke(`M${cx - half} ${y}Q${cx - half * 0.42} ${y + 7} ${cx - 10} ${y}M${cx + 10} ${y}Q${cx + half * 0.5} ${y - 6} ${cx + half} ${y + 2}`, t.gold) + star(cx, y, 7, t.terracotta)

/** Breaks after a comma, otherwise into two lines of similar length. */
export function balance(text, size, limit) {
  if (measure('display', text, size) <= limit) return [text]
  // a comma is where a reader would break the line
  const clauses = text.split(', ')
  if (clauses.length === 2) return [clauses[0] + ',', clauses[1]]
  const words = text.split(' ')
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  const widest = (lines) => Math.max(...lines.map((line) => measure('display', line, size)))
  return splits.reduce((best, lines) => (widest(lines) < widest(best) ? lines : best))
}

function title(text, theme, narrow) {
  const t = editorial[theme]
  if (narrow) {
    const lines = balance(text, 34, 290)
    const height = lines.length * 42 + 40
    // only a line wider than the canvas is set smaller
    const widest = Math.max(...lines.map((line) => measure('display', line, 34)))
    const size = widest <= 320 ? 34 : Math.floor((34 * 320) / widest)
    const c = canvas(340, height - 8, 8)
    c.pressed(lines.map((line, i) => [line, 170, 36 + i * 42]), size, t.heading, t.speckle)
    c.raw(underline(t, 170, height - 16, 100) + sprig(16, height - 6, 0.7, t.leaf) + sprig(324, height - 6, 0.7, t.leaf, true))
    return c.toString()
  }
  const c = canvas(760, 81, 10)
  const size = measure('display', text, 42) <= 600 ? 42 : Math.floor((600 / measure('display', text, 100)) * 100)
  c.pressed([[text, 380, 54]], size, t.heading, t.speckle)
  const half = measure('display', text, size) / 2
  c.raw(underline(t, 380, 82, Math.min(120, half)))
  // the ornaments hug the words, so short and long titles keep the same balance
  c.raw(sprig(380 - half - 74, 66, 0.95, t.leaf) + sprig(380 + half + 74, 66, 0.95, t.leaf, true))
  c.raw(star(380 - half - 30, 22, 6, t.gold) + star(380 + half + 26, 18, 5, t.gold) + star(380 + half + 46, 84, 4, t.terracotta))
  return c.toString()
}

export const shelfShapes = (t, width) =>
  `<path d="M6 12Q${width / 3} 9 ${width / 2} 12T${width - 6} 11L${width - 8} 24Q${width / 2} 27 8 23Z" fill="${t.wood}"/>` +
  stroke(`M14 17Q${width / 4} 15 ${width / 2.4} 18M${width / 2} 19Q${width * 0.7} 16 ${width - 40} 18M9 12Q${width / 2} 8 ${width - 8} 11`, t.woodLine, 1.2) +
  sprig(width - 62, 21, 0.75, t.leaf) + star(24, 29, 4, t.gold)

function shelf(theme, width) {
  const c = canvas(width, 34)
  c.raw(shelfShapes(editorial[theme], width))
  return c.toString()
}

/** Botanical break between two movements of the page. */
function divider(theme) {
  const t = editorial[theme]
  const c = canvas(320, 36)
  c.raw(sprig(150, 26, 0.9, t.leaf, true) + sprig(170, 26, 0.9, t.leaf) + star(160, 18, 7, t.terracotta) + star(70, 20, 4, t.gold) + star(250, 20, 4, t.gold))
  return c.toString()
}

/** A loose pen stroke, for signatures and notes. */
function flourish(theme) {
  const t = editorial[theme]
  const c = canvas(240, 28)
  c.raw(stroke('M8 18C50 4 92 26 128 15C150 8 148 2 138 6C126 12 150 26 182 17C200 12 214 13 232 9', t.gold, 1.6) + star(232, 9, 4, t.terracotta))
  return c.toString()
}

/** Name and role for narrow columns, where the lettering on the banner is too small to read. */
function identity(theme) {
  const t = editorial[theme]
  const c = canvas(320, 84, 8)
  c.text('display', 'Raabe Sampaio', 160, 34, 32, t.heading)
  c.text('display', 'Full Stack Developer', 160, 62, 18, t.heading)
  c.text('body', 'PHP  ·  Laravel  ·  Vue.js  ·  TypeScript', 160, 86, 15, t.heading)
  return c.toString()
}

/** The curious cat and their books, resting on the illustrated shelf. */
function vignette(theme) {
  const t = editorial[theme]
  const c = canvas(340, 166, 14)
  c.image(CLEANED, 50, 0, 240, 167)
  c.raw(`<g transform="translate(0 144)">${shelfShapes(t, 340)}</g>`)
  c.raw(sprig(10, 156, 0.8, t.leaf) + star(30, 70, 6, t.gold) + star(312, 44, 5, t.gold) + star(322, 118, 4, t.terracotta))
  return c.toString()
}

const MARKER_WIDTH = 80
const INDENT = 150

/** Tassel and bead at the end of a marker's cord. */
const hanging = (t) => `${stroke('M178 114v30M173 114l-4 29M183 114l4 29', t.terracotta, 2.4)}<circle cx="178" cy="112" r="6" fill="${t.gold}"/>`

/** A bookmark carrying only the number; the full result is the native caption beside it. */
export function marker(id, value, theme, compact, swing) {
  const m = markers[theme]
  const t = editorial[theme]
  const shape = 'M14 34Q14 28 20 28L150 27Q157 27 157 34L158 250L86 222L13 251Z'
  const drawing = [
    `<path d="${shape}" fill="${m[id]}"/>`,
    `<path d="M23 37L148 36L149 236L86 212L22 237Z" fill="none" stroke="${m.gold}" stroke-width="1.2" stroke-dasharray="14 2 40 3"/>`,
    `<circle cx="86" cy="52" r="6" fill="none" stroke="${m.gold}" stroke-width="2"/>`,
    star(46, 74, 5, m.gold) + star(127, 84, 7, m.gold) + star(116, 66, 3, m.gold),
    stroke('M50 148Q70 154 86 148T122 149', m.gold, 1.6),
    sprig(63, 188, 0.9, m.gold),
    // the cord: a loop through the hole and the part that hangs, which the motion lot swings from the top
    ...(swing
      ? [stroke('M86 52C88 16 118 2 148 12', t.terracotta, 3), swing(stroke('M148 12C178 22 178 66 178 112', t.terracotta, 3) + hanging(t))]
      : [stroke('M86 52C88 16 118 2 148 12C178 22 178 66 178 112', t.terracotta, 3), hanging(t)]),
  ].join('')
  // on wide columns, empty space at the left brings the marker and its caption towards the centre
  const indent = compact ? 0 : INDENT
  const scale = MARKER_WIDTH / 182
  const c = canvas(indent + MARKER_WIDTH, Math.round(248 * scale))
  c.raw(`<g transform="translate(${indent} 0) scale(${scale.toFixed(4)}) translate(-10 -4)">`)
  c.raw(drawing)
  // one size for the three, set by the widest result
  const size = Math.min(48, ...metrics.map((x) => Math.floor((112 / measure('display', x.value, 100)) * 100)))
  c.text('display', value, 86, 130, size, m.ink)
  c.raw('</g>')
  return c.toString()
}

/** A project name, lettered in the colour of its own cover. */
function bookTitle({ name, identity }, theme) {
  const t = editorial[theme]
  const c = canvas(340, 62)
  c.pressed([[name, 170, 40]], 36, identities[identity][theme], t.speckle)
  c.raw(stroke('M122 53Q142 58 160 53M180 53Q200 48 218 54', t.gold, 1.5) + star(170, 53, 5, t.terracotta))
  return c.toString()
}

const number = (index) => String(index + 1).padStart(2, '0')

/** A numbered paper slip, pinned beside an engineering note. Its paper reads on both themes. */
function slip(index) {
  const c = canvas(40, 54)
  c.raw('<g transform="scale(0.69)">')
  const tilt = [-2.5, 2, -1.5, 2.5, -2][index % 5]
  c.raw(`<g transform="rotate(${tilt} 29 39)"><path d="M6 8L51 7L52 70L40 66L29 72L18 66L7 71Z" fill="#f4e4c1" stroke="#a8813f" stroke-width="1.6" stroke-linejoin="round"/>`)
  c.raw(`<circle cx="29" cy="9" r="5" fill="#b0573a" stroke="#6e3322" stroke-width="1.4"/>`)
  c.text('display', number(index), 29, 44, 24, '#4a2a1c')
  c.raw(stroke('M17 52Q24 55 29 52T41 53', '#a8813f', 1.3) + star(29, 60, 3, '#b0573a') + '</g></g>')
  return c.toString()
}

// the colophon's paper keeps its own colours, so one file reads on both themes
const paper = { sheet: '#f6e7c6', edge: '#c9a464', ink: '#4b2a63', terracotta: '#a34a2f' }

/** The torn head of the cat's note, with its title. */
function noteHead() {
  const c = canvas(420, 76)
  c.raw(`<path d="M8 16L40 9L86 13L131 6L188 11L240 7L295 12L342 6L384 11L412 8L409 34L413 58L410 74H10L7 52L11 34Z" fill="${paper.sheet}" stroke="${paper.edge}" stroke-width="1.6" stroke-linejoin="round"/>`)
  c.text('display', 'A note from my cat', 210, 48, 30, paper.ink)
  c.raw(stroke('M120 62Q160 68 200 62M220 62Q262 56 300 63', paper.edge, 1.5) + star(210, 62, 6, paper.terracotta) + star(46, 40, 6, paper.edge) + star(374, 40, 6, paper.edge))
  return c.toString()
}

/** The torn foot of the same sheet. */
function noteFoot() {
  const c = canvas(420, 30)
  c.raw(`<path d="M10 2H410L413 14L408 22L374 27L322 21L268 28L214 22L160 27L104 21L52 26L11 20L7 12Z" fill="${paper.sheet}" stroke="${paper.edge}" stroke-width="1.6" stroke-linejoin="round"/>`)
  c.raw(stroke('M120 11Q165 15 210 11T300 11', paper.edge, 1.3))
  return c.toString()
}

/** A rubber stamp with a paw, on its own so it can be animated later. */
function pawStamp() {
  const c = canvas(84, 84)
  const red = paper.terracotta
  c.raw(`<g transform="rotate(-12 42 42)" opacity="0.92"><circle cx="42" cy="42" r="38" fill="none" stroke="${red}" stroke-width="3" stroke-dasharray="52 3 31 2 66 4"/><circle cx="42" cy="42" r="31" fill="none" stroke="${red}" stroke-width="1.2" stroke-dasharray="4 3"/>`)
  c.raw(`<path d="M42 41C51 41 60 53 56 61C52 67 47 60 42 60C37 60 32 67 28 61C24 53 33 41 42 41Z" fill="${red}"/>`)
  for (const [x, y, angle] of [[25, 40, -28], [35, 29, -9], [49, 29, 9], [59, 40, 28]]) c.raw(`<ellipse cx="${x}" cy="${y}" rx="5.4" ry="7.2" transform="rotate(${angle} ${x} ${y})" fill="${red}"/>`)
  c.raw('</g>')
  return c.toString()
}

// ---- references used by pages ----

const picture = (path, alt, attributes = '') =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img src="${path}-light.svg" alt="${alt}"${attributes}></picture>`

const responsive = (path, alt, attributes = '') =>
  `<picture><source media="(prefers-color-scheme: dark) and (max-width: ${NARROW}px)" srcset="${path}-dark-narrow.svg"><source media="(max-width: ${NARROW}px)" srcset="${path}-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img src="${path}-light.svg" alt="${alt}"${attributes}></picture>`

/** A section title: its own anchor, a real heading, the words as the image's text. */
export const heading = (base, { anchor, id, text }, level = 2) =>
  `<a name="${anchor}"></a>\n<h${level} align="center">${responsive(`${base}/titles/${id}`, text)}</h${level}>`
export const shelfTag = (base) => `<p align="center">${responsive(`${base}/ornaments/shelf`, '', ' width="100%"')}</p>`
export const ornamentTag = (base, name) => `<p align="center">${picture(`${base}/ornaments/${name}`, '')}</p>`

/** Up to this width the column has no room to indent the markers, nor to make the banner legible. */
export const COLUMN = 1011

const themed = (path, alt, attributes = '') => picture(path, alt, attributes)
const markerTag = (base, id) =>
  `<picture><source media="(prefers-color-scheme: dark) and (max-width: ${COLUMN}px)" srcset="${base}/markers/${id}-dark-compact.svg"><source media="(max-width: ${COLUMN}px)" srcset="${base}/markers/${id}-light-compact.svg"><source media="(prefers-color-scheme: dark)" srcset="${base}/markers/${id}-dark.svg"><img src="${base}/markers/${id}-light.svg" alt="" align="left"></picture>`
const caption = (m) => `<b>${m.value}</b> ${m.text}`
/** One marker floated beside its caption; the two breaks above the words lower them to its middle. */
const row = (base, m) => `<p>\n${markerTag(base, m.id)}\n<br><br>\n${caption(m)}<br clear="left">\n</p>`
const escapeText = (text) => text.replaceAll("'", '&#39;')

/** Banner to Professional impact, as it stands in the profile README. */
export function openingMarkdown() {
  const base = 'assets/editorial'
  const byId = Object.fromEntries(titles.map((t) => [t.id, t]))
  const narrowOnly = `<picture><source media="(prefers-color-scheme: dark) and (max-width: ${COLUMN}px)" srcset="${base}/opening/identity-dark.svg"><source media="(max-width: ${COLUMN}px)" srcset="${base}/opening/identity-light.svg"><img src="assets/components/header/blank.svg" alt=""></picture>`
  return `<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/banners/hero-dark.webp"><img src="assets/banners/hero-light.webp" width="100%" alt="${opening.identity}"></picture></h1>

<p align="center">
${narrowOnly}<br>
${opening.links.map(([label, url]) => `<a href="${url}">${label}</a>`).join(' &nbsp;·&nbsp;\n')}
</p>

${heading(base, byId.hello)}

${opening.paragraphs.map((p) => `<p align="center">${escapeText(p)}</p>`).join('\n')}

<p align="center"><em>${opening.note}</em><br>${opening.signature}<br>${themed(`${base}/ornaments/flourish`, '')}</p>

<p align="center"><strong>${opening.availability}</strong><br>${opening.languages.map((l) => l.replaceAll(' ', '&nbsp;')).join(' · ')}</p>

<p align="center">${themed(`${base}/opening/curious`, opening.cat)}</p>

${heading(base, byId.impact)}

${metrics.map((m) => row(base, m)).join('\n\n')}`
}

/** The column is measured in CSS pixels of the viewport: up to 1011 the book stands above its text. */
const bookCover = ({ id, cover }, side) =>
  `<picture><source media="(max-width: ${NARROW}px)" srcset="assets/editorial/books/${id}-small.webp"><source media="(max-width: ${COLUMN}px)" srcset="assets/editorial/books/${id}-medium.webp"><source media="(min-width: ${COLUMN + 1}px)" srcset="assets/editorial/books/${id}-wide.webp 2x"><img src="assets/editorial/books/${id}-wide.webp" alt="${cover}" align="${side}"></picture>`

function volume(p, index) {
  const base = 'assets/editorial/titles/book-' + p.id
  const links = p.links.length
    ? `<p align="center">${p.links.map(([label, url]) => `<a href="${url}">${label}</a>`).join(' · ')}</p>`
    : `<p align="center">${p.note}<br><sub>No public demo or repository</sub></p>`
  const screenshot = p.screenshot
    ? `\n<div align="center">\n<details>\n<summary>View project screenshot</summary>\n<br>\n<img src="assets/screenshots/${p.id}.webp" width="360" alt="${p.screenshot}">\n</details>\n</div>`
    : ''
  return `<p>\n${bookCover(p, index % 2 ? 'right' : 'left')}\n</p>
<h3 align="center">${picture(base, p.name)}</h3>
<p align="center">${p.name}. ${p.text}</p>
<p align="center">${p.tech.join(' · ')}</p>
${links}${screenshot}
<br clear="all">`
}

/** The Developer’s Bookshelf, as it stands in the profile README. */
export function bookshelfMarkdown() {
  return `${heading('assets/editorial', titles.find((t) => t.id === 'bookshelf'))}

${projects.map(volume).join('\n\n')}`
}

const block = (name, content) => (readme) => {
  const start = `<!-- editorial:${name}, generated by scripts/editorial/generate.mjs -->`
  const end = `<!-- /editorial:${name} -->`
  const [before, rest] = readme.split(start)
  return `${before}${start}\n${content()}\n${end}${rest.split(end)[1]}`
}
export const withBookshelf = block('bookshelf', bookshelfMarkdown)

const volumeShelf = (base) =>
  `<picture><source media="(max-width: ${COLUMN}px)" srcset="${base}/library/volumes-stacked.webp 2x"><source media="(min-width: ${COLUMN + 1}px)" srcset="${base}/library/volumes-row.webp 1.6x"><img src="${base}/library/volumes-row.webp" alt="Four books on a shelf, one for each favourite: ${technicalLibrary.volumes.join(', ')}"></picture>`

const librarian = (base) =>
  `<picture><source media="(max-width: ${NARROW}px)" srcset="${base}/library/librarian-small.webp"><source media="(max-width: ${COLUMN}px)" srcset="${base}/library/librarian-medium.webp"><source media="(min-width: ${COLUMN + 1}px)" srcset="${base}/library/librarian-wide.webp 1.25x"><img src="${base}/library/librarian-wide.webp" alt="The librarian cat asleep on a stack of books" align="right"></picture>`

const ampersand = (text) => text.replaceAll('&', '&amp;')
const note = (base) => (n, index) =>
  `<p>\n<picture><img src="${base}/library/note-${number(index)}.svg" alt="" align="left"></picture>\n</p>
<h3>${number(index)} — ${ampersand(n.title)}</h3>
<br clear="left">
<p>${n.tech.join(' · ')}</p>`

/** The Technical Library, as it stands in the profile README. */
export function libraryMarkdown() {
  const base = 'assets/editorial'
  return `${heading(base, titles.find((t) => t.id === 'library'))}

<p align="center"><strong>Favorite volumes</strong></p>
<p align="center">${volumeShelf(base)}</p>
<p align="center">${technicalLibrary.volumes.join(' · ')}</p>

<p>
${librarian(base)}
</p>

${technicalLibrary.notes.map(note(base)).join('\n\n')}
<br clear="all">`
}
export const withLibrary = block('library', libraryMarkdown)

/** Evidence for the one column of notes: GitHub's only two columns are a table, and it draws its borders. */
function noteColumns() {
  const cell = (n, i) => `<td width="50%" valign="top"><b>${number(i)} — ${ampersand(n.title)}</b><br>${n.tech.join(' · ')}</td>`
  const rows = [0, 2, 4].map((i) => `<tr>${technicalLibrary.notes.slice(i, i + 2).map((n, j) => cell(n, i + j)).join('')}</tr>`)
  return `<!-- Generated by scripts/editorial/generate.mjs. Do not edit by hand. -->
# Engineering notes: two columns compared

The [profile README](../../README.md) sets the five notes in one column, with the librarian cat beside them on wide windows.

## Two columns, the only way GitHub allows with native text

\`style\` and \`class\` are removed, so columns need a table, and GitHub draws borders on every cell.

<table>
${rows.join('\n')}
</table>
`
}

/** Behind the code: the five practices as a native list. */
export function codeMarkdown() {
  return `${heading('assets/editorial', titles.find((t) => t.id === 'code'))}

${closing.practices.map(([lead, rest]) => `- **${lead}**${rest}`).join('\n')}

${ornamentTag('assets/editorial', 'flourish')}`
}
export const withCode = block('code', codeMarkdown)

/** The call to write, then the cat's note: paper head and foot around native words. */
export function closingMarkdown() {
  const base = 'assets/editorial/closing'
  const centred = (content) => `<p align="center">${content}</p>`
  return [
    heading('assets/editorial', titles.find((t) => t.id === 'contact')),
    centred(closing.links.map(([label, url]) => `<a href="${url}">${label}</a>`).join(' &nbsp;·&nbsp; ')),
    `<h3 align="center"><picture><img src="${base}/note-head.svg" alt="A note from my cat"></picture></h3>`,
    centred(`<strong>${closing.inspection}</strong>`),
    centred(closing.note),
    centred(`<em>${closing.signature}</em>`),
    centred(`<picture><img src="${base}/paw-stamp.svg" alt=""></picture><br>\n${closing.approval}`),
    centred(`<picture><img src="${base}/note-foot.svg" alt=""></picture>`),
    centred(`<picture><img src="${SITTING}" width="170" alt="${closing.cat}"></picture>`),
  ].join('\n\n')
}
export const withClosing = block('closing', closingMarkdown)

/** The alternative for the note: the whole sheet drawn, its words only in the alt text. */
function noteAlternative() {
  return `<!-- Generated by scripts/editorial/generate.mjs. Do not edit by hand. -->
# A note from my cat: compositions compared

The [profile README](../../README.md) uses native words between the torn head and foot of a sheet. GitHub offers no way to put native text on a paper background.

## The whole sheet as one image

The words sit on the paper, but the page search cannot find them.

<p align="center"><img src="note-sheet.svg" alt="A note from my cat. ${closing.inspection}. ${closing.note} ${closing.signature}. ${closing.approval}"></p>
`
}

function noteSheet() {
  const c = canvas(420, 300)
  c.raw(`<path d="M8 16L86 13L188 11L295 12L412 8L409 90L413 180L409 282L374 290L268 291L160 290L52 289L10 284L7 180L11 90Z" fill="${paper.sheet}" stroke="${paper.edge}" stroke-width="1.6" stroke-linejoin="round"/>`)
  c.text('display', 'A note from my cat', 210, 52, 30, paper.ink)
  c.text('display', closing.inspection, 210, 90, 17, paper.terracotta)
  for (const [i, line] of wrap('body', closing.note, 340, 20).entries()) c.text('body', line, 210, 126 + i * 26, 20, '#3a2418')
  c.text('body', closing.signature, 210, 218, 20, paper.ink)
  c.text('body', closing.approval, 210, 268, 18, paper.ink)
  c.raw(star(70, 242, 6, paper.edge) + star(350, 242, 6, paper.edge) + sprig(330, 262, 0.8, '#76955f'))
  return c.toString()
}

export const START = '<!-- editorial:opening, generated by scripts/editorial/generate.mjs -->'
export const END = '<!-- /editorial:opening -->'

/** The README with the generated opening in place; everything outside the markers is left as it is. */
export function withOpening(readme) {
  const [before, rest] = readme.split(START)
  return `${before}${START}\n${openingMarkdown()}\n${END}${rest.split(END)[1]}`
}

/** The compact rows on a page of their own, to check them in GitHub's renderer. */
function layouts() {
  const base = '../../assets/editorial'
  return `<!-- Generated by scripts/editorial/generate.mjs. Do not edit by hand. -->
# Professional impact: compact markers

Proof page for the composition of the [profile README](../../README.md): one row per result, the marker floated beside its native caption, with no table.

${metrics.map((m) => row(base, m)).join('\n\n')}
`
}

function preview() {
  const base = '../../assets/editorial'
  return `<!-- Generated by scripts/editorial/generate.mjs. Do not edit by hand. -->
> G7.7.2-A, editorial foundation. A proof page, not the profile.

<p align="center">${titles.map((t) => `<a href="#${t.anchor}">${t.text}</a>`).join(' · ')}</p>

${titles.map((t, i) => `${heading(base, t)}\n\n${[ornamentTag(base, 'flourish'), ornamentTag(base, 'divider'), shelfTag(base)][i % 3]}`).join('\n\n')}

## Heading level compared

The titles above are \`h2\`, and GitHub draws its own rule under them. The same title as \`h3\` has no rule:

<h3 align="center">${responsive(`${base}/titles/bookshelf`, titles[2].text)}</h3>
`
}

/** Every file of the foundation, by path from the repository root. */
export function build() {
  const files = {}
  for (const theme of ['light', 'dark']) {
    for (const { id, text } of titles) {
      files[`assets/editorial/titles/${id}-${theme}.svg`] = title(text, theme, false)
      files[`assets/editorial/titles/${id}-${theme}-narrow.svg`] = title(text, theme, true)
    }
    for (const p of projects) files[`assets/editorial/titles/book-${p.id}-${theme}.svg`] = bookTitle(p, theme)
    files[`assets/editorial/opening/identity-${theme}.svg`] = identity(theme)
    files[`assets/editorial/opening/curious-${theme}.svg`] = vignette(theme)
    for (const m of metrics) {
      files[`assets/editorial/markers/${m.id}-${theme}.svg`] = marker(m.id, m.value, theme, false)
      files[`assets/editorial/markers/${m.id}-${theme}-compact.svg`] = marker(m.id, m.value, theme, true)
    }
    files[`assets/editorial/ornaments/shelf-${theme}.svg`] = shelf(theme, 760)
    files[`assets/editorial/ornaments/shelf-${theme}-narrow.svg`] = shelf(theme, 340)
    files[`assets/editorial/ornaments/divider-${theme}.svg`] = divider(theme)
    files[`assets/editorial/ornaments/flourish-${theme}.svg`] = flourish(theme)
  }
  technicalLibrary.notes.forEach((_, i) => (files[`assets/editorial/library/note-${number(i)}.svg`] = slip(i)))
  files['docs/previews/library-layouts.md'] = noteColumns()
  files['assets/editorial/closing/note-head.svg'] = noteHead()
  files['assets/editorial/closing/note-foot.svg'] = noteFoot()
  files['assets/editorial/closing/paw-stamp.svg'] = pawStamp()
  files['docs/previews/note-sheet.svg'] = noteSheet()
  files['docs/previews/colophon-layouts.md'] = noteAlternative()
  files['docs/previews/foundation.md'] = preview()
  files['docs/previews/impact-layouts.md'] = layouts()
  return files
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const [path, content] of Object.entries(build())) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, content)
  }
  writeFileSync('README.md', withClosing(withCode(withLibrary(withBookshelf(withOpening(readFileSync('README.md', 'utf8').replaceAll('\r\n', '\n')))))))
  console.log('generated', Object.keys(build()).length, 'files and the README blocks')
}
