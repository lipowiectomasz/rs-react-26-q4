import { getRouteApi } from '@tanstack/react-router';
import { CloseDetailsLink } from '../components/CloseDetailsLink.tsx';

const detailApi = getRouteApi('/characters/$id');

export function Details() {
  const character = detailApi.useLoaderData();
  return (
    <section aria-labelledby="detail-heading">
      <h2 id="detail-heading">{character.name}</h2>
      <img src={character.image} alt={character.name} width={150} height={150} />
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin}</dd>
        <dt>Location</dt>
        <dd>{character.location}</dd>
      </dl>
      <CloseDetailsLink />
    </section>
  );
}
