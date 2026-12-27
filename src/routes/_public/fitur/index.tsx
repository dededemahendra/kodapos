import { createFileRoute, redirect } from '@tanstack/react-router';

/** Moved; see lib/moved-pages.ts. */
export const Route = createFileRoute('/_public/fitur/')({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/features${location.searchStr}`, statusCode: 301 });
  },
});
