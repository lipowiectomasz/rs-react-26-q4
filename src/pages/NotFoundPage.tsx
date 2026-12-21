import { Link } from '@tanstack/react-router';

export const NotFoundPage = () => (
  <section aria-labelledby="not-found-heading">
    <h2 id="not-found-heading">Not found</h2>
    <p>The page you are looking for doesn&apos;t exist.</p>
    <Link to="/characters" search={{ page: 1 }}>
      Back to the character list
    </Link>
  </section>
);
