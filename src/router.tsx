import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    scrollToTopSelectors: ['[data-app-scroll]'],
  });
}

declare module '@tanstack/react-start' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
