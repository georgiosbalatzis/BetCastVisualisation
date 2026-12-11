import React, { Profiler } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ResponsiveContainer } from 'recharts';
import BetCast from './BetCast';
import { ThemeProvider } from '../context/ThemeContext';

jest.mock('recharts', () => ({ ...jest.requireActual('recharts'), ResponsiveContainer: jest.fn(() => null) }));

const CSV = [
  'Εβδομάδα,Ημερομηνίες,Στοίχημα #,Τύπος Στοιχήματος,Εταιρία,Ποντάρισμα,Απόδοση,Αποτέλεσμα,Κέρδος/Ζημιά,Σωρευτικό Budget',
  '2,1-7/5/2026,,Νικητής αγώνα,Stoiximan,"10,00","2,50",Win,"15,00","115,00"',
  '3,8-14/5/2026,,Podium,Bwin,"10,00","1,80",Lose,"-10,00","105,00"',
].join('\n');
const flush = async () => { for (let i = 0; i < 50; i += 1) await Promise.resolve(); };

const mountCountingCommits = () => {
  const onRender = jest.fn();
  render(<Profiler id="dashboard" onRender={onRender}><ThemeProvider><BetCast /></ThemeProvider></Profiler>);
  return onRender;
};

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(CSV) }));
});

afterEach(() => {
  delete global.fetch;
  jest.restoreAllMocks();
});

test('mounting reads the URL state in the first render, with no follow-up render', () => {
  global.fetch = jest.fn(() => new Promise(() => {})); // own season: this request never settles
  window.history.replaceState(null, '', '/?viz=compareWeeks&season=lastYear&cmpA=2&cmpB=3');
  const onRender = mountCountingCommits();
  expect(onRender).toHaveBeenCalledTimes(1);
  expect(window.location.search).toBe('?viz=compareWeeks&season=lastYear&cmpA=2&cmpB=3');
});

// React may call BetCast once more before it bails out on unchanged state; what matters is that
// nothing below it (the chart) renders again.
test('a refresh that finds the cached rows unchanged does not re-render the chart', async () => {
  window.history.replaceState(null, '', '/');
  render(<ThemeProvider><BetCast /></ThemeProvider>);
  await waitFor(() => expect(ResponsiveContainer).toHaveBeenCalled()); // charts render only with data
  await act(flush);
  ResponsiveContainer.mockClear();
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
    await flush();
  });
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(ResponsiveContainer).not.toHaveBeenCalled();
});

test('an update that only concerns the page around the chart (share feedback) does not re-render the chart', async () => {
  window.history.replaceState(null, '', '/');
  const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: jest.fn(() => Promise.resolve()) } });
  try {
    render(<ThemeProvider><BetCast /></ThemeProvider>);
    await waitFor(() => expect(ResponsiveContainer).toHaveBeenCalled()); // charts render only with data
    await act(flush);
    ResponsiveContainer.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Link' }));
    expect(await screen.findByText('Το link αντιγράφηκε.')).toBeInTheDocument();
    expect(ResponsiveContainer).not.toHaveBeenCalled();
  } finally {
    if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
    else delete navigator.clipboard;
  }
});
