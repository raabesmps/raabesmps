import { existsSync, readFileSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const MAX_ASSET = 500_000
export const MAX_TOTAL = 4_000_000

/** GitHub-style anchor for a heading. */
const slug = (text) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-')

export function validate(readme, { exists = existsSync, size = (path) => statSync(path).size } = {}) {
  const errors = []
  const assets = new Set()

  for (const [, attr, value] of readme.matchAll(/\b(src|srcset)="([^"]+)"/g)) {
    if (/^https?:/.test(value)) errors.push(`remote ${attr}: ${value}`)
    else assets.add(value.split(' ')[0])
  }
  for (const [, path] of readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) assets.add(path)
  for (const [tag] of readme.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(tag)) errors.push(`img without alt: ${tag}`)
  }
  if (/!\[\]\(/.test(readme)) errors.push('markdown image without alt')
  if (/<(script|style|iframe)\b|\sstyle="|\son\w+="/i.test(readme)) errors.push('markup GitHub strips')

  let total = 0
  for (const path of assets) {
    if (!exists(path)) {
      errors.push(`missing asset: ${path}`)
      continue
    }
    const bytes = size(path)
    total += bytes
    if (bytes > MAX_ASSET) errors.push(`asset over budget: ${path} (${bytes} bytes)`)
  }
  if (total > MAX_TOTAL) errors.push(`assets over total budget: ${total} bytes`)

  const anchors = new Set([...readme.matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) => slug(title)))
  for (const [, markdown, html] of readme.matchAll(/\]\(#([^)]+)\)|href="#([^"]+)"/g)) {
    const anchor = markdown ?? html
    if (!anchors.has(anchor)) errors.push(`broken anchor: #${anchor}`)
  }

  const [english, portuguese] = readme.split('## Versão em português')
  if (portuguese === undefined) return [...errors, 'missing Portuguese version']
  const links = (text) => new Set([...text.matchAll(/(?:\]\(|href=")((?:https|mailto):[^)"\s]+)/g)].map(([, url]) => url))
  const inEnglish = links(english)
  const inPortuguese = links(portuguese.split('<!-- editorial:closing')[0])
  for (const url of inEnglish) if (!inPortuguese.has(url)) errors.push(`link only in English: ${url}`)
  for (const url of inPortuguese) if (!inEnglish.has(url)) errors.push(`link only in Portuguese: ${url}`)

  return errors
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const errors = validate(readFileSync('README.md', 'utf8'))
  for (const error of errors) console.error(error)
  console.log(errors.length ? `${errors.length} problem(s)` : 'README ok')
  process.exitCode = errors.length ? 1 : 0
}
