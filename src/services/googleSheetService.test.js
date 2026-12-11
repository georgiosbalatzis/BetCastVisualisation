// Page-start prefetch: the CSV download starts from the main bundle, before the lazy dashboard
// chunk arrives, and the dashboard's first load takes over that same download.
const CSV = [
  'Εβδομάδα,Ημερομηνίες,Στοίχημα #,Τύπος Στοιχήματος,Εταιρία,Ποντάρισμα,Απόδοση,Αποτέλεσμα,Κέρδος/Ζημιά,Σωρευτικό Budget',
  '1,1-7/5/2026,,Νικητής αγώνα,Stoiximan,"10,00","2,50",Win,"15,00","115,00"',
  '1,1-7/5/2026,,Podium,Bwin,"10,00","1,80",Lose,"-10,00","105,00"',
].join('\n');

const csvResponse = () => Promise.resolve({ ok: true, text: () => Promise.resolve(CSV) });
// Drain pending promise callbacks (fetch mocks settle as microtasks; the abort timers are faked).
const flush = async () => { for (let i = 0; i < 50; i += 1) await Promise.resolve(); };

let service;

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  sessionStorage.clear();
  global.fetch = jest.fn(csvResponse);
  jest.isolateModules(() => { service = require('./googleSheetService'); });
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
  delete global.fetch;
});

const seedCache = (sourceId, data, ageMs) => {
  sessionStorage.setItem(`betcast_data_cache_${sourceId}`, JSON.stringify(data));
  sessionStorage.setItem(`betcast_data_cache_ts_${sourceId}`, String(Date.now() - ageMs));
};

test('the dashboard load joins a prefetch that is still downloading', async () => {
  service.prefetchBettingData('current');
  const data = await service.fetchBettingData(undefined, 'current');
  expect(data).toHaveLength(2);
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('a prefetch that already failed is handed over, not repeated', async () => {
  global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
  service.prefetchBettingData('lastYear');
  await flush();
  const attemptsPerLoad = global.fetch.mock.calls.length;
  expect(attemptsPerLoad).toBeGreaterThan(0);
  await expect(service.fetchBettingData(undefined, 'lastYear')).rejects.toThrow('All fetch strategies failed');
  expect(global.fetch).toHaveBeenCalledTimes(attemptsPerLoad);
});

test('the prefetch is handed over once; a later load (retry) downloads again', async () => {
  global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
  service.prefetchBettingData('lastYear');
  await flush();
  const attemptsPerLoad = global.fetch.mock.calls.length;
  await expect(service.fetchBettingData(undefined, 'lastYear')).rejects.toThrow();
  await expect(service.fetchBettingData(undefined, 'lastYear')).rejects.toThrow();
  expect(global.fetch).toHaveBeenCalledTimes(attemptsPerLoad * 2);
});

test('a fresh cache means the prefetch downloads nothing', async () => {
  seedCache('current', [{ id: 1, week: 1 }], 0);
  service.prefetchBettingData('current');
  await flush();
  expect(global.fetch).not.toHaveBeenCalled();
  await expect(service.fetchBettingData(undefined, 'current')).resolves.toEqual([{ id: 1, week: 1 }]);
});

test('with a stale cache the dashboard shows the cache and gets the prefetched refresh', async () => {
  seedCache('current', [{ id: 1, week: 1 }], 10 * 60 * 1000);
  service.prefetchBettingData('current');
  const onBackgroundUpdate = jest.fn();
  await expect(service.fetchBettingData(onBackgroundUpdate, 'current')).resolves.toEqual([{ id: 1, week: 1 }]);
  await flush();
  expect(onBackgroundUpdate).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ betType: 'Podium' })]));
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

// Auto-refresh re-reads the cache every few minutes: unchanged rows must keep their identity so
// React can skip re-rendering the dashboard and its charts.
test('reading the same cached download again returns the same rows object', async () => {
  const first = await service.fetchBettingData(undefined, 'current');
  const second = await service.fetchBettingData(undefined, 'current');
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(second).toBe(first);
});

test('a refresh that downloads unchanged rows keeps the rows object and moves the timestamp', async () => {
  const first = await service.fetchBettingData(undefined, 'current');
  const firstTimestamp = service.getLastFetchedTimestamp('current');
  jest.advanceTimersByTime(6 * 60 * 1000);
  const onBackgroundUpdate = jest.fn();
  await expect(service.fetchBettingData(onBackgroundUpdate, 'current')).resolves.toBe(first);
  await flush();
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(onBackgroundUpdate.mock.calls[0][0]).toBe(first);
  expect(service.getLastFetchedTimestamp('current')).toBeGreaterThan(firstTimestamp);
});

test('a refresh that downloads changed rows delivers the new rows', async () => {
  const first = await service.fetchBettingData(undefined, 'current');
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(`${CSV}\n2,8-14/5/2026,,Pole,Novibet,"10,00","3,00",Win,"20,00","125,00"`) }));
  jest.advanceTimersByTime(6 * 60 * 1000);
  const onBackgroundUpdate = jest.fn();
  await service.fetchBettingData(onBackgroundUpdate, 'current');
  await flush();
  const [refreshed] = onBackgroundUpdate.mock.calls[0];
  expect(refreshed).not.toBe(first);
  expect(refreshed).toHaveLength(3);
});
