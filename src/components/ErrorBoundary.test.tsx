import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ErrorBoundary, SectionBoundary } from './ErrorBoundary.tsx';
import { AppFallback } from './Fallbacks.tsx';

function Bomb({ explode }: { explode: boolean }) {
  if (explode) throw new Error('Boom');
  return <p>All good</p>;
}

function Harness() {
  const [explode, setExplode] = useState(true);
  return (
    <SectionBoundary onReset={() => setExplode(false)}>
      <Bomb explode={explode} />
    </SectionBoundary>
  );
}

function silenceConsoleError() {
  return vi.spyOn(console, 'error').mockImplementation(() => {});
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders its children when nothing throws', () => {
    render(
      <SectionBoundary>
        <Bomb explode={false} />
      </SectionBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('shows the fallback when a child throws during render', () => {
    silenceConsoleError();
    render(
      <SectionBoundary>
        <Bomb explode />
      </SectionBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong in this section.');
    expect(screen.queryByText('Boom')).not.toBeInTheDocument();
  });

  it('logs the caught error', () => {
    const errorSpy = silenceConsoleError();
    render(
      <SectionBoundary>
        <Bomb explode />
      </SectionBoundary>,
    );
    const logged = errorSpy.mock.calls.find((call) => call[0] === 'ErrorBoundary caught an error:');
    expect(logged?.[1]).toEqual(expect.objectContaining({ message: 'Boom' }));
    expect(logged?.[2]).toEqual(expect.any(String));
  });

  it('recovers when Try again is clicked', async () => {
    silenceConsoleError();
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the app fallback with a reload button', () => {
    silenceConsoleError();
    render(
      <ErrorBoundary fallback={() => <AppFallback />}>
        <Bomb explode />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
  });
});
