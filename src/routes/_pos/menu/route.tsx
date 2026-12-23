import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { RequirePermission } from '~/components/permission/require-permission';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';

export const Route = createFileRoute('/_pos/menu')({
  component: MenuLayout,
});

function MenuLayout() {
  return (
    <RequirePermission perm="canEditMenu">
      <div className="p-6">
        <nav className="mb-[8px] flex flex-wrap gap-[8px]">
          <Link
            to="/menu"
            className={pillClass}
            activeProps={{ className: pillActiveClass }}
            inactiveProps={{ className: pillIdleClass }}
            activeOptions={{ exact: true }}
          >
            <Trans>Items</Trans>
          </Link>
          <Link
            to="/menu/categories"
            className={pillClass}
            activeProps={{ className: pillActiveClass }}
            inactiveProps={{ className: pillIdleClass }}
          >
            <Trans>Kategori</Trans>
          </Link>
          <Link
            to="/menu/modifiers"
            className={pillClass}
            activeProps={{ className: pillActiveClass }}
            inactiveProps={{ className: pillIdleClass }}
          >
            <Trans>Grup Modifier</Trans>
          </Link>
          <Link
            to="/menu/price-categories"
            className={pillClass}
            activeProps={{ className: pillActiveClass }}
            inactiveProps={{ className: pillIdleClass }}
          >
            <Trans>Kategori Harga</Trans>
          </Link>
          <Link
            to="/menu/labels"
            className={pillClass}
            activeProps={{ className: pillActiveClass }}
            inactiveProps={{ className: pillIdleClass }}
          >
            <Trans>Label Barcode</Trans>
          </Link>
        </nav>
        <Outlet />
      </div>
    </RequirePermission>
  );
}
