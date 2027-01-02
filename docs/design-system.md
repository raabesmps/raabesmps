# Profile design system: Cozy Tech

An editorial mini portfolio inside a GitHub README: generated SVG components, approved illustrations and native Markdown/HTML.

## Sources

| What | Where |
| --- | --- |
| Metrics, projects, technologies | `scripts/data.mjs` |
| Colours and project identities | `scripts/tokens.mjs` |
| Components (SVG) | `scripts/generate-assets.mjs` → `assets/components/` |
| Art sized for embedding | `scripts/generate-art.mjs` → `assets/components/art/` |
| Ledge divider, contact icons | `scripts/generate-decorations.mjs` |

```sh
npm ci
npm run art      # only when an illustration changes
npm run assets   # after changing data or tokens
npm test
```

Change a text in `data.mjs`, regenerate, then update the matching `alt`, text list and Portuguese section in `README.md`. The tests fail when they drift.

The art output is committed because encoder results vary by platform. The component output is deterministic and the tests compare it with what is committed.

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| surface | `#fdf5e9` | `#1d122e` |
| raised | `#fffdf8` | `#291a40` |
| line | `#e6d3bd` | `#47316a` |
| ink | `#231433` | `#f7efe4` |
| muted | `#4f4060` | `#d3c6e2` |
| purple (identity) | `#5b2a86` | `#cdaef7` |
| orange (highlight) | `#c96a0b` | `#ff9d3c` |

| Project identity | Light | Dark |
| --- | --- | --- |
| Mês Certo (travel diary) | `#2f6b4a` | `#7fcf9f` |
| Howler (correspondence) | `#9c2f24` | `#ff9b8a` |
| Erilea (cartography) | `#5b2a86` | `#cdaef7` |
| Divino (agent engineering) | `#155f6e` | `#72cbdc` |

Approved illustrations keep their own colours. They are resized, never redrawn or recoloured.

## Components

| Component | Wide | Narrow | Narrow from |
| --- | --- | --- | --- |
| Identity (name, role, stack) | blank | 320×92 | ≤1011 px |
| Metric card | 264×190 | 290×104 | ≤1011 px |
| Project card | 394×230 | 300×318 | ≤600 px |
| Technical library | 846 wide | 320 wide | ≤1011 px |
| Curious Rodolfo | 230×146 | 330×146 | ≤600 px |

Each has a light and a dark file, except the two Rodolfo canvases. Text is drawn as glyph outlines (Bricolage Grotesque, OFL), so it looks the same everywhere. Because it cannot be selected or read by assistive technology, every component has its content in `alt` or in a text list beside it.

Project cards sit inside one-cell tables floated with `align="left"`: two per row where they fit, one where they do not. The table border is the card's frame, so the artwork has a coloured spine instead of a second border. Links and the screenshot control are native HTML under the art.

## Rules

- No essential information only in an image.
- Buttons are never drawn inside an SVG; links are native.
- No remote images, rendering services, scripts or external CSS.
- Budget (D11.4): 500,000 bytes per file, 4,000,000 bytes referenced by the README, 1,500,000 bytes transferred per cold visit.
- The only motion is the finite footer GIF, replaced by a still under `prefers-reduced-motion: reduce`.

## What GitHub renders (observed on 2026-12-29)

- `style` and classes are removed; layout uses `align`, tables, `details` and `picture`.
- `srcset` is removed from `img` and kept on `source`.
- `source media` works for colour scheme, viewport width, both together and reduced motion.
- SVG loaded by `img` can embed WebP as a data URI.
- A blank line ends an HTML block.
- Bare images are wrapped in a link; images inside `picture` are not.
- A browser may break a line between an image and the word after it, even with `&nbsp;`.
- The profile page column is narrower than the file view: 846, 398, 308 and 278 px at viewports 1280, 768, 390 and 360.

## Files no longer referenced

Kept until the final approval. Do not delete before then.

- `assets/*.svg`: artwork of the previous profile, still used by `main`.
- `assets/responsive/` and `assets/projects/` (the latter is still the source of `generate-art.mjs`).
- `assets/decorations/seal-*.svg` and `shelf.svg`.
- `assets/icons/` except `portfolio`, `linkedin` and `email`.
- `assets/rodolfo/`: `books`, `curious` (sources of `generate-art.mjs`), `sleep`, `stretch`.
- `scripts/generate-responsive.mjs`.

## Art inventory

| File | Use |
| --- | --- |
| `banners/hero-light.webp`, `hero-dark.webp` | header |
| `projects/{mes-certo,howler,erilea,divino}.webp` | source of the card covers |
| `rodolfo/curious.webp`, `books.webp` | About me, technical library |
| `rodolfo/footer.gif`, `footer.webp` | footer, animated and still |
| `screenshots/{mes-certo,howler,erilea}.webp` | real captures, collapsed |

## Known art defects (for the creative direction)

- `projects/howler.webp`: a white shape below the bottom edge of the book.
- `rodolfo/curious.webp` and `books.webp`: small cream patches between leaves, visible in dark mode.
- `rodolfo/footer.gif`: the tail movement is very subtle.

## Editorial edition (G7.7.2)

Built section by section next to the G7.6 composition, which stays in `README.md` until the new sections are approved.

| What | Where |
| --- | --- |
| Words and anchors of the titles | `scripts/data.mjs` (`titles`) |
| Colours | `scripts/tokens.mjs` (`editorial`) |
| Titles, ornaments, shelves | `scripts/editorial/generate.mjs` → `assets/editorial/` |
| Proof page | `docs/previews/foundation.md` |

`node scripts/editorial/generate.mjs` rebuilds all of it. A title is an `h2` holding one image whose `alt` is the title, preceded by `<a name>`: GitHub derives no usable anchor from an image. Backgrounds are transparent. Status and measurements: `editorial-foundation.md`.
