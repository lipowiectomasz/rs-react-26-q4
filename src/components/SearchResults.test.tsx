import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SearchResults } from './SearchResults.tsx';
import type { SearchState, Units } from '../types.ts';

const paris = { name: 'Paris', latitude: 48.85, longitude: 2.35 };
const weather = { temperature: 12.5, code: 3, fetchedAt: 1000 };

function success(units: Units): SearchState {
  return { status: 'success', location: paris, weather, units };
}

function renderResults(state: SearchState) {
  render(<SearchResults state={state} isSaved={false} onSave={vi.fn()} />);
}

describe('SearchResults', () => {
  it('shows a hint before the first search', () => {
    renderResults({ status: 'idle' });
    expect(screen.getByText(/search for a city/iu)).toBeInTheDocument();
  });

  it('shows a loading status while fetching', () => {
    renderResults({ status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('shows the error message as an alert', () => {
    renderResults({ status: 'error', error: 'City "xyz" not found.' });
    expect(screen.getByRole('alert')).toHaveTextContent('City "xyz" not found.');
  });

  it('shows the city name as a heading', () => {
    renderResults(success('metric'));
    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
  });

  it('shows the temperature in °C for metric', () => {
    renderResults(success('metric'));
    expect(screen.getByText('12.5\u00B0C')).toBeInTheDocument();
  });

  it('shows the temperature in °F for imperial', () => {
    renderResults(success('imperial'));
    expect(screen.getByText('12.5\u00B0F')).toBeInTheDocument();
  });

  it('shows the weather description instead of the raw code', () => {
    renderResults(success('metric'));
    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });
});
