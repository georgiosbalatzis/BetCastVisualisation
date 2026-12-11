// Before the lazy dashboard chunk arrives, App shows a fallback; for article embeds it must use
// the same title and scope rules as the dashboard, so nothing changes when the chunk replaces it.
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./components/BetCast', () => () => <main data-testid="betcast" />);

test('article fallback normalises an unknown view and season the way the dashboard does', async () => {
  window.history.replaceState(null, '', '/?embed=1&presentation=article&viz=nope&season=bogus&from=3&to=5&theme=dark');
  render(<App />);
  expect(screen.queryByTestId('betcast')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Εξέλιξη Budget');
  expect(screen.getByText('Φέτος · Εβδ. 3–5')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Άνοιγμα BetCast ↗' })).toHaveAttribute('href', '/?viz=nope&season=bogus&from=3&to=5');
  expect(await screen.findByTestId('betcast')).toBeInTheDocument(); // the dashboard then replaces the fallback
});
