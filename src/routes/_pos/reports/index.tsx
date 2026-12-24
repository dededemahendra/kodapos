import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { BarChart3 } from 'lucide-react';
import { ReportStats } from '~/components/reports/report-ui';
import { useReportRange } from '~/components/reports/use-report-range';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { StatCardsSkeleton } from '~/components/ui/loading-skeletons';
import { formatIDR } from '~/lib/money';

export const Route = createFileRoute('/_pos/reports/')({
  component: OverviewReport,
});

function OverviewReport() {
  const { range } = useReportRange();
  const data = useQuery(api.reports.overview, { range });
  if (data === undefined) {
    return <StatCardsSkeleton count={4} />;
  }
  if (data.orders === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BarChart3 />
          </EmptyMedia>
          <EmptyTitle>
            <Trans>Belum ada data pada rentang ini.</Trans>
          </EmptyTitle>
          <EmptyDescription>
            <Trans>Data akan muncul setelah ada penjualan pada rentang ini.</Trans>
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ReportStats
      items={[
        { key: 'revenue', label: <Trans>Pendapatan</Trans>, value: formatIDR(data.revenueIDR) },
        { key: 'orders', label: <Trans>Transaksi</Trans>, value: data.orders },
        { key: 'aov', label: <Trans>Rata-rata/transaksi</Trans>, value: formatIDR(data.aovIDR) },
        { key: 'items', label: <Trans>Item terjual</Trans>, value: data.itemsSold },
      ]}
    />
  );
}
