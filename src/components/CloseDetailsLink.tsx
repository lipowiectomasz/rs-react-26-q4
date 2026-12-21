import { Link, getRouteApi } from '@tanstack/react-router';

const listApi = getRouteApi('/characters');

export function CloseDetailsLink() {
  const { page, search } = listApi.useSearch();
  return (
    <Link to="/characters" search={{ page, search }}>
      Close
    </Link>
  );
}
