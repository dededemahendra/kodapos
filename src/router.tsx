import { createRouter } from '@tanstack/react-router';
import { demoAllows, isDemoFrame } from './lib/demo/frame';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    scrollToTopSelectors: ['[data-app-scroll]'],
  });
  // On a feature page the app shows only the screen that page is about.
  if (isDemoFrame()) {
    router.history.block({
      blockerFn: ({ nextLocation }) => !demoAllows(nextLocation.pathname),
      enableBeforeUnload: false,
    });
  }
  return router;
}

declare module '@tanstack/react-start' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
