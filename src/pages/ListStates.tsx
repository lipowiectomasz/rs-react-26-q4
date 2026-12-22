import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';

export function ListPending() {
  return <output>Loading characters…</output>;
}

export function ListError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  return (
    <div role="alert">
      <p>{message}</p>
      <button type="button" onClick={() => void router.invalidate()}>
        Try again
      </button>
    </div>
  );
}
