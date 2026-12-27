import { createFileRoute, redirect } from '@tanstack/react-router';

/** Moved; see lib/moved-pages.ts. */
export const Route = createFileRoute('/_public/harga')({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/pricing${location.searchStr}`, statusCode: 301 });
  },
});
