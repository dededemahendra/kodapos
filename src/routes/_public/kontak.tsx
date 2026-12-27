import { createFileRoute, redirect } from '@tanstack/react-router';

/** Moved; see lib/moved-pages.ts. */
export const Route = createFileRoute('/_public/kontak')({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/contact${location.searchStr}`, statusCode: 301 });
  },
});
