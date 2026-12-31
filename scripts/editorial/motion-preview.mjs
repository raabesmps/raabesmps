// The proof page for lot A: each animation beside its static alternative and its recording.
import { writeFileSync } from 'node:fs'
import { scenes } from './motion.mjs'

const at = (path) => (path.startsWith('docs/previews/') ? path.slice('docs/previews/'.length) : `../../${path}`)
const moving = (name) => at(`assets/editorial/motion/${name}.webp`)
const still = (name) => at(scenes[name].static)
const reduce = '(prefers-reduced-motion: reduce)'
const dark = '(prefers-color-scheme: dark)'

/** What the README would use: movement unless the system asks for less, in either theme. */
const picture = (light, darkName = light, alt, attributes = '') => {
  const themed = darkName !== light
  return `<picture>${themed ? `<source media="${dark} and ${reduce}" srcset="${still(darkName)}">` : ''}<source media="${reduce}" srcset="${still(light)}">${themed ? `<source media="${dark}" srcset="${moving(darkName)}">` : ''}<img src="${moving(light)}" alt="${alt}"${attributes}></picture>`
}

const gif = (name) => `<img src="motion/${name}.gif" alt="Recording of ${name}" width="${name.startsWith('hero') ? 440 : name.startsWith('librarian') ? 380 : 340}">`
const section = (title, names, live) => `## ${title}

${live}

<details>
<summary>Recording (loops) and static alternative</summary>

${names.map((name) => `<p>${gif(name)}</p>\n<p><img src="${still(name)}" alt="Static ${name}" width="${name.startsWith('hero') ? 846 : 340}"></p>`).join('\n')}

</details>
`
// blank room, so the sections below start off screen
const room = '<br>\n'.repeat(30)

writeFileSync(
  'docs/previews/motion-characters.md',
  `# G7.7.3-A · characters in motion

Proof page, not part of the profile. Each animation plays once; reload to see it again. With "reduce motion" on, the static file is served.

${section('M01 · M02 · banner', ['hero-light', 'hero-dark'], picture('hero-light', 'hero-dark', 'The studio banner', ' width="100%"'))}
${room}
${section('M03 · curious cat', ['curious-light', 'curious-dark'], `<p align="center">${picture('curious-light', 'curious-dark', 'The curious cat', ' width="340"')}</p>`)}
${room}
${section('M06 · librarian cat', ['librarian-wide', 'librarian-medium', 'librarian-small'], `<p align="center">${picture('librarian-wide', 'librarian-wide', 'The librarian cat')}</p>`)}
${room}
${section('M07 · colophon cat', ['colophon-cat'], `<p align="center">${picture('colophon-cat', 'colophon-cat', 'The colophon cat', ' width="170"')}</p>`)}`,
)
