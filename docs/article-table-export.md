# Article table snapshots

An F1 Stories article that lists a week's bets shows them as a plain HTML table, built from a JSON snapshot of the sheet rather than an iframe. `scripts/export-article-table.mjs` writes that snapshot.

The exporter takes the article's BetCast link, which must be a `viz=dataTable` URL on `https://f1-stories.gr/betcast/` (or the old github.io address). It reads the full season with the same code as the dashboard, then applies the link's `from`, `to` and `week` filters. Bet IDs, weekly bet numbers and the running budget therefore match what BetCast shows for the whole season. The season label is written by the editor; it is not taken from `current` or `lastYear`, which move every year.

```sh
npm run export:article-table -- \
  --url 'https://f1-stories.gr/betcast/?viz=dataTable&season=current&week=16' \
  --id 20261002J \
  --season-label '2026' \
  --csv ./path/to/season.csv
```

Leave out `--csv` to download the sheet directly. The download times out after 15 seconds and stops on any HTTP, network or CSV error; it never falls back to the dashboard's sample data. The snapshot goes to `artifacts/article-snapshots/<id>.json` unless you pass `--out`.

IDs are 1–80 letters, digits, underscores or hyphens. Replacing an existing snapshot needs `--overwrite`; the new file is validated first, and the command prints the row counts before and after.

Each snapshot records when it was captured, which sheet and tab it came from, and a SHA-256 of the CSV. A CSV you supply is labelled `provided-csv` and a direct download `verified-sheet`. A capture made today does not show what an older article displayed when it was published: rebuilding an old table needs the CSV from that time, and `capturedAt` must not be backdated.

## Adding a snapshot to an article

Copy the JSON file to `data/betcast-snapshots/` in the F1 Stories repository and put this line in the article's `source.txt` where the table belongs:

```text
BETCAST:20261002J
```

Run `npm run build:blog` there and check the generated article. The table needs no BetCast JavaScript and no request to Google Sheets. To change a table later, export again with `--overwrite`, check the row counts and capture date, and commit the new JSON.

`node --test scripts/export-article-table.test.mjs` tests the exporter against a fixture, without network access.
