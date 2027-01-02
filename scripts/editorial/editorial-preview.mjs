// Review material for lot B: looping GIF recordings and the homologation page. Not used by the README.
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { metrics, projects } from '../data.mjs'
import { CANDIDATES, DIR, coverRenderer, coverScenes, markerMoment, markerSeconds } from './editorial-motion.mjs'

const OUT = 'docs/previews/motion'
mkdirSync(OUT, { recursive: true })
const TICK = 100

async function gif(path, seconds, width, height, frame) {
  const count = Math.round((seconds * 1000) / TICK)
  const frames = []
  for (let i = 0; i <= count; i++) frames.push(await frame((i * TICK) / 1000))
  const delay = frames.map(() => TICK)
  delay[count] += 1500
  await sharp(Buffer.concat(frames), { raw: { width, height: height * frames.length, channels: 3, pageHeight: height } }).gif({ delay, loop: 0, effort: 8 }).toFile(path)
}
const flat = (image, background) => image.flatten({ background }).removeAlpha().raw().toBuffer()

for (const { id } of projects) {
  const scene = await coverRenderer(id, 'wide')
  const { width, height } = scene.base
  await gif(`${OUT}/cover-${id}.gif`, coverScenes[id].seconds, width, height, async (t) => flat(sharp(await scene.at(t), { raw: { width, height, channels: 4 } }), '#ffffff'))
}
for (const [theme, background] of [['light', '#ffffff'], ['dark', '#0d1117']]) {
  const draw = (t) => Promise.all(metrics.map(({ id }) => sharp(Buffer.from(markerMoment(`${id}-${theme}-compact`, t)), { density: 144 }).png().toBuffer()))
  const { width, height } = await sharp((await draw(0))[0]).metadata()
  await gif(`${OUT}/markers-${theme}.gif`, markerSeconds, width * 3 + 48, height, async (t) =>
    flat(sharp({ create: { width: width * 3 + 48, height, channels: 4, background } }).composite((await draw(t)).map((input, i) => ({ input, left: i * (width + 24), top: 0 }))).png(), background))
}

// ---- the page ----

const up = '../../'
const asset = (path) => up + path
const local = (path) => path.replace('docs/previews/', '')
const kb = (path) => `${Math.round(statSync(path).size / 1000)} KB`
const room = '<br>\n'.repeat(30)
const dims = async (path) => { const m = await sharp(path).metadata(); return `${m.width}×${m.height}` }

const markers = `## M04 · marcadores (cordões)

<p align="center">${metrics.map(({ id }) => `<picture><source media="(prefers-color-scheme: dark)" srcset="${asset(`${DIR}/marker-${id}-dark-compact.svg`)}"><img src="${asset(`${DIR}/marker-${id}-light-compact.svg`)}" alt="Animated marker ${id}"></picture>`).join(' ')}</p>

| | Formato | Dimensões | Duração | Peso (animado / estático) | Estratégia |
| --- | --- | --- | --- | --- | --- |
${(await Promise.all(metrics.map(async ({ id }) => `| ${id} | SVG + CSS | ${await dims(`${DIR}/marker-${id}-light-compact.svg`)} | ${markerSeconds} s | ${kb(`${DIR}/marker-${id}-light-compact.svg`)} / ${kb(`assets/editorial/markers/${id}-light-compact.svg`)} | o cordão gira a partir do topo |`))).join('\n')}

<details>
<summary>Demonstração em repetição e arte estática</summary>

<p><picture><source media="(prefers-color-scheme: dark)" srcset="motion/markers-dark.gif"><img src="motion/markers-light.gif" alt="Recording of the three markers"></picture></p>
<p>${metrics.map(({ id }) => `<picture><source media="(prefers-color-scheme: dark)" srcset="${asset(`assets/editorial/markers/${id}-dark-compact.svg`)}"><img src="${asset(`assets/editorial/markers/${id}-light-compact.svg`)}" alt="Static marker ${id}"></picture>`).join(' ')}</p>

</details>
`

const labels = {
  'mes-certo': ['M05.1 · Mês Certo (agulha da bússola)', 'agulha recortada da própria arte, sobre o mostrador reconstruído'],
  howler: ['M05.2 · Howler (reflexo no selo)', 'brilho quente vetorial, restrito ao aro de cera'],
  erilea: ['M05.3 · Erilea Map (pontos de luz)', 'oito pontos vetoriais em áreas vazias do pergaminho'],
  divino: ['M05.4 · Divino (pulso nas conexões)', 'traço luminoso sobre as ligações já desenhadas'],
}
const covers = await Promise.all(
  projects.map(async ({ id }) => {
    const [title, how] = labels[id]
    const svg = `${DIR}/${id}-wide.svg`
    const still = `assets/editorial/books/${id}-wide.webp`
    const candidate = `${CANDIDATES}/${id}-wide.webp`
    return `## ${title}

<p align="center"><img src="${asset(svg)}" alt="Animated ${id}" width="380"></p>

| Formato | Dimensões | Duração | Peso (animado / estático) | Estratégia |
| --- | --- | --- | --- | --- |
| SVG + CSS, capa original embutida | ${await dims(still)} | ${coverScenes[id].seconds} s | ${kb(svg)} / ${kb(still)} | ${how} |

<details>
<summary>Demonstração em repetição, arte estática e candidato em WebP (${kb(candidate)})</summary>

<p><img src="${local(`${OUT}/cover-${id}.gif`)}" alt="Recording of ${id}" width="380"></p>
<p><img src="${asset(still)}" alt="Static ${id}" width="380"></p>
<p><img src="${local(candidate)}" alt="WebP candidate ${id}" width="380"></p>

</details>
`
  }),
)

writeFileSync(
  'docs/previews/motion-editorial.md',
  `# G7.7.3-B · detalhes editoriais em movimento

Página de homologação, fora do perfil. Cada animação toca uma vez; recarregue para rever. Com "reduzir movimento" ativo, a arte fica parada. Comportamento nos navegadores, orçamento e decisões: [relatório](../motion-editorial.md).

${markers}
${room}
${covers.join(`\n${room}\n`)}`,
)
