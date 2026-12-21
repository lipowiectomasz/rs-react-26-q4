import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  notFound,
  type RouterHistory,
} from '@tanstack/react-router';
import { Layout } from '../layouts/Layout.tsx';
import { NotFoundPage } from '../pages/NotFoundPage.tsx';
import { List } from '../pages/List.tsx';
import { About } from '../pages/About.tsx';
import { Details } from '../pages/Details.tsx';
import { validateCharacterSearch } from '../search/characterSearch.ts';
import { ListError, ListPending } from '../pages/ListStates.tsx';
import { fetchCharacter, fetchCharacters } from '../api/characters.ts';
import { DetailError, DetailNotFound, DetailPending } from '../pages/DetailStates.tsx';

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFoundPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/characters', search: { page: 1 } });
  },
});

const listRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/characters',
  component: List,
  validateSearch: validateCharacterSearch,
  loaderDeps: ({ search }) => ({ page: search.page, search: search.search }),
  loader: ({ deps, abortController }) => fetchCharacters(deps, abortController.signal),
  pendingComponent: ListPending,
  errorComponent: ListError,
  pendingMs: 200,
  pendingMinMs: 400,
  staleTime: 30_000,
});

const detailRoute = createRoute({
  getParentRoute: () => listRoute,
  path: '$id',
  params: {
    parse: ({ id }) => {
      if (!/^\d+$/u.test(id)) return false;

      const characterId = Number(id);
      if (!Number.isSafeInteger(characterId) || characterId < 1) return false;

      return { id: characterId };
    },
    stringify: ({ id }) => ({
      id: String(id),
    }),
  },
  loader: async ({ params, abortController }) => {
    const character = await fetchCharacter(params.id, abortController.signal);
    if (!character) throw notFound();
    return character;
  },
  pendingComponent: DetailPending,
  errorComponent: DetailError,
  notFoundComponent: DetailNotFound,
  pendingMs: 200,
  pendingMinMs: 400,
  component: Details,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: About,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  listRoute.addChildren([detailRoute]),
  aboutRoute,
]);

export function createAppRouter(
  history?: RouterHistory,
  options: { defaultPendingMs?: number } = {},
) {
  return createRouter({ routeTree, history, ...options });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
