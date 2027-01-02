// Motion for the editorial details (G7.7.3-B): marker cords and one small magic per book cover.
// Primary output is SVG: the static art (vector marker, or the committed cover WebP embedded
// byte for byte) plus a finite CSS overlay that shows nothing at rest or with reduced motion.
// The same definitions also render a WebP candidate and, through recordings, the review GIFs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { metrics, projects } from '../data.mjs'
import { marker } from './generate.mjs'
import { CANVASES } from './books.mjs'
import { OUT, animate, read } from './motion.mjs'

export const DIR = `${OUT}/editorial`
export const CANDIDATES = 'docs/previews/motion/webp-candidate'
const STEP = 0.1

const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v))
const swell = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)) ** 2)
/** A swing that dies down and rests: the needle settling, the cord coming to a stop. */
const settle = (t, start, end, period, degrees) => (t <= start || t >= end ? 0 : degrees * Math.sin((2 * Math.PI * (t - start)) / period) * (1 - (t - start) / (end - start)) ** 1.5)
const round = (n) => Math.round(n * 100) / 100

// ---------------------------------------------------------------- parts that move
// A part is { body, at(t) → { opacity?, rotate?: [deg, cx, cy], move?: [x, y], dash? }, defs? }.

/** The needle of the Mês Certo compass: its own pixels, lifted over a dial with the needle painted out. */
const NEEDLE = 'M436.4 358L417 386L411 395L402 399L375 412L388 394L394.5 382L404 376.5L420 368Z'
async function compass(cover) {
  const box = { left: 370, top: 354, width: 72, height: 62 }
  const { data } = await sharp(cover).ensureAlpha().extract(box).raw().toBuffer({ resolveWithObject: true })
  const silhouette = async (grow) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><path transform="translate(${-box.left} ${-box.top})" d="${NEEDLE}" fill="#fff"${grow ? ` stroke="#fff" stroke-width="${grow}" stroke-linejoin="round"` : ''}/></svg>`)).ensureAlpha().raw().toBuffer()
  // the grown outline covers the needle's soft edge; the tight one is the needle itself
  const [mask, core] = [await silhouette(1.6), await silhouette(0)]
  const inside = []
  for (let y = 1; y < box.height - 1; y++) for (let x = 1; x < box.width - 1; x++) if (mask[(y * box.width + x) * 4 + 3] > 16) inside.push([x, y])
  // The dial under the needle: what the dial shows at the same radius just beside it, from both
  // sides, so that its rings and shading carry on. (404.5, 389.5) and 44 × 39 are the dial's ellipse.
  const masked = (x, y) => mask[(Math.round(y) * box.width + Math.round(x)) * 4 + 3] > 16
  const colour = new Map(
    inside.map(([x, y]) => {
      const u = (x + box.left - 404.5) / 44
      const v = (y + box.top - 389.5) / 39
      const radius = Math.hypot(u, v)
      const angle = Math.atan2(v, u)
      const sides = [1, -1].flatMap((side) => {
        for (let turn = 0.04; turn < 1.6; turn += 0.04) {
          const px = 404.5 - box.left + 44 * radius * Math.cos(angle + side * turn)
          const py = 389.5 - box.top + 39 * radius * Math.sin(angle + side * turn)
          // two steps past the edge, to leave the needle's soft outline behind
          if (!masked(px, py)) {
            const fx = 404.5 - box.left + 44 * radius * Math.cos(angle + side * (turn + 0.08))
            const fy = 389.5 - box.top + 39 * radius * Math.sin(angle + side * (turn + 0.08))
            const i = (Math.round(fy) * box.width + Math.round(fx)) * 4
            return [{ weight: 1 / turn, rgb: data.subarray(i, i + 3) }]
          }
        }
        return []
      })
      const total = sides.reduce((sum, side) => sum + side.weight, 0)
      return [y * box.width + x, [0, 1, 2].map((c) => sides.reduce((sum, side) => sum + side.rgb[c] * side.weight, 0) / (total || 1))]
    }),
  )
  // the needle leaves the dial behind: cream and its shade are not part of it (its silver is bluer)
  const bare = (i) => data[i * 4] > 200 && data[i * 4 + 1] > 120 && data[i * 4] - data[i * 4 + 2] > 55 && data[i * 4 + 1] > data[i * 4] * 0.62
  const dial = Buffer.alloc(data.length)
  const needle = Buffer.alloc(data.length)
  for (const [x, y] of inside) {
    const i = y * box.width + x
    dial.set([...colour.get(i).map(Math.round), mask[i * 4 + 3]], i * 4)
    needle.set([data[i * 4], data[i * 4 + 1], data[i * 4 + 2], bare(i) && core[i * 4 + 3] < 200 ? 0 : mask[i * 4 + 3]], i * 4)
  }
  const png = async (pixels) => `data:image/png;base64,${(await sharp(pixels, { raw: { width: box.width, height: box.height, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer()).toString('base64')}`
  const image = (href) => `<image x="${box.left}" y="${box.top}" width="${box.width}" height="${box.height}" href="${href}"/>`
  const moving = (t) => settle(t, 0.4, 4.6, 1.3, 12)
  const shown = (t) => (t > 0.4 && t < 4.6 ? 1 : 0)
  return [
    { body: image(await png(dial)), at: (t) => ({ opacity: shown(t) }) },
    { body: image(await png(needle)), at: (t) => ({ opacity: shown(t), rotate: [moving(t), 403.5, 386.5] }) },
  ]
}

/** A soft reflection that travels along the upper rim of the Howler wax seal. */
function seal() {
  const defs = `<radialGradient id="shine"><stop offset="0" stop-color="#ffe6cf" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffb998" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9a78" stop-opacity="0"/></radialGradient><clipPath id="wax"><path d="M262 303a37 37 0 1 0 74 0a37 37 0 1 0 -74 0ZM277 303a22 22 0 1 1 44 0a22 22 0 1 1 -44 0Z" clip-rule="evenodd"/></clipPath>`
  const along = (from, to) => (t) => {
    const p = clamp((t - from) / (to - from))
    const angle = ((195 + 140 * p) * Math.PI) / 180
    return { opacity: round(0.85 * swell(t, from, to) ** 0.5), move: [round(299 + 30 * Math.cos(angle)), round(303 + 29 * Math.sin(angle))] }
  }
  return [[0.6, 2.4], [3, 4.8]].map(([from, to], i) => ({ defs: i ? '' : defs, clip: 'wax', body: '<circle r="11" fill="url(#shine)"/>', at: along(from, to) }))
}

/** Little lights waking on the empty parchment of the Erilea map, between the drawings. */
function atlas() {
  const defs = '<radialGradient id="glow"><stop offset="0" stop-color="#fffdf0"/><stop offset="0.28" stop-color="#ffd866" stop-opacity="0.95"/><stop offset="0.6" stop-color="#f08a1d" stop-opacity="0.45"/><stop offset="1" stop-color="#f08a1d" stop-opacity="0"/></radialGradient>'
  const points = [[176, 281, 0.3], [233, 256, 1.3], [287, 283, 2.3], [318, 362, 0.8], [232, 343, 1.8], [282, 332, 3], [171, 370, 2.7], [377, 262, 1.6]]
  return points.map(([x, y, start], i) => ({
    defs: i ? '' : defs,
    body: `<circle cx="${x}" cy="${y}" r="7.5" fill="url(#glow)"/>`,
    at: (t) => ({ opacity: round(swell(t, start, start + 1.8)) }),
  }))
}

/** A pulse running down each link of the Divino agent network, twice. */
function network() {
  const links = ['M278 298V303L221.5 309V316', 'M278 298V315', 'M278 298V302.5L336 298.5V307']
  return links.flatMap((d) =>
    [['#ffd36b', 6, 0.45], ['#fffbe2', 2.6, 1]].map(([colour, width, strength]) => ({
      body: `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="26 200"/>`,
      at: (t) => {
        const from = t < 2.6 ? 0.5 : 2.8
        const p = clamp((t - from) / 1.7)
        return { opacity: p > 0 && p < 1 ? strength : 0, dash: round(26 - 126 * p) }
      },
    })),
  )
}

export const coverScenes = {
  'mes-certo': { parts: compass, seconds: 4.6 },
  howler: { parts: seal, seconds: 4.8 },
  erilea: { parts: atlas, seconds: 4.8 },
  divino: { parts: network, seconds: 4.6 },
}
export const variants = Object.keys(CANVASES)
export const still = (id, variant) => `assets/editorial/books/${id}-${variant}.webp`

// ---------------------------------------------------------------- the two renderings

/** Markup of the parts at one moment, with plain attributes (for rasterising). */
function moment(parts, t, offset = 0) {
  const defs = parts.map((p) => p.defs ?? '').join('')
  const body = parts
    .map((p) => {
      const { opacity = 1, rotate, move, dash } = p.at(t)
      if (!opacity) return ''
      const transform = rotate ? ` transform="rotate(${round(rotate[0])} ${rotate[1]} ${rotate[2]})"` : move ? ` transform="translate(${move[0]} ${move[1]})"` : ''
      const inner = dash === undefined ? p.body : p.body.replace('/>', ` stroke-dashoffset="${dash}"/>`)
      const part = `<g opacity="${opacity}"><g${transform}>${inner}</g></g>`
      return p.clip ? `<g clip-path="url(#${p.clip})">${part}</g>` : part
    })
    .join('')
  return `<defs>${defs}</defs><g transform="translate(${offset} 0)">${body}</g>`
}

/** How far a value may stray from the straight line between two keyframes before it earns its own. */
const TOLERANCE = { opacity: 0.03, rotate: 0.3, move: 0.6, dash: 1.5 }

/** Keyframes for one part: the samples that linear interpolation cannot reproduce (Douglas-Peucker). */
function keyframes(samples, seconds) {
  const tracks = samples.map(({ opacity, rotate, move, dash }) => [
    ...(opacity === undefined ? [] : [['opacity', opacity]]),
    ...(rotate ? [['rotate', rotate[0]]] : []),
    ...(move ? [['move', move[0]], ['move', move[1]]] : []),
    ...(dash === undefined ? [] : [['dash', dash]]),
  ])
  const keep = new Set([0, samples.length - 1])
  const split = (from, to) => {
    let worst = 1
    let at
    for (let i = from + 1; i < to; i++) {
      const p = (i - from) / (to - from)
      tracks[i].forEach(([kind, value], k) => {
        const off = Math.abs(value - (tracks[from][k][1] * (1 - p) + tracks[to][k][1] * p)) / TOLERANCE[kind]
        if (off > worst) [worst, at] = [off, i]
      })
    }
    if (at === undefined) return
    keep.add(at)
    split(from, at)
    split(at, to)
  }
  split(0, samples.length - 1)
  return [...keep]
    .sort((a, b) => a - b)
    .map((i) => {
      const { opacity, rotate, move, dash } = samples[i]
      const rules = [
        opacity === undefined ? '' : `opacity:${round(opacity)}`,
        rotate ? `transform:rotate(${round(rotate[0])}deg)` : '',
        move ? `transform:translate(${move[0]}px,${move[1]}px)` : '',
        dash === undefined ? '' : `stroke-dashoffset:${dash}`,
      ].filter(Boolean)
      return `${round((i / (samples.length - 1)) * 100)}%{${rules.join(';')}}`
    })
    .join('')
}

/** The parts as CSS keyframes. At rest, and with reduced motion, every part is invisible. */
function css(parts, seconds) {
  const steps = Math.round(seconds / STEP)
  const styles = []
  const body = parts
    .map((p, n) => {
      const keys = keyframes(Array.from({ length: steps + 1 }, (_, i) => p.at(i === steps ? seconds : i * STEP)), seconds)
      styles.push(`@keyframes k${n}{${keys}}.a${n}{opacity:0;animation:k${n} ${seconds}s linear 1}`)
      const { rotate } = p.at(0)
      const shape = rotate ? `<g transform="translate(${rotate[1]} ${rotate[2]})"><g class="a${n}"><g transform="translate(${-rotate[1]} ${-rotate[2]})">${p.body}</g></g></g>` : `<g class="a${n}">${p.body}</g>`
      return p.clip ? `<g clip-path="url(#${p.clip})">${shape}</g>` : shape
    })
    .join('')
  const defs = parts.map((p) => p.defs ?? '').join('')
  return { style: `<style>${styles.join('')}@media (prefers-reduced-motion:reduce){[class^=a]{animation:none}}</style>`, defs, body }
}

export async function coverSvg(id, variant) {
  const bytes = readFileSync(still(id, variant))
  const { width, height } = await sharp(bytes).metadata()
  const offset = (CANVASES[variant] - CANVASES.wide) / 2
  const { style, defs, body } = css(await coverScenes[id].parts(still(id, 'wide')), coverScenes[id].seconds)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${style}<defs>${defs}</defs><image width="${width}" height="${height}" href="data:image/webp;base64,${bytes.toString('base64')}"/><g transform="translate(${offset} 0)">${body}</g></svg>\n`
}

// ---- marker cords ----

export const markerStems = metrics.flatMap(({ id }) => ['light', 'dark'].flatMap((theme) => [`${id}-${theme}`, `${id}-${theme}-compact`]))
const markerArgs = (stem) => {
  const [id, theme, compact] = stem.split('-')
  return [id, metrics.find((m) => m.id === id).value, theme, Boolean(compact)]
}
const CORD = { seconds: 4.6, pivot: [148, 12] }
/** Each marker starts a moment after the one before it. */
const cordAngle = (stem) => (t) => settle(t, 0.5 + 0.25 * metrics.findIndex((m) => stem.startsWith(m.id)), 4.6, 1.5, 6)

export function markerSvg(stem) {
  const [cx, cy] = CORD.pivot
  const angle = cordAngle(stem)
  const drawn = marker(...markerArgs(stem), (hanging) => `<g transform="translate(${cx} ${cy})"><g class="cord"><g transform="translate(${-cx} ${-cy})">${hanging}</g></g></g>`)
  const steps = Math.round(CORD.seconds / STEP)
  const keys = keyframes(Array.from({ length: steps + 1 }, (_, i) => ({ rotate: [angle(i * STEP)] })), CORD.seconds)
  const style = `<style>@keyframes swing{${keys}}.cord{animation:swing ${CORD.seconds}s linear 1}@media (prefers-reduced-motion:reduce){.cord{animation:none}}</style>`
  return drawn.replace(/(<svg\b[^>]*>)/, `$1${style}`)
}

/** The same marker at one moment, for rasterising. */
export function markerMoment(stem, t) {
  const [cx, cy] = CORD.pivot
  return marker(...markerArgs(stem), (hanging) => `<g transform="rotate(${round(cordAngle(stem)(t))} ${cx} ${cy})">${hanging}</g>`)
}
export const markerSeconds = CORD.seconds

/** The cover with its parts at one moment, as raw RGBA. */
export async function coverRenderer(id, variant) {
  const base = await read(still(id, variant))
  const parts = await coverScenes[id].parts(still(id, 'wide'))
  const offset = (CANVASES[variant] - CANVASES.wide) / 2
  return {
    base,
    parts,
    offset,
    async at(t) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${base.width}" height="${base.height}">${moment(parts, t, offset)}</svg>`
      const { data } = await sharp(base.data, { raw: { width: base.width, height: base.height, channels: 4 } }).composite([{ input: Buffer.from(svg) }]).raw().toBuffer({ resolveWithObject: true })
      return data
    },
  }
}

/** Where each cover changes, on the wide canvas: the regions of the WebP candidate. */
const regions = {
  'mes-certo': [[370, 354, 72, 62]],
  howler: [[260, 260, 80, 66]],
  erilea: [[176, 281], [233, 256], [287, 283], [318, 362], [232, 343], [282, 332], [171, 370], [377, 262]].map(([x, y]) => [x - 8, y - 8, 16, 16]),
  divino: [[214, 292, 130, 30]],
}
async function webpCandidate(id) {
  const scene = await coverRenderer(id, 'wide')
  return animate({
    base: scene.base,
    first: readFileSync(still(id, 'wide')),
    // two more ticks, so the last frame is drawn after every part has gone
    seconds: coverScenes[id].seconds + 0.2,
    quality: 82,
    alpha: true,
    regions: regions[id].map(([x, y, w, h]) => ({ x, y, w, h })),
    async draw(frame, t) {
      frame.data = await scene.at(t)
    },
  })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  mkdirSync(DIR, { recursive: true })
  mkdirSync(CANDIDATES, { recursive: true })
  for (const stem of markerStems) writeFileSync(`${DIR}/marker-${stem}.svg`, markerSvg(stem))
  for (const { id } of projects) {
    for (const variant of variants) writeFileSync(`${DIR}/${id}-${variant}.svg`, await coverSvg(id, variant))
    writeFileSync(`${CANDIDATES}/${id}-wide.webp`, await webpCandidate(id))
  }
}
