import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  type RouterHistory,
} from '@tanstack/react-router';
import Layout from '../layouts/Layout.tsx';
import NotFoundPage from '../pages/NotFoundPage.tsx';
import List from '../pages/List.tsx';
import About from '../pages/About.tsx';
import Detail from '../pages/Details.tsx';

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFoundPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/characters' });
  },
});

const listRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/characters',
  component: List,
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
  component: Detail,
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

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, history });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
