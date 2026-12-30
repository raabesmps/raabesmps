// Full-width versions of the floated art, served on narrow screens so the text stacks below it.
// Run again when an illustration is replaced: npm i --no-save sharp && node scripts/generate-responsive.mjs
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'

const clear = { r: 0, g: 0, b: 0, alpha: 0 }
const canvas = async (source, height, output) => {
  const art = await sharp(source).resize({ height }).png().toBuffer()
  await sharp({ create: { width: 720, height, channels: 4, background: clear } })
    .composite([{ input: art, gravity: 'centre' }])
    .webp({ quality: 88 })
    .toFile(output)
}

mkdirSync('assets/responsive', { recursive: true })
for (const name of ['mes-certo', 'howler', 'erilea', 'divino'])
  await canvas(`assets/projects/${name}.webp`, 400, `assets/responsive/${name}.webp`)
await canvas('assets/rodolfo/books.webp', 250, 'assets/responsive/books.webp')
