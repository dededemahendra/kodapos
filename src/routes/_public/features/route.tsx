import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/features')({
  component: FeaturesLayout,
});

// Must literally render <Outlet /> — tests/routes/route-outlet.test.ts fails CI
// otherwise (see the /_pos/menu/modifiers bug it was written to catch).
function FeaturesLayout() {
  return <Outlet />;
}
