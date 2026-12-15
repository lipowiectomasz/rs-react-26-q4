export function SectionFallback({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <p>Something went wrong in this section.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}

export function AppFallback() {
  return (
    <div role="alert">
      <p>Something went wrong.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload page
      </button>
    </div>
  );
}
