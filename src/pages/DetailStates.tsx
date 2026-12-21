import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { CloseDetailsLink } from '../components/CloseDetailsLink.tsx';

export function DetailPending() {
  return <output>Loading details…</output>;
}

export function DetailNotFound() {
  return (
    <section aria-labelledby="detail-heading">
      <h2 id="detail-heading">Character not found</h2>
      <CloseDetailsLink />
    </section>
  );
}

export function DetailError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  return (
    <div role="alert">
      <p>{message}</p>
      <button type="button" onClick={() => void router.invalidate()}>
        Try again
      </button>
      <CloseDetailsLink />
    </div>
  );
}
