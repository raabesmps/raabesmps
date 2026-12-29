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
- Budget (provisional until the real art exists): 500 KB per asset, 2 MB total.

## Pending art

| Slot | File | Note |
| --- | --- | --- |
| Banner, dark | `assets/banners/hero-dark.webp` | night, lamp on, Rodolfo sleeping |
| Banner, light | `assets/banners/hero-light.webp` | morning, Rodolfo stretching |
| Project covers | `assets/projects/` | four books |
| Rodolfo | `assets/rodolfo/` | curious, sleeping by books, sitting |

Banner markup, to be placed above the title once both files exist:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banners/hero-dark.webp">
  <img src="assets/banners/hero-light.webp" width="100%" alt="Illustration of Raabe's study in the morning, with Rodolfo the cat stretching">
</picture>
```

Animation support and reduced motion on GitHub have not been verified yet; nothing is animated.
