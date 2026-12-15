# BetCast visual conventions

BetCast uses the F1 Stories typography, warm palettes, thin rules and plain controls for an analytical page. The styles are in `src/App.css`; the shell is `src/components/SiteMasthead.jsx` and `SiteFooter.jsx`, and the dashboard is `src/components/BetCast.jsx`.

## Type, colour and spacing

- IBM Plex Sans for Greek text and numbers; Barlow Condensed for the brand.
- Dark page/surface `#1b1a19` / `#242321`, text/muted `#eee8db` / `#b6bbac`, accent `#ff775f`.
- Light page/surface `#f2eee4` / `#e9e3d6`, text/muted `#20251f` / `#5b6256`, accent `#a82e1c`.
- Chart axes, grids and tooltips use the general UI colours; data series have their own tokens. See [design tokens](design-tokens.md).
- Thin rules, 2px control corners, tabular numbers, and 22/32/48px gutters on mobile/tablet/desktop.

## Dashboard

- Budget and ROI lead the summary. The view selector sits beside the analysis heading; on a 390×844 phone the chart starts at about y=600.
- Sharing sits below the chart; the CSV download sits beside the table.
- Narrow tables keep the subject, profit, stake and Kelly percentage, and dense odds charts scroll sideways with a visible cue.
- The week comparison shows both weeks and their difference on one row, with Greek outcome labels.
- Legends name only meaningful series; weekly profit separates its bars from the budget line, and the cumulative ROI tooltip shows a single value.
- Expected-value labels are in Greek and probability differences are in percentage points.
- Win/loss colours mean profit and loss only; nothing implies a 50% win-rate threshold.
- Money and rates use the same precision and units everywhere.
- An empty period shows neutral placeholders and tells the reader to pick another period.
- Loading placeholders hold the same regions and geometry as the loaded page.
- Bookmaker names, including aliases such as `stoximan`, resolve to the same logos in `public/bookmakers/`.

Keep keyboard sorting, touch behaviour on tables and charts, reduced motion, readable tooltips, both themes, the filters, URL state, embed resizing, the explicit embed theme on reload, sharing and CSV formatting working.

## Header and footer

The header and footer match the F1 Stories site: the seven-item navigation with BetCast marked as current, a fixed header (75px on desktop, 67px below 992px), the six-logo sponsor strip above the footer, and the footer's section index, social links and legal row. Sponsor logos are local copies of the main site's artwork, grey until hovered or focused. The header uses the theme-specific SVGs in `public/brand/`; the footer, which is always dark, uses the dark one.

BetCast leaves out three things the main site has:

- The race countdown, which would need the main site's schedule service.
- The cookie-settings button, because BetCast has no analytics or consent manager.
- The main site's stylesheet and icon sprite. The shell uses BetCast's own fonts, SVGs and tokens instead.

BetCast links open in the same tab; YouTube and social links open a new one.

## Layout-shift check

`npm run test:layout-shift` loads a production build at phone and desktop sizes in both themes, delivers a fixture CSV 1.5 seconds late, and fails if the summary metrics move or if shifts after the data arrive add up to more than 0.05. It needs `puppeteer-core` and Chrome, which are not dependencies of this project:

```sh
npm run build:f1stories
PUPPETEER_MODULE=/absolute/path/to/puppeteer-core CHROME_PATH=/path/to/chrome npm run test:layout-shift
```

`BUILD_DIR` selects another build and `LAYOUT_SHIFT_REPORT` the JSON report. The check is not part of `npm test`. The first page a cold browser opens sometimes shows one small shift in the metrics before the data arrive, so rerun a single failure before investigating it.
