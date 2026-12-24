import { Trans } from '@lingui/react/macro';
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { RequirePermission } from '~/components/permission/require-permission';
import { RangePicker } from '~/components/reports/range-picker';
import { ReportPicker } from '~/components/reports/report-picker';
import {
  parseReportSearch,
  type ReportSearch,
  useReportRange,
} from '~/components/reports/use-report-range';
import { PageHeader } from '~/components/ui/page-header';

export const Route = createFileRoute('/_pos/reports')({
  validateSearch: parseReportSearch,
  component: ReportsLayout,
});

function ReportsLayout() {
  const { search, setPreset, setCustom } = useReportRange();
  // Reconciliation is outstanding work, not a period, so the dates change nothing there.
  const dated = useLocation().pathname !== '/reports/reconciliation';
  return (
    <RequirePermission perm="canViewReports">
      <main className="p-6">
        <PageHeader title={<Trans>Laporan</Trans>} />
        <div data-app-list className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ReportPicker />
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
