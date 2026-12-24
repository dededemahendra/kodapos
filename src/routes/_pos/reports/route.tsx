import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute, Link, Outlet, useLocation } from '@tanstack/react-router';
import { RequirePermission } from '~/components/permission/require-permission';
import { RangePicker } from '~/components/reports/range-picker';
import { REPORT_TABS } from '~/components/reports/report-tabs';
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

function ReportsLayout() {
  const { t } = useLingui();
  const { search, setPreset, setCustom } = useReportRange();
  // Reconciliation is outstanding work, not a period, so the dates change nothing there.
  const dated = useLocation().pathname !== '/reports/reconciliation';
  return (
    <RequirePermission perm="canViewReports">
      <main className="p-6">
        <PageHeader title={<Trans>Laporan</Trans>} />
        <nav data-app-list className="mt-2 flex flex-wrap gap-[8px]">
          {REPORT_TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              // TanStack merges sibling-route search into an all-optional type;
              // validateSearch guarantees prev is already a valid ReportSearch.
              search={(prev) => prev as ReportSearch}
              activeOptions={{ exact: tab.to === '/reports' }}
              className={pillClass}
              activeProps={{ className: pillActiveClass }}
              inactiveProps={{ className: pillIdleClass }}
            >
              {t(tab.label)}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            {dated ? (
              <RangePicker search={search} setPreset={setPreset} setCustom={setCustom} />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div id="report-actions" className="contents" />
            <div id="table-tools" />
          </div>
        </div>
        <div className="mt-4">
          <Outlet />
        </div>
      </main>
    </RequirePermission>
  );
}
