# BetCast

[BetCast](https://f1-stories.gr/betcast/) follows the F1 Stories bets through the season: every selection, every week, with the running budget and return on stake.

[![BetCast showing this season's budget, ROI and win rate](docs/screenshots/dashboard.jpg)](https://f1-stories.gr/betcast/)

The bets live in a public Google Sheet, one for this season and one for last. BetCast reads the sheet in the browser, checks it again every three minutes, and offers thirteen views of it: budget over time, weekly profit and ROI, win rate, odds, expected value, Kelly stakes, stake size, a week-against-week comparison and the full table, which you can download as CSV.

The season, week range and view are kept in the address, so a link opens on the same analysis. For example, [last season's ROI from week 5 to week 12](https://f1-stories.gr/betcast/?viz=weeklyROI&season=lastYear&from=5&to=12).

## Run locally

```sh
npm ci
npm start
```

`npm test -- --watchAll=false` runs the Jest suites and `npm run test:scripts` the Node tests for the build scripts. `npm run build` makes a standalone production build in `build/`; Create React App also lints the source during the build.

## Publishing

f1-stories.gr builds BetCast from a pinned commit of this repository with `npm run build:f1stories`, which serves it from `/betcast/`. To release a change, merge it here, then update the `betcast` entry in the F1 Stories [`config/ecosystem-sources.json`](https://github.com/georgiosbalatzis/f1StoriesPage/blob/main/config/ecosystem-sources.json).

The old github.io address now only forwards readers. [`pages-mode.json`](pages-mode.json) is set to `legacy-redirects`, so `npm run deploy` publishes [pages](scripts/legacy-redirects.mjs) that send each old URL, with its query and hash, to the same page on f1-stories.gr. GitHub Pages cannot send HTTP redirects, so these are client-side redirects with a canonical link. Setting the mode back to `app` publishes the standalone app there again. Do that before rolling f1-stories.gr back to a release without BetCast, or readers will be sent back and forth.

## Embedding

Add `?embed=1` to any BetCast URL to embed the dashboard without the site header and footer. Add `presentation=article` as well for the compact block used in F1 Stories articles: one view, its fixed season and weeks, when the data was last updated, and a link to the full analysis.

```html
<iframe
  src="https://f1-stories.gr/betcast/?embed=1&presentation=article&viz=budget"
  title="BetCast F1 Stories"
  loading="lazy"
  style="width:100%;min-height:960px;border:0;"
></iframe>
```

An embedded page sends `{ type: 'betcast:resize', height }` to its parent whenever its height changes. Pages on f1-stories.gr can also post `{ type: 'betcast:measure' }` to ask for the height again, and, with `theme=host`, `{ type: 'betcast:theme', theme: 'light' | 'dark' }` to match the article's theme. BetCast ignores these messages from any other origin.

Articles that only show a list of bets use a static table instead of an iframe; see [article table snapshots](docs/article-table-export.md).

## More

- [Visual conventions](docs/visual-design.md) and [design tokens](docs/design-tokens.md)
- [Theme storage](docs/theme.md), shared with the rest of F1 Stories
