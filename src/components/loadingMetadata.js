import { DATA_SOURCES, DEFAULT_DATA_SOURCE_ID } from '../services/bettingDataCore.mjs';

export const VIZ_OPTIONS = [
  { id: 'budget', name: 'Εξέλιξη Budget' },
  { id: 'weeklyProfit', name: 'Εβδομ. Κέρδη' },
  { id: 'winLossRatio', name: 'Νίκες/Ήττες' },
  { id: 'oddsDistribution', name: 'Αποδόσεις' },
  { id: 'profitByOdds', name: 'Κέρδος ανά απόδοση' },
  { id: 'evTracking', name: 'Αναμενόμενη αξία' },
  { id: 'kelly', name: 'Kelly' },
  { id: 'betSize', name: 'Ποντάρισμα' },
  { id: 'winRateByWeek', name: 'Ποσοστό νικών' },
  { id: 'weeklyROI', name: 'Εβδομ. ROI' },
  { id: 'cumulativeROI', name: 'Συνολ. ROI' },
  { id: 'compareWeeks', name: 'Σύγκριση' },
  { id: 'dataTable', name: 'Πίνακας' },
];

export { DATA_SOURCES };
export const getNumericParam = (params, key) => { const value = params.get(key); if (value == null || value === '') return null; const number = Number(value); return Number.isFinite(number) ? number : null; };
export const normaliseDataSourceId = value => Object.prototype.hasOwnProperty.call(DATA_SOURCES, value) ? value : DEFAULT_DATA_SOURCE_ID;
export const parseLoadingMetadata = search => { const params = new URLSearchParams(search); const viz = params.get('viz'); return { dataSource: normaliseDataSourceId(params.get('season')), weekFrom: getNumericParam(params, 'from'), weekTo: getNumericParam(params, 'to'), highlightedWeek: getNumericParam(params, 'week'), cmpWeekA: getNumericParam(params, 'cmpA'), cmpWeekB: getNumericParam(params, 'cmpB'), selectedViz: VIZ_OPTIONS.some(option => option.id === viz) ? viz : 'budget' }; };
export const rendererTitles = { budget: 'Εξέλιξη Budget', weeklyProfit: 'Κέρδη/Ζημίες ανά Εβδομάδα', winLossRatio: 'Νίκες/Ήττες', oddsDistribution: 'Κατανομή Αποδόσεων', profitByOdds: 'Κέρδος/Ζημία ανά απόδοση', evTracking: 'Αναμενόμενη αξία', kelly: 'Kelly Criterion — Προτεινόμενο Ποντάρισμα', betSize: 'Ανάλυση Ποντάρισματος', winRateByWeek: 'Ποσοστό νικών ανά εβδομάδα', weeklyROI: 'Εβδομαδιαίο ROI', cumulativeROI: 'Συνολικό ROI', compareWeeks: 'Σύγκριση Εβδομάδων', dataTable: 'Πίνακας' };

/** Dashboard scope label: every week, or the from–to range with open ends filled in. */
export const weekRangeLabel = (weekFrom, weekTo, allWeeks = []) => (weekFrom == null && weekTo == null ? 'Όλες οι εβδομάδες' : `Εβδ. ${weekFrom ?? 1}–${weekTo ?? allWeeks[allWeeks.length - 1] ?? ''}`);

/** Article embed scope line: season · range · highlighted week (or every week). */
export const articleScope = ({ dataSource, weekFrom, weekTo, highlightedWeek }) => {
  const parts = [DATA_SOURCES[dataSource]?.label || dataSource];
  if (weekFrom != null || weekTo != null) parts.push(weekFrom != null && weekTo != null ? `Εβδ. ${weekFrom}–${weekTo}` : weekFrom != null ? `Από εβδ. ${weekFrom}` : `Έως εβδ. ${weekTo}`);
  if (highlightedWeek != null) parts.push(`Εβδ. ${highlightedWeek}`);
  if (weekFrom == null && weekTo == null && highlightedWeek == null) parts.push('Όλες οι εβδομάδες');
  return parts.join(' · ');
};
