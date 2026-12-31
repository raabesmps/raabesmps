// Motion for the cats (G7.7.3-A): finite animated WebP made from the homologated art itself.
// Movement is a smooth local displacement of the existing pixels; nothing is cut out or redrawn.
// The first frame keeps the static file's bitstream, later frames are patches of what changed,
// the file plays once and ends on the original pose.
// Committed because WebP encoders differ between platforms; run again when a drawing changes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

export const OUT = 'assets/editorial/motion'
export const TICK = 100
/** Frames at or under 10ms are slowed down by browsers; 20ms keeps two patches visually simultaneous. */
const SUBFRAME = 20

// ---------------------------------------------------------------- movement

const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v))
const smooth = (v) => v * v * (3 - 2 * v)
/** 0 → 1 → 0 between a and b seconds, at rest outside. */
const swell = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)) ** 2)
/** A side-to-side movement that starts and ends at rest. */
const sway = (t, a, b, turns) => (t <= a || t >= b ? 0 : Math.sin((2 * Math.PI * turns * (t - a)) / (b - a)) * Math.sin((Math.PI * (t - a)) / (b - a)))
/** Amplitudes move in quarter pixels, so a still moment costs no bytes. */
const quarter = (v) => Math.round(v * 4) / 4

function sample(src, width, height, x, y, out, at) {
  const x0 = clamp(Math.floor(x), 0, width - 1)
  const y0 = clamp(Math.floor(y), 0, height - 1)
  const x1 = Math.min(width - 1, x0 + 1)
  const y1 = Math.min(height - 1, y0 + 1)
  const fx = clamp(x - x0)
  const fy = clamp(y - y0)
  const taps = [[x0, y0, (1 - fx) * (1 - fy)], [x1, y0, fx * (1 - fy)], [x0, y1, (1 - fx) * fy], [x1, y1, fx * fy]]
  let r = 0, g = 0, b = 0, a = 0
  for (const [px, py, w] of taps) {
    const i = (py * width + px) * 4
    const alpha = src[i + 3] * w
    r += src[i] * alpha
    g += src[i + 1] * alpha
    b += src[i + 2] * alpha
    a += alpha
  }
  out[at] = a ? Math.round(r / a) : 0
  out[at + 1] = a ? Math.round(g / a) : 0
  out[at + 2] = a ? Math.round(b / a) : 0
  out[at + 3] = Math.round(a)
}

/** Moves the pixels under a soft ellipse by (dx, dy) at its heart and not at all at its rim. */
function push(frame, { cx, cy, rx, ry }, dx, dy) {
  if (!dx && !dy) return
  const { data, width, height } = frame
  const src = Buffer.from(data)
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(height, Math.ceil(cy + ry)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(width, Math.ceil(cx + rx)); x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
      if (d >= 1) continue
      const w = smooth(1 - d)
      sample(src, width, height, x - dx * w, y - dy * w, data, (y * width + x) * 4)
    }
  }
}

/** Brightens or dims a soft disc of light. */
function light(frame, { cx, cy, r }, gain) {
  if (!gain) return
  const { data, width, height } = frame
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(height, Math.ceil(cy + r)); y++) {
    for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(width, Math.ceil(cx + r)); x++) {
      const d = ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2
      if (d >= 1) continue
      const k = 1 + gain * smooth(1 - d)
      const i = (y * width + x) * 4
      for (let c = 0; c < 3; c++) data[i + c] = clamp(Math.round(data[i + c] * k), 0, 255)
    }
  }
}

function fill(frame, { x, y, w, h }, [r, g, b]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) frame.data.set([r, g, b, 255], (j * frame.width + i) * 4)
}

/** The fur under an eye: colour diffused inwards from the pale pixels around it, never from dark lines. */
function fur(frame, { cx, cy, rx, ry }) {
  const { data, width } = frame
  const inside = []
  const colour = new Map()
  const at = (x, y) => y * width + x
  const known = (x, y) => {
    const i = at(x, y) * 4
    return data[i + 3] === 255 && data[i] > 215 && data[i + 1] > 110 && data[i] - data[i + 2] > 75
  }
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) inside.push([x, y])
  }
  for (const [x, y] of inside) colour.set(at(x, y), [240, 180, 110])
  for (let pass = 0; pass < 500; pass++) {
    for (const [x, y] of inside) {
      const sum = [0, 0, 0]
      let n = 0
      for (const [u, v] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const near = colour.get(at(u, v)) ?? (known(u, v) ? data.subarray(at(u, v) * 4, at(u, v) * 4 + 3) : null)
        if (!near) continue
        for (let c = 0; c < 3; c++) sum[c] += near[c]
        n++
      }
      if (n) colour.set(at(x, y), sum.map((v) => v / n))
    }
  }
  return inside.map(([x, y]) => [x, y, colour.get(at(x, y)).map(Math.round)])
}

/** A blink: the lid, in the colour of the fur around the eye, comes down and leaves a closed line. */
async function blink(frame, eyes, closed) {
  if (!closed) return
  const { width, height } = frame
  const skins = eyes.map((eye) => fur(frame, eye))
  let lids = ''
  eyes.forEach(({ cx, cy, rx, ry }, n) => {
    const lid = cy - ry + 2 * ry * closed
    for (const [x, y, rgb] of skins[n]) if (y <= lid) frame.data.set(rgb, (y * width + x) * 4)
    const line = cy - ry + 2 * ry * closed * 0.68
    lids += `<path d="M${cx - rx + 2} ${line}Q${cx} ${line + 7 * closed} ${cx + rx - 2} ${line}" fill="none" stroke="#3b1c14" stroke-width="2.6" stroke-linecap="round"/>`
  })
  await overlay(frame, lids, width, height)
}

async function overlay(frame, markup, width, height) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${markup}</svg>`
  const { data } = await sharp(frame.data, { raw: { width, height, channels: 4 } })
    .composite([{ input: Buffer.from(svg) }])
    .raw()
    .toBuffer({ resolveWithObject: true })
  frame.data = data
}

// ---------------------------------------------------------------- WebP container

const u24 = (n) => Buffer.from([n & 255, (n >> 8) & 255, (n >> 16) & 255])
const u32 = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32LE(n)
  return b
}
const chunk = (name, body) => Buffer.concat([Buffer.from(name), u32(body.length), body, Buffer.alloc(body.length % 2)])

export function chunks(file) {
  const found = []
  for (let at = 12; at + 8 <= file.length; ) {
    const size = file.readUInt32LE(at + 4)
    found.push({ name: file.toString('latin1', at, at + 4), body: file.subarray(at + 8, at + 8 + size) })
    at += 8 + size + (size % 2)
  }
  return found
}
const bitstream = (file) => Buffer.concat(chunks(file).filter((c) => ['ALPH', 'VP8 ', 'VP8L'].includes(c.name)).map((c) => chunk(c.name, c.body)))
const anmf = (x, y, w, h, duration, stream) => chunk('ANMF', Buffer.concat([u24(x / 2), u24(y / 2), u24(w - 1), u24(h - 1), u24(duration), Buffer.from([2]), stream]))

function container(width, height, alpha, frames) {
  const vp8x = chunk('VP8X', Buffer.concat([Buffer.from([alpha ? 0x12 : 0x02, 0, 0, 0]), u24(width - 1), u24(height - 1)]))
  const anim = chunk('ANIM', Buffer.from([0, 0, 0, 0, 1, 0]))
  const body = Buffer.concat([Buffer.from('WEBP'), vp8x, anim, ...frames])
  return Buffer.concat([Buffer.from('RIFF'), u32(body.length), body])
}

/** The changed pixels inside a region, as an even-aligned box. */
function changed(before, after, region, width, height) {
  let left = Infinity, top = Infinity, right = -1, bottom = -1
  for (let y = Math.max(0, region.y); y < Math.min(height, region.y + region.h); y++) {
    for (let x = Math.max(0, region.x); x < Math.min(width, region.x + region.w); x++) {
      const i = (y * width + x) * 4
      if (before[i] === after[i] && before[i + 1] === after[i + 1] && before[i + 2] === after[i + 2] && before[i + 3] === after[i + 3]) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  }
  if (right < 0) return null
  left -= left % 2
  top -= top % 2
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

export async function animate({ base, first, seconds, quality, alpha, regions, draw }) {
  const { width, height } = base
  const state = Buffer.from(base.data)
  const frames = [{ box: { left: 0, top: 0, width, height }, stream: bitstream(first), duration: TICK }]
  for (let tick = 1; tick * TICK < seconds * 1000; tick++) {
    const frame = { width, height, data: Buffer.from(base.data) }
    await draw(frame, (tick * TICK) / 1000)
    const patches = []
    for (const region of regions) {
      const box = changed(state, frame.data, region, width, height)
      if (!box) continue
      let image = sharp(frame.data, { raw: { width, height, channels: 4 } }).extract(box)
      if (!alpha) image = image.removeAlpha()
      patches.push({ box, stream: bitstream(await image.webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer()) })
      for (let y = box.top; y < box.top + box.height; y++) {
        const start = (y * width + box.left) * 4
        frame.data.copy(state, start, start, start + box.width * 4)
      }
    }
    // A still tick lengthens the frame on screen.
    if (!patches.length) {
      frames.at(-1).duration += TICK
      continue
    }
    patches.forEach((patch, i) => frames.push({ ...patch, duration: i < patches.length - 1 ? SUBFRAME : TICK - SUBFRAME * (patches.length - 1) }))
  }
  return container(width, height, alpha, frames.map(({ box, stream, duration }) => anmf(box.left, box.top, box.width, box.height, duration, stream)))
}

// ---------------------------------------------------------------- the five scenes

export async function read(input) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}
const still = async (path) => ({ base: await read(path), first: readFileSync(path) })
const box = (x, y, w, h) => ({ x, y, w, h })
const around = ({ cx, cy, rx, ry, r = 0 }) => box(Math.floor(cx - (rx ?? r)), Math.floor(cy - (ry ?? r)), Math.ceil(2 * (rx ?? r)) + 1, Math.ceil(2 * (ry ?? r)) + 1)

/** Rises, stays, lets go: how a stretch is held. The held part costs no bytes. */
const held = (t, start, peak, release, end) => (t <= start || t >= end ? 0 : t < peak ? smooth((t - start) / (peak - start)) : t <= release ? 1 : smooth((end - t) / (end - release)))

/** M01: the cat stretches and settles, the leaves stir, the sunlight swells and the cursor blinks. */
async function heroLight() {
  const back = { cx: 1525, cy: 188, rx: 112, ry: 112 }
  const tail = { cx: 1612, cy: 112, rx: 46, ry: 50 }
  const head = { cx: 1398, cy: 238, rx: 88, ry: 76 }
  const leaves = { cx: 0, cy: 135, rx: 86, ry: 125 }
  const sun = { cx: 1402, cy: 165, r: 92 }
  const cursor = box(1150, 224, 4, 14)
  return {
    ...(await still('assets/banners/hero-light.webp')),
    seconds: 4.8,
    quality: 70,
    alpha: false,
    regions: [around(tail), box(1304, 72, 336, 248), around(leaves), cursor],
    draw(frame, t) {
      const stretch = held(t, 0.3, 1.1, 2.1, 3)
      push(frame, back, 0, quarter(-6 * stretch))
      push(frame, tail, quarter(5 * sway(t, 1, 2.4, 1)), quarter(-3 * stretch))
      push(frame, head, 0, quarter(3 * stretch))
      push(frame, leaves, quarter(4 * sway(t, 0.4, 2.8, 1)), 0)
      light(frame, sun, Math.round(swell(t, 3.1, 4.7) * 6) / 100)
      if ([[0.5, 0.9], [1.4, 1.8], [2.3, 2.7], [3.2, 3.6]].some(([a, b]) => t >= a && t < b)) fill(frame, cursor, [236, 214, 236])
    },
  }
}

/** M02: the cat breathes twice, the lamp light and the window glow drift, the cursor blinks. */
async function heroDark() {
  const body = { cx: 1288, cy: 250, rx: 100, ry: 70 }
  const lamp = { cx: 1436, cy: 96, r: 86 }
  const pane = { cx: 1556, cy: 150, r: 52 }
  const cursor = box(1150, 230, 4, 14)
  return {
    ...(await still('assets/banners/hero-dark.webp')),
    seconds: 4.8,
    quality: 74,
    alpha: false,
    regions: [around(body), around(lamp), around(pane), cursor],
    draw(frame, t) {
      push(frame, body, 0, quarter(-5 * (swell(t, 0.2, 2.4) + swell(t, 2.5, 4.7))))
      light(frame, lamp, Math.round((swell(t, 0.6, 2.2) - 0.7 * swell(t, 2.6, 4.2)) * 7) / 100)
      light(frame, pane, Math.round(swell(t, 1.4, 3.8) * 9) / 100)
      if ([[0.5, 1], [1.5, 2], [2.5, 3], [3.5, 4]].some(([a, b]) => t >= a && t < b)) fill(frame, cursor, [214, 190, 232])
    },
  }
}

/** M03: the curious cat blinks twice and twitches an ear. Composed like the SVG vignette, at twice its size. */
async function curious(theme) {
  const scale = 2
  const svg = readFileSync(`assets/editorial/opening/curious-${theme}.svg`, 'utf8')
  const shelf = await sharp(Buffer.from(svg.replace(/<image\b[^>]*\/>/, '')), { density: 72 * scale }).png().toBuffer()
  const { width, height } = await sharp(shelf).metadata()
  const lift = Number(/translate\(0 -(\d+)\)/.exec(svg)?.[1] ?? 0)
  const art = await read('assets/editorial/art/curious.webp')
  const eyes = [{ cx: 162.5, cy: 97, rx: 15, ry: 13.5 }, { cx: 207, cy: 95.5, rx: 14, ry: 13.5 }]
  const ear = { cx: 219, cy: 50, rx: 17, ry: 22 }
  const size = { width: 240 * scale, height: 167 * scale }
  const offset = { left: 50 * scale, top: -lift * scale }

  async function compose(t) {
    const cat = { ...art, data: Buffer.from(art.data) }
    const twitch = swell(t, 1.5, 1.9) + swell(t, 2, 2.4) + swell(t, 3.9, 4.4)
    push(cat, ear, quarter(3.5 * twitch), quarter(1.5 * twitch))
    await blink(cat, eyes, Math.max(...[0.7, 2.8, 3.2].map((at) => clamp(1.5 * swell(t, at - 0.18, at + 0.18)))))
    const resized = await sharp(cat.data, { raw: { width: art.width, height: art.height, channels: 4 } }).resize(size.width, size.height).png().toBuffer()
    const visible = await sharp(resized).extract({ left: 0, top: Math.max(0, -offset.top), width: size.width, height: Math.min(size.height + Math.min(0, offset.top), height) }).png().toBuffer()
    return read(
      await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .composite([{ input: visible, left: offset.left, top: Math.max(0, offset.top) }, { input: shelf }])
        .png()
        .toBuffer(),
    )
  }
  const base = await compose(0)
  const onCanvas = ({ cx, cy, rx, ry }) => box(Math.floor(offset.left + (cx - rx) * (4 / 3)) - 2, Math.floor(offset.top + (cy - ry) * (4 / 3)) - 2, Math.ceil(2 * rx * (4 / 3)) + 4, Math.ceil(2 * ry * (4 / 3)) + 6)
  const first = await sharp(base.data, { raw: { width, height, channels: 4 } }).webp({ quality: 86, alphaQuality: 92, effort: 6 }).toBuffer()
  return {
    base,
    first,
    seconds: 4.6,
    quality: 86,
    alpha: true,
    regions: [onCanvas(ear), onCanvas({ cx: 184.5, cy: 97, rx: 38, ry: 17 })],
    async draw(frame, t) {
      frame.data = (await compose(t)).data
    },
  }
}

/** M06: the librarian cat breathes, flicks an ear and dreams a small "z". The books stay still. */
export const librarians = { small: 720, medium: 1080, wide: 380 }
async function librarian(size) {
  const file = await still(`assets/editorial/library/librarian-${size}.webp`)
  const left = Math.round((librarians[size] - 360) / 2)
  const body = { cx: left + 246, cy: 62, rx: 66, ry: 40 }
  const ear = { cx: left + 186, cy: 14, rx: 17, ry: 19 }
  const zs = box(left + 198, 0, 44, 30)
  return {
    ...file,
    seconds: 4.8,
    quality: 84,
    alpha: true,
    regions: [around(body), around(ear), zs],
    async draw(frame, t) {
      push(frame, body, 0, quarter(-3 * (swell(t, 0.2, 2.4) + swell(t, 2.5, 4.7))))
      push(frame, ear, quarter(3 * (swell(t, 2.1, 2.5) + swell(t, 2.6, 3))), 0)
      let marks = ''
      for (const [start, x, y, s] of [[0.8, 200, 20, 7], [1.5, 213, 14, 9], [2.2, 228, 9, 11]]) {
        const life = clamp((t - start) / 2)
        const opacity = Math.round(swell(t, start, start + 2) ** 0.5 * 10) / 10
        if (opacity) marks += `<path d="M${left + x} ${y - 5 * life}h${s}l${-s} ${s}h${s}" fill="none" stroke="#c29a55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`
      }
      if (marks) await overlay(frame, marks, frame.width, frame.height)
    },
  }
}

/** M07: the sitting cat swings its tail twice. Its eyes are already closed in the art, so it does not blink. */
async function colophonCat() {
  const tail = { cx: 66, cy: 118, rx: 50, ry: 74 }
  return {
    ...(await still('assets/editorial/closing/cat.webp')),
    seconds: 4,
    quality: 86,
    alpha: true,
    regions: [around(tail)],
    draw(frame, t) {
      const swing = sway(t, 0.3, 3.7, 2)
      push(frame, tail, quarter(7 * swing), quarter(2 * Math.abs(swing)))
    },
  }
}

/** Every animation, its static alternative and the part worth watching in a recording. */
export const scenes = {
  'hero-light': { make: heroLight, static: 'assets/banners/hero-light.webp', focus: { left: 1240, top: 20, width: 440, height: 320 } },
  'hero-dark': { make: heroDark, static: 'assets/banners/hero-dark.webp', focus: { left: 1140, top: 20, width: 420, height: 320 } },
  'curious-light': { make: () => curious('light'), static: 'assets/editorial/opening/curious-light.svg' },
  'curious-dark': { make: () => curious('dark'), static: 'assets/editorial/opening/curious-dark.svg' },
  'librarian-small': { make: () => librarian('small'), static: 'assets/editorial/library/librarian-small.webp' },
  'librarian-medium': { make: () => librarian('medium'), static: 'assets/editorial/library/librarian-medium.webp' },
  'librarian-wide': { make: () => librarian('wide'), static: 'assets/editorial/library/librarian-wide.webp' },
  'colophon-cat': { make: colophonCat, static: 'assets/editorial/closing/cat.webp' },
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  mkdirSync(OUT, { recursive: true })
  const only = process.argv.slice(2)
  for (const [name, { make }] of Object.entries(scenes)) {
    if (only.length && !only.includes(name)) continue
    const file = await animate(await make())
    writeFileSync(`${OUT}/${name}.webp`, file)
    console.log(name, file.length)
  }
}
