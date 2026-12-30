// Downscaled copies of the approved art, to be embedded in the components. Only resizing, no retouching.
// Committed because encoder output varies between platforms; run again when an illustration changes.
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'

mkdirSync('assets/components/art', { recursive: true })
for (const name of ['mes-certo', 'howler', 'erilea', 'divino'])
  await sharp(`assets/projects/${name}.webp`).resize({ width: 240 }).webp({ quality: 80 }).toFile(`assets/components/art/${name}.webp`)
await sharp('assets/rodolfo/books.webp').webp({ quality: 82 }).toFile('assets/components/art/books.webp')
