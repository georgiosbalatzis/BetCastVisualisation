# BetCast design tokens

The F1 Stories colours are defined in `site/styles/editorial.css` in the [F1 Stories repository](https://github.com/georgiosbalatzis/f1StoriesPage), described by its `docs/design-tokens.md` and listed in `config/design-tokens.json`. BetCast keeps its own copy of the core tokens in `src/App.css`. It never fetches them or imports the other repository, and it does not use the homepage's night or reading variants.

[`design-tokens.json`](design-tokens.json) records the copy: the values BetCast expects, the F1 Stories commit they came from (`2523a16`, 3 October 2026) and the SHA-256 of the source files at that commit.

## Core tokens

| F1 Stories token | Light | Dark | BetCast name |
| --- | --- | --- | --- |
| `--bg-base` | `#f2eee4` | `#1b1a19` | `--bg` |
| `--bg-surface` | `#e9e3d6` | `#242321` | `--surface` |
| `--bg-surface-alt` | `#dfd9ca` | `#2e2c29` | `--surface-raised` |
| `--text-primary` | `#20251f` | `#eee8db` | `--text` |
| `--text-secondary` | `#5b6256` | `#b6bbac` | `--text-muted` |
| `--border` | `#c8c8b9` | `#4b5146` | `--border`, `--grid` |
| `--accent` | `#a82e1c` | `#ff775f` | `--accent` |
| `--signal` | `#ed4c32` | `#ed4c32` | brand and current-page marks |

The BetCast names are declared on both theme scopes, so a light section inside a dark page does not inherit dark values. The accent is the colour for links and controls; the signal marks the brand and the current page and never means a losing bet. `--accent-hover` and `--accent-contrast` copy the F1 Stories helpers, and `--radius` is the 2px `--radius-control`.

## Chart colours

Data series keep their own colours, separate from the interface:

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--chart-accent` | `#a82e1c` | `#ff826b` | Budget, cumulative ROI, highest point |
| `--chart-muted` | `#5b6256` | `#bcb8b0` | Neutral categories, rolling average, starting and zero lines |
| `--chart-reference` | `#20251f` | `#eee7dc` | Budget comparison series |
| `--success` | `#276846` | `#70bd91` | Profit, wins |
| `--error` | `#ad322c` | `#f17b75` | Losses |

Chart text, axes, grids and tooltips use the interface tokens. The budget legend uses the same colour as its series.

## Fixed surfaces and exceptions

- The statistics panel and sponsor strip are always on paper (`#e9e3d6`, ink `#20251f`) and use the light-theme foregrounds, including light success and error colours, in both themes. The dark-theme greens and reds are too pale on paper.
- The footer is ink on paper in both themes, with `#c0bfb2` for secondary text and `rgba(233, 227, 214, 0.18)` for its rules.
- Bookmaker logos sit on white so they stay legible.
- `public/index.html` sets a fixed `theme-color` of `#111113`, and the brand SVGs carry their own colours.

Focus is a 2px accent outline with a 5px offset. The light header uses ink for focus, the footer paper, and the paper panels the light accent. Sponsor logos use a 2px offset, the mobile menu a -5px inset, and sortable table headers a -3px inset so the table does not clip them.

## Keeping the copy in sync

`npm run check:tokens` compares `src/App.css` with `design-tokens.json`: the core tokens, the BetCast names, the fixed-surface helpers, the chart colours and the default focus style. It catches local changes, not changes in F1 Stories. To pick those up, read the current F1 Stories source, then update `App.css`, `design-tokens.json` and its provenance together.
