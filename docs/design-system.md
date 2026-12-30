# Profile design system: Cozy Tech

Software engineering, hand-drawn illustration and literary references.

## Colour tokens (from the portfolio, for programmatic elements only)

| Token | Light | Dark |
| --- | --- | --- |
| background | `#f5f1fa` | `#140d1e` |
| ink | `#231433` | `#f5f0fb` |
| purple (identity) | `#5b2a86` | `#cdaef7` |
| orange (highlight) | `#f28c28` | `#ff9d3c` |

Approved illustrations keep their own colours. Do not recolour them.

## Rules

- All essential information is native text; art is never the only carrier.
- No badges, neon, generic gradients, constellations or endless animation.
- No remote images or rendering services.
- Budget (provisional until the art is homologated): 500 KB per asset, 2 MB total.

## Banner

Split from the approved dual composition without redrawing: `hero-dark.webp` (2048×386) and `hero-light.webp` (2048×380), WebP quality 90. The README picks one with `prefers-color-scheme`; light is the fallback.

The art direction board is a composition reference only: its texts and tags are not a source of facts.

## Covers and Rodolfo

- `assets/projects/`: four covers, 480×560.
- `assets/rodolfo/`: 360×250. In use: `curious` (on a ledge before the projects), `books` (floated in the library), `footer`. Kept unused: `sleep` and `stretch`, because the themed banner already shows both poses.
- `assets/screenshots/`: real captures taken from each project's public repository, collapsed by default. Divino is private and has none.

## Composition

- Bookshelf: editorial collection (option A), approved in G7.4. Each cover floats beside its entry, alternating sides, and stacks on narrow screens. Option B, a linked shelf used as an index, was discarded because the entries read as documentation again; its preview is in the history at `e53daf3`.
- Metrics: three floated tables, so they sit in a row or stack by available width. Numbers are bold native text, not headings.
- The screenshot control sits below its entry, so it is in the same place for every project and opens at full width.
- Decorations come from `scripts/generate-decorations.mjs`; narrow-screen art from `scripts/generate-responsive.mjs`, to run again when an illustration changes.
- Brand marks of the four core technologies come from Simple Icons (CC0 files; the marks belong to their owners). Decorative, with the name in text beside each.

## What GitHub renders (observed on 2026-12-29)

- `style` and classes are not available; layout uses `align`, tables, `details` and `picture`.
- `srcset` is removed from `img` but kept on `source`, so display sizes are set through `source` densities.
- `source media` works for colour scheme and viewport width.
- A blank line ends an HTML block and splits the paragraph.
- Not tested: GitHub mobile apps, screen readers, animated images.

## Known art defects (for the creative direction)

- `projects/howler.webp`: part of the bottom edge was lost in the cut-out.
- `rodolfo/curious.webp` and `books.webp`: an opaque cream patch remains between the leaves, visible in dark mode.
- `rodolfo/stretch.webp`: two detached dashes were removed; nothing else was changed.

## Motion

Nothing is animated. A tail movement needs drawn frames: deforming the approved still would redraw it. Ask for 3 or 4 frames of `footer` to build a finite animated WebP, and test autoplay and reduced motion on GitHub then.
