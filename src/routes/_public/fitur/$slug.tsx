import { createFileRoute, redirect } from '@tanstack/react-router';
import { movedFeaturePath } from '~/lib/moved-pages';

/** Moved; see lib/moved-pages.ts. */
export const Route = createFileRoute('/_public/fitur/$slug')({
  beforeLoad: ({ params, location }) => {
    throw redirect({
      href: `${movedFeaturePath(params.slug)}${location.searchStr}`,
      statusCode: 301,
    });
  },
});
