// Checks that the dashboard does not shift when the betting data arrives. Serves a production build
// under /betcast/, delays a fixture CSV by 1.5 s, and fails if a shift comes from the metrics or the
// shifts after the data arrive add up to more than 0.05. Needs puppeteer-core and Chrome (see
// docs/visual-design.md); `--self-test` checks the scoring without a browser.
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');

const FIXTURE = path.join(__dirname, 'fixtures/betcast-cls.csv');
const SHEET_HOSTS = ['docs.google.com', 'corsproxy.io', 'api.allorigins.win'];
const DATA_DELAY_MS = 1500;
const MAX_POST_DATA_SHIFT = 0.05;

function postDataSum(entries, time) {
  return entries.filter((e) => e.time >= time).reduce((sum, e) => sum + e.value, 0);
}

// Largest session window: shifts less than 1 s apart, at most 5 s per window.
function cls(entries) {
  let max = 0;
  let sum = 0;
  let start = 0;
  let last = 0;
  for (const e of entries) {
    if (!sum || e.time - last >= 1000 || e.time - start >= 5000) {
      sum = 0;
      start = e.time;
    }
    sum += e.value;
    last = e.time;
    max = Math.max(max, sum);
  }
  return max;
}

async function selfTest() {
  assert.equal(cls([{ time: 1, value: 0.03 }, { time: 2, value: 0.03 }, { time: 2000, value: 0.02 }]), 0.06);
  assert.equal(postDataSum([{ time: 1, value: 0.03 }, { time: 2, value: 0.02 }], 2), 0.02);
  const core = await import('../src/services/bettingDataCore.mjs');
  assert(core.normalizeBettingCSV(fs.readFileSync(FIXTURE, 'utf8')).length);
  console.log('self-test: ok');
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function createServer(root) {
  return http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    } catch {
      return res.writeHead(400).end();
    }
    const file = path.resolve(root, pathname.replace(/^\/betcast\/?/, '') || 'index.html');
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (error, body) => {
      if (error) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': MIME_TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(body);
    });
  });
}

function recordShifts() {
  window.__shifts = [];
  window.__observerOK = false;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__shifts.push({
          time: e.startTime,
          value: e.value,
          hadRecentInput: e.hadRecentInput,
          sources: (e.sources || []).map((s) => ({
            node: s.node?.tagName?.toLowerCase(),
            classes: s.node?.className?.toString(),
            metric: !!s.node?.closest?.('.metrics, .primary-metrics'),
          })),
        });
      }
    }).observe({ type: 'layout-shift', buffered: true });
    window.__observerOK = true;
  } catch {}
}

async function measure(browser, origin, csv, { device, width, height, theme }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.setRequestInterception(true);

  let supplied = 0;
  let fixtureTime = null;
  let fixtureError = null;
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin === origin) return request.continue();
    if (!SHEET_HOSTS.includes(url.hostname)) return request.abort();
    supplied++;
    setTimeout(async () => {
      try {
        const time = await page.evaluate(() => performance.now());
        await request.respond({
          status: 200,
          contentType: 'text/csv',
          headers: { 'access-control-allow-origin': '*' },
          body: csv,
        });
        if (fixtureTime === null || time < fixtureTime) fixtureTime = time;
      } catch (e) {
        fixtureError = String(e);
      }
    }, DATA_DELAY_MS);
  });
  await page.evaluateOnNewDocument(recordShifts);

  let error = null;
  try {
    await page.goto(`${origin}/betcast/?theme=${theme}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.primary-metrics dd:not(.loading-value)', { timeout: 30000 });
    await new Promise((resolve) => setTimeout(resolve, 2000));
  } catch (e) {
    error = String(e);
  }

  const data = await page.evaluate(() => ({ shifts: window.__shifts, observer: window.__observerOK }));
  await page.close();

  const score = cls(data.shifts);
  const metric = data.shifts.some((e) => e.sources.some((s) => s.metric));
  const postData = fixtureTime === null ? null : postDataSum(data.shifts, fixtureTime);
  const preData = fixtureTime === null ? [] : data.shifts.filter((e) => e.time < fixtureTime);
  const postEntries = fixtureTime === null ? [] : data.shifts.filter((e) => e.time >= fixtureTime);
  const ok = !error && !fixtureError && data.observer && supplied > 0 && fixtureTime !== null
    && postData <= MAX_POST_DATA_SHIFT && !metric;

  console.log(`${device} ${theme}: ${ok ? 'PASS' : 'FAIL'}; INFO session-max CLS=${score} `
    + `pre-data shifts=${JSON.stringify(preData)} post-data entries=${JSON.stringify(postEntries)}`);
  return { device, theme, score, metric, supplied, fixtureTime, fixtureError, postData, preData, postEntries, error, ...data, ok };
}

async function main() {
  const root = path.resolve(process.env.BUILD_DIR || path.join(__dirname, '../build'));
  const csv = fs.readFileSync(FIXTURE);
  const puppeteer = require(process.env.PUPPETEER_MODULE || 'puppeteer-core');
  const server = createServer(root);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    });
    const results = [];
    for (const [device, width, height] of [['mobile', 393, 851], ['desktop', 1365, 768]]) {
      for (const theme of ['light', 'dark']) {
        results.push(await measure(browser, origin, csv, { device, width, height, theme }));
      }
    }
    const report = process.env.LAYOUT_SHIFT_REPORT || path.join(root, 'layout-shift-report.json');
    fs.writeFileSync(report, JSON.stringify(results, null, 2));
    if (results.some((r) => !r.ok)) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

(process.argv.includes('--self-test') ? selfTest() : main()).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
