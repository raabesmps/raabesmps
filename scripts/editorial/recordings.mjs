// Looping GIF recordings of the animations, only for review: the README uses the WebP files.
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
import { OUT, TICK, scenes } from './motion.mjs'

const DIR = 'docs/previews/motion'
mkdirSync(DIR, { recursive: true })

for (const [name, { focus }] of Object.entries(scenes)) {
  const path = `${OUT}/${name}.webp`
  const { delay, pageHeight, width } = await sharp(path, { animated: true }).metadata()
  const data = await sharp(path, { animated: true }).ensureAlpha().raw().toBuffer()
  const page = width * pageHeight * 4
  const ends = delay.map(((t) => (d) => (t += d))(0))
  const area = focus ?? { left: 0, top: 0, width, height: pageHeight }
  const background = name.includes('dark') ? '#0d1117' : '#ffffff'
  const stills = []
  const delays = []
  for (let t = 0; t < ends.at(-1); t += TICK) {
    // the last sub-frame of each tick, when all its patches are on screen
    const i = ends.findIndex((end) => end >= t + TICK)
    stills.push(await sharp(data.subarray(i * page, (i + 1) * page), { raw: { width, height: pageHeight, channels: 4 } }).extract(area).flatten({ background }).raw().toBuffer())
    delays.push(TICK)
  }
  delays[delays.length - 1] += 1500
  await sharp(Buffer.concat(stills), { raw: { width: area.width, height: area.height * stills.length, channels: 3, pageHeight: area.height } })
    .gif({ delay: delays, loop: 0, effort: 8 })
    .toFile(`${DIR}/${name}.gif`)
}
