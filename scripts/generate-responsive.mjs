// Display canvases for the floated art. The approved illustrations are only placed and uniformly scaled.
// Run again when an illustration is replaced: npm i --no-save sharp && node scripts/generate-responsive.mjs
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'

const clear = { r: 0, g: 0, b: 0, alpha: 0 }
const save = (width, height, art, left, top, output) =>
  sharp({ create: { width, height, channels: 4, background: clear } })
    .composite([{ input: art, left, top }])
    .webp({ quality: 88 })
    .toFile(output)

// Narrow screens: a full-width canvas, so the text stacks below the art.
const narrow = async (source, height, output) => {
  const { data, info } = await sharp(source).resize({ height }).png().toBuffer({ resolveWithObject: true })
  await save(720, height, data, Math.round((720 - info.width) / 2), 0, output)
}

mkdirSync('assets/responsive', { recursive: true })
for (const name of ['mes-certo', 'howler', 'erilea', 'divino']) {
  const source = `assets/projects/${name}.webp`
  await narrow(source, 400, `assets/responsive/${name}.webp`)
  // Wide screens: every book starts at the same height, level with the project title.
  const { data, info } = await sharp(source).trim().png().toBuffer({ resolveWithObject: true })
  await save(480, 612, data, Math.round((480 - info.width) / 2), 66, `assets/responsive/${name}-wide.webp`)
}
await narrow('assets/rodolfo/books.webp', 250, 'assets/responsive/books.webp')
// Wide screens: Rodolfo stands left of the whole library, centred on its height.
const books = await sharp('assets/rodolfo/books.webp').png().toBuffer()
await save(360, 590, books, 0, 150, 'assets/responsive/books-wide.webp')
