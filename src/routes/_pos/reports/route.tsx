import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { RequirePermission } from '~/components/permission/require-permission';
import { RangePicker } from '~/components/reports/range-picker';
import {
  parseReportSearch,
  type ReportSearch,
  useReportRange,
} from '~/components/reports/use-report-range';
import { PageHeader } from '~/components/ui/page-header';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';

export const Route = createFileRoute('/_pos/reports')({
  validateSearch: parseReportSearch,
  component: ReportsLayout,
});

const TABS = [
  { to: '/reports', label: <Trans>Ringkasan</Trans> },
  { to: '/reports/sales', label: <Trans>Penjualan</Trans> },
  { to: '/reports/products', label: <Trans>Produk</Trans> },
  { to: '/reports/margin', label: <Trans>Margin</Trans> },
  { to: '/reports/profit-loss', label: <Trans>Laba/Rugi</Trans> },
  { to: '/reports/payments', label: <Trans>Pembayaran</Trans> },
  { to: '/reports/cashiers', label: <Trans>Kasir</Trans> },
  { to: '/reports/orders', label: <Trans>Pesanan</Trans> },
  { to: '/reports/reconciliation', label: <Trans>Rekonsiliasi</Trans> },
  { to: '/reports/expenses', label: <Trans>Pengeluaran</Trans> },
  { to: '/reports/other-income', label: <Trans>Pendapatan Lain</Trans> },
  { to: '/reports/export', label: <Trans>Ekspor Akuntansi</Trans> },
] as const;

function ReportsLayout() {
  const { search, setPreset, setCustom } = useReportRange();
  return (
    <RequirePermission perm="canViewReports">
      <main className="p-6">
        <PageHeader title={<Trans>Laporan</Trans>} />
        <div className="mt-2">
          <RangePicker search={search} setPreset={setPreset} setCustom={setCustom} />
        </div>
        <nav className="mt-[8px] mb-[8px] flex flex-wrap gap-[8px]">
          {TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              // TanStack merges sibling-route search into an all-optional type;
              // validateSearch guarantees prev is already a valid ReportSearch.
              search={(prev) => prev as ReportSearch}
              activeOptions={{ exact: t.to === '/reports' }}
              className={pillClass}
              activeProps={{ className: pillActiveClass }}
              inactiveProps={{ className: pillIdleClass }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="mt-4">
          <Outlet />
        </div>
      </main>
    </RequirePermission>
  );
}
