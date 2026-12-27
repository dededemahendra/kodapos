import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import { isDemoFrame } from '~/lib/demo/frame';

export const SIDEBAR_COOKIE_NAME = 'sidebar_state';

/** Open unless this device last left it closed. */
export function sidebarOpenFrom(value: string | undefined): boolean {
  return value !== 'false';
}

/** Whether the sidebar starts open, the same on the server and in the browser. */
export const firstSidebarOpen = createIsomorphicFn()
  .server((): boolean => sidebarOpenFrom(getCookie(SIDEBAR_COOKIE_NAME)))
  .client((): boolean => {
    // The sample app shares the visitor's cookies, but not their choices.
    if (isDemoFrame()) return true;
    const entry = document.cookie.split('; ').find((c) => c.startsWith(`${SIDEBAR_COOKIE_NAME}=`));
    return sidebarOpenFrom(entry?.slice(SIDEBAR_COOKIE_NAME.length + 1));
  });
