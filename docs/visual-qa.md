# Visual QA (2026-12-29, head `6b7d37f`)

Rendered on GitHub from the branch, then the same HTML was placed inside the real profile page to measure the narrower column. The published profile only exists after a merge.

## Layout

Light and dark, all `details` closed and open.

| Viewport | Column | Metrics | Projects | Horizontal scroll | Broken images |
| --- | --- | --- | --- | --- | --- |
| 1280 | 846 | 3 in a row | 2×2 | none | none |
| 768 | 398 | stacked | 1 column | none | none |
| 390 | 308 | stacked | 1 column | none | none |
| 360 | 278 | stacked | 1 column | none | none |

## Weight

| Measure | KiB |
| --- | --- |
| Transferred per visit, light 1280 / 390 | 961 / 975 |
| Transferred per visit, dark 1280 / 390 | 942 / 957 |
| Per visit with reduced motion | 657 |
| Referenced by the README, all variants | 2028 (limit 2048) |
| Footer GIF (largest file) | 319 |
| Screenshots | 138, fetched even while collapsed |
| Unreferenced files kept in `assets/` | about 1.6 MiB |

The previous version transferred about 718 KiB on desktop and 578 KiB on mobile. The footer GIF is most of the difference.

## Keyboard, links, anchors

- Tab order follows reading order. The only stops without text are GitHub's own heading permalinks.
- No broken anchor. 14 external links answer 200; LinkedIn answers 999, which is its bot block.

## Automated

`npm test` (12 tests) and `scripts/validate-readme.mjs`, both in CI: assets exist and have alt text, budget, anchors, link parity between languages, data matches alt text and lists, SVGs are self-contained, generation is deterministic.

## Not tested

- Screen reader.
- GitHub mobile app.
- A GitHub theme different from the operating system theme.
- Whether the footer animation is still running when a reader scrolls down to it.
- Browsers other than Chromium.

## Differences from the prototypes

- About me and Professional impact are one below the other: side by side they would not be legible in 846 px.
- Projects are 2×2, not four in a row, for the same reason.
- Section headings are GitHub's own, with no ribbons or sparks.
- GitHub draws a neutral border around each project card.
