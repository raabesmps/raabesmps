// Builds the G7.7.1 proof: vector components and the demonstration pages. Content comes from scripts/data.mjs.
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { metrics, projects } from '../data.mjs'
import { canvas, grain, measure, sprig, star, wrap } from './type.mjs'

export const root = 'prototypes/g77'

export const themes = {
  light: { heading: '#54236d', gold: '#a8813f', goldText: '#86661f', terracotta: '#b0573a', leaf: '#5d7a4f', speckle: '#f6e9d0', wood: '#8a5a3b', woodLine: '#6b412a', bookmark: '#59306d', bookmarkInk: '#fff0d6', bookmarkGold: '#d8b785', cord: '#b0573a' },
  dark: { heading: '#f4ddbe', gold: '#d8b785', goldText: '#d8b785', terracotta: '#e08a6a', leaf: '#9bbd88', speckle: '#8a6a3c', wood: '#7a5138', woodLine: '#b58a62', bookmark: '#4b2a63', bookmarkInk: '#fff0d6', bookmarkGold: '#d8b785', cord: '#e08a6a' },
}
export const volumes = [
  { id: 'mes-certo', volume: 'VOL. I', colour: { light: '#2f6b4a', dark: '#8fd3a8' }, links: [['Live demo', 'https://mes-certo.aquifunciona.dev.br'], ['Showcase repository', 'https://github.com/raabesmps/mes-certo']], shot: 'Mês Certo showing the best months for hiking in Paraty' },
  { id: 'howler', volume: 'VOL. II', colour: { light: '#9c2f24', dark: '#ff9b8a' }, links: [['Live demo', 'https://howler.aquifunciona.dev.br'], ['Source code', 'https://github.com/raabesmps/howler']], shot: 'Six Howler screens, from writing the message to the envelope burning' },
].map((v) => ({ ...v, ...projects.find((p) => p.id === v.id) }))
export const metric = metrics.find((m) => m.id === 'payments')

const title = 'The Developer’s Bookshelf'

function titleArt(theme, narrow) {
  const t = themes[theme]
  const [width, height] = narrow ? [340, 140] : [760, 112]
  const c = canvas(width, height)
  const lines = narrow ? [['The Developer’s', 170, 54], ['Bookshelf', 170, 100]] : [[title, 380, 66]]
  c.pressed('press', lines, narrow ? 38 : 44, t.heading, grain(7, 0, 10, width, height - 20, narrow ? 900 : 1800, t.speckle, 0.55))
  const y = narrow ? 120 : 88
  c.raw(`<path d="M${width / 2 - 120} ${y}Q${width / 2 - 50} ${y + 7} ${width / 2 - 10} ${y}M${width / 2 + 10} ${y}Q${width / 2 + 60} ${y - 6} ${width / 2 + 120} ${y + 2}" fill="none" stroke="${t.gold}" stroke-width="1.8" stroke-linecap="round"/>`)
  c.raw(star(width / 2, y, 7, t.terracotta))
  if (narrow) c.raw(sprig(16, 132, 0.7, t.leaf) + sprig(324, 132, 0.7, t.leaf, true) + star(14, 30, 6, t.gold) + star(328, 82, 5, t.gold))
  else c.raw(sprig(8, 76, 0.9, t.leaf) + sprig(752, 76, 0.9, t.leaf, true) + star(58, 30, 7, t.gold) + star(706, 26, 5, t.gold) + star(690, 94, 4, t.terracotta))
  return c.toString()
}

/** `angle` poses the cord for raster frames; `animated` embeds the CSS swing instead. */
export function bookmarkArt(theme, { angle = 0, animated = false } = {}) {
  const t = themes[theme]
  const c = canvas(240, 340)
  const shape = 'M34 40Q34 34 40 34L190 33Q197 33 197 40L198 326L116 296L33 327Z'
  c.raw(`<path d="${shape}" fill="${t.bookmark}"/>`)
  c.raw(`<clipPath id="paper"><path d="${shape}"/></clipPath><g clip-path="url(#paper)">${grain(11, 33, 33, 165, 296, 1100, t.bookmarkInk, 0.13)}</g>`)
  c.raw(`<path d="M43 43L188 42L189 312L116 285L42 313Z" fill="none" stroke="${t.bookmarkGold}" stroke-width="1.2" stroke-dasharray="14 2 40 3"/>`)
  c.raw(`<circle cx="116" cy="57" r="6" fill="none" stroke="${t.bookmarkGold}" stroke-width="2"/>`)
  c.raw(star(70, 82, 5, t.bookmarkGold) + star(164, 96, 7, t.bookmarkGold) + star(150, 76, 3, t.bookmarkGold))
  c.text('display', '70%', 116, 148, 56, t.bookmarkInk, 'middle')
  c.raw(`<path d="M78 166Q100 171 116 166T156 167" fill="none" stroke="${t.bookmarkGold}" stroke-width="1.6" stroke-linecap="round"/>`)
  wrap('body', metric.text, 128, 18).forEach((line, i) => c.text('body', line, 116, 194 + i * 23, 18, t.bookmarkInk, 'middle'))
  c.raw(sprig(92, 270, 0.9, t.bookmarkGold))
  const tassel = `<path d="M214 132v30M209 132l-4 29M219 132l4 29M214 132v32" stroke="${t.cord}" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="214" cy="130" r="6" fill="${t.gold}"/>`
  const rotate = angle ? ` transform="rotate(${angle.toFixed(2)} 116 57)"` : ''
  c.raw(`<g class="cord"${rotate}><path d="M116 57C118 20 150 4 180 14C214 26 214 74 214 130" fill="none" stroke="${t.cord}" stroke-width="3" stroke-linecap="round"/>${tassel}</g>`)
  const style = animated
    ? '<style>.cord{transform-origin:116px 57px;animation:swing 1.5s ease-in-out 3}@keyframes swing{0%,100%{transform:rotate(0)}30%{transform:rotate(5deg)}70%{transform:rotate(-4deg)}}@media(prefers-reduced-motion:reduce){.cord{animation:none}}</style>'
    : ''
  return c.toString(style)
}

function volumeArt(v, theme, left = false) {
  const t = themes[theme]
  const c = canvas(300, 74)
  const at = (width) => (left ? 2 + width / 2 : 150)
  const label = at(measure('mono', v.volume, 13) + 40)
  const name = at(measure('display', v.name, 32))
  c.text('mono', v.volume, label, 18, 13, t.goldText, 'middle')
  const reach = measure('mono', v.volume, 13) / 2 + 15
  c.raw(star(label - reach, 13, 5, t.gold) + star(label + reach, 13, 5, t.gold))
  c.text('display', v.name, name, 56, 32, v.colour[theme], 'middle')
  c.raw(`<path d="M${name - 38} 68Q${name} 73 ${name + 38} 67" fill="none" stroke="${v.colour[theme]}" stroke-width="1.6" stroke-linecap="round"/>`)
  return c.toString()
}

function shelfArt(theme, width) {
  const t = themes[theme]
  const c = canvas(width, 34)
  c.raw(`<path d="M6 12Q${width / 3} 9 ${width / 2} 12T${width - 6} 11L${width - 8} 24Q${width / 2} 27 8 23Z" fill="${t.wood}"/>`)
  c.raw(`<path d="M14 17Q${width / 4} 15 ${width / 2.4} 18M${width / 2} 19Q${width * 0.7} 16 ${width - 40} 18M9 12Q${width / 2} 8 ${width - 8} 11" fill="none" stroke="${t.woodLine}" stroke-width="1.2" stroke-linecap="round"/>`)
  c.raw(sprig(width - 62, 21, 0.75, t.leaf) + star(24, 29, 4, t.gold))
  return c.toString()
}

/** Every vector asset of the proof, by path relative to the proof folder. */
export function build() {
  const files = {}
  for (const theme of ['light', 'dark']) {
    files[`assets/title-${theme}.svg`] = titleArt(theme, false)
    files[`assets/title-${theme}-narrow.svg`] = titleArt(theme, true)
    files[`assets/bookmark-${theme}.svg`] = bookmarkArt(theme)
    files[`assets/bookmark-${theme}-motion.svg`] = bookmarkArt(theme, { animated: true })
    for (const v of volumes) {
      files[`assets/volume-${v.id}-${theme}.svg`] = volumeArt(v, theme)
      files[`assets/volume-${v.id}-left-${theme}.svg`] = volumeArt(v, theme, true)
    }
    files[`assets/shelf-${theme}.svg`] = shelfArt(theme, 300)
    files[`assets/shelf-wide-${theme}.svg`] = shelfArt(theme, 760)
  }
  return { ...files, ...pages() }
}

// ---- demonstration pages ----

const themed = (name, attributes) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" ${attributes}></picture>`

const titleTag = `<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="assets/title-dark-narrow.svg"><source media="(max-width: 600px)" srcset="assets/title-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/title-dark.svg"><img src="assets/title-light.svg" alt="${title}"></picture>`

/** Lines short enough to hold a column open. GitHub tables grow to fit unwrapped text. */
export function lines(text, limit = 32) {
  const out = ['']
  for (const word of text.split(' ')) {
    if (out.at(-1) && `${out.at(-1)} ${word}`.length > limit) out.push(word)
    else out[out.length - 1] = out.at(-1) ? `${out.at(-1)} ${word}` : word
  }
  return out
}

const cover = (v, width) => `<picture><img src="../../assets/projects/${v.id}.webp" width="${width}" alt="Illustrated cover for ${v.name}"></picture>`
const heading = (v, align = '') => `<h3${align}>${themed(`volume-${v.id}`, `width="300" alt="${v.name}, ${v.volume.replace('VOL.', 'volume')}"`)}</h3>`
const stack = (v) => v.tech.map((name) => `<code>${name}</code>`).join(' ')
const links = (v) => v.links.map(([label, url]) => `<a href="${url}">${label}</a>`).join(' · ')
const capture = (v) => `<details>\n<summary>View project screenshot</summary>\n<br>\n<img src="../../assets/screenshots/${v.id}.webp" width="300" alt="${v.shot}">\n</details>`

const column = (v) => `<table align="left"><tr><td align="center">
${heading(v)}
${cover(v, 170)}
<p>${lines(v.text).join('<br>\n')}</p>
<p>${stack(v)}</p>
<p>${links(v)}</p>
${capture(v)}
${themed('shelf', 'width="300" alt=""')}
</td></tr></table>`

const bookmarkTag = () => themed('bookmark', `width="240" alt="${metric.value} ${metric.text}"`)

/** Still image for readers who ask for less motion, moving one for everyone else. */
const motion = (suffix) => `<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/bookmark-dark.svg"><source media="(prefers-reduced-motion: reduce)" srcset="assets/bookmark-light.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/bookmark-dark${suffix}"><img src="assets/bookmark-light${suffix}" width="240" alt="${metric.value} ${metric.text}"></picture>`

function pages() {
  const readme = `<!-- Generated by scripts/g77/generate.mjs. Do not edit by hand. -->
> G7.7.1 proof of viability. This is not the profile page.
> [Composition alternatives](alternatives.md) · [Motion tests](motion.md) · [Report](REPORT.md)

<a name="bookshelf"></a>
<h2 align="center">${titleTag}</h2>

Native heading, for comparison:

## ${title}

---

<p align="center">
${bookmarkTag()}
</p>

---

<h2 align="center">${titleTag}</h2>

${volumes.map(column).join('\n')}
<br clear="all">
`

  const cssCover = (v) => `<picture><source media="(max-width: 600px)" srcset="../../assets/projects/${v.id}.webp 1.6x"><source media="(min-width: 601px)" srcset="../../assets/projects/${v.id}.webp 3.2x"><img src="../../assets/projects/${v.id}.webp" align="left" hspace="12" alt="Illustrated cover for ${v.name}"></picture>`
  const alternatives = `<!-- Generated by scripts/g77/generate.mjs. Do not edit by hand. -->
# Composition alternatives

Option A, floated one-cell tables, is the one in [the proof](README.md).

## B. Inline images, no container

<p align="center">
${volumes.map((v) => cover(v, 200)).join('\n')}
</p>

${volumes.map((v) => `**${v.name}.** ${v.text} ${v.tech.join(' · ')}. ${v.links.map(([label, url]) => `[${label}](${url})`).join(' · ')}`).join('\n\n')}

## C. Borderless editorial, one volume per row

${volumes.map((v) => `${cssCover(v)}

${heading(v).replace(`volume-${v.id}-dark`, `volume-${v.id}-left-dark`).replace(`volume-${v.id}-light`, `volume-${v.id}-left-light`)}

${v.text}

${stack(v)}

${links(v)}

${capture(v)}

<br clear="all">

${themed('shelf-wide', 'width="100%" alt=""')}
`).join('\n')}

## D. One table with two columns

<table><tr>
${volumes.map((v) => `<td align="center" width="50%" valign="top">
${heading(v)}
${cover(v, 170)}
<p>${v.text}</p>
<p>${stack(v)}</p>
<p>${links(v)}</p>
</td>`).join('\n')}
</tr></table>

## Heading level

<h3 align="center">${titleTag}</h3>
`

  const formats = [['SVG with CSS', '-motion.svg'], ['GIF', '-motion.gif'], ['Animated WebP', '-motion.webp'], ['APNG', '-motion.png']]
  const motionPage = `<!-- Generated by scripts/g77/generate.mjs. Do not edit by hand. -->
# Motion tests

Only the cord moves. Every variant stops by itself in under five seconds. Reload the page to see it again.

## Still reference

<p align="center">${bookmarkTag()}</p>

${formats.map(([name, suffix]) => `## ${name}

<p align="center">${motion(suffix)}</p>`).join('\n\n')}
`
  return { 'README.md': readme, 'alternatives.md': alternatives, 'motion.md': motionPage }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  mkdirSync(`${root}/assets`, { recursive: true })
  for (const [path, content] of Object.entries(build())) writeFileSync(`${root}/${path}`, content)
  console.log('generated', Object.keys(build()).length, 'files')
}
