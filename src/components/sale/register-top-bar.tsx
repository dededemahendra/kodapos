import { Trans, useLingui } from '@lingui/react/macro';
import { Link, useRouterState } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import {
  AlertTriangle,
  ChefHat,
  Clock,
  History,
  LayoutGrid,
  Monitor,
  PackageSearch,
  Users,
} from 'lucide-react';
import { NavUser } from '~/components/nav-user';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { usePermissions } from '~/lib/permissions';
import { useBoolPreference } from '~/lib/preferences';
import { OfflineBanner } from './offline-banner';

export function RegisterTopBar() {
  const { t } = useLingui();
  const cafe = useQuery(api.cafes.myCafe, {});
  const { isOwner } = usePermissions();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const selfOrders = useQuery(api.selfOrders.queue);
  const pendingCount = selfOrders?.length ?? 0;
  // Low-stock warning indicator, opt-out via Settings → Notifikasi.
  const [lowStockAlerts] = useBoolPreference('lowStockAlerts', true);
  const lowStock = useQuery(api.dashboard.lowStock, lowStockAlerts ? {} : 'skip');
  const lowStockCount = lowStock?.count ?? 0;

  const isActive = (to: string) => path === to || path.startsWith(`${to}/`);

  return (
    <>
      {/* Sits under the bar rather than inside it: every operational screen
          (register, tables, kitchen, incoming orders) shares this chrome, and
          the outage affects all of them. Renders nothing while online. */}
      <header className="[&_a]:rounded-full [&_button]:rounded-full sticky top-0 z-50 flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-background px-2 md:px-4 max-md:[&_a]:px-2 max-md:[&_button]:px-2">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto md:gap-2">
          {cafe?.name && (
            <Link
              to="/dashboard"
              title={t`Buka dasbor`}
              className="hidden text-sm font-semibold sm:inline hover:text-heading"
            >
              {cafe.name}
            </Link>
          )}
          <Button asChild size="sm" variant={isActive('/tables') ? 'secondary' : 'ghost'}>
            <Link to="/tables">
              <LayoutGrid className="shrink-0" />
              <span className="hidden md:inline">
                <Trans>Meja</Trans>
              </span>
            </Link>
          </Button>
          <Button asChild size="sm" variant={isActive('/self-orders') ? 'secondary' : 'ghost'}>
            <Link to="/self-orders">
              <Users className="shrink-0" />
              <span className="hidden md:inline">
                <Trans>Pesanan Masuk</Trans>
              </span>
              {pendingCount > 0 ? (
                <Badge variant="destructive" className="ml-1">
                  {pendingCount}
                </Badge>
              ) : null}
            </Link>
          </Button>
          <Button asChild size="sm" variant={isActive('/kitchen') ? 'secondary' : 'ghost'}>
            <Link to="/kitchen">
              <ChefHat className="shrink-0" />
              <span className="hidden md:inline">
                <Trans>Dapur</Trans>
              </span>
            </Link>
          </Button>
          <Button asChild size="sm" variant={isActive('/history') ? 'secondary' : 'ghost'}>
            <Link to="/history">
              <History className="shrink-0" />
              <span className="hidden md:inline">
                <Trans>Riwayat</Trans>
              </span>
            </Link>
          </Button>
        </div>
        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          {lowStockAlerts && lowStockCount > 0 ? (
            <Button asChild size="sm" variant="ghost" className="text-warning hover:text-warning">
              <Link to="/inventory">
                <AlertTriangle className="shrink-0" />
                <span className="hidden md:inline">
                  <Trans>Stok rendah</Trans>
                </span>
                <Badge variant="destructive" className="ml-1">
                  {lowStockCount}
                </Badge>
              </Link>
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => window.open('/display', 'kodaposCustomerDisplay')}
            aria-label={t`Layar pelanggan`}
          >
            <Monitor className="shrink-0" />
            <span className="hidden lg:inline">
              <Trans>Layar pelanggan</Trans>
            </span>
          </Button>
          <Button asChild size="sm" variant={isActive('/shift') ? 'secondary' : 'ghost'}>
            <Link to="/shift/close">
              <Clock className="shrink-0" />
              <span className="hidden lg:inline">
                <Trans>Shift</Trans>
              </span>
            </Link>
          </Button>
          {isOwner && (
            <Button asChild size="sm" variant={isActive('/dashboard') ? 'secondary' : 'ghost'}>
              <Link to="/dashboard">
                <PackageSearch className="shrink-0" />
                <span className="hidden lg:inline">
                  <Trans>Admin</Trans>
                </span>
              </Link>
            </Button>
          )}
          <NavUser />
        </div>
      </header>
      <OfflineBanner />
    </>
  );
}
