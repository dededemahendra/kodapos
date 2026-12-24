import { Trans, useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { LineChart } from '~/components/arc/line-chart/line-chart';
import { DashboardCard } from '~/components/dashboard-card';
import { CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { formatDayKey, formatIDR, formatIDRCompact } from '~/lib/formater';

export function NetRevenueChart({ days }: { days: 7 | 30 | 90 }) {
  const { t } = useLingui();
  const data = useQuery(api.dashboard.revenueDaily, days === 7 ? {} : { days });
  const total = data?.reduce((sum, r) => sum + r.revenueIDR, 0);

  return (
    <DashboardCard className="gap-0 md:col-span-2">
      <CardHeader className="gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <CardTitle>
            <Trans>Pendapatan</Trans>
          </CardTitle>
          {total !== undefined ? (
            <span className="font-medium text-sm tabular-nums">{formatIDR(total)}</span>
          ) : null}
        </div>
        <CardDescription>
          <Trans>Pendapatan harian, {days} hari terakhir.</Trans>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LineChart
          label={t`Pendapatan`}
          height={240}
          loading={data === undefined}
          emptyLabel={t`Belum ada data.`}
          categoryLabel={t`Tanggal`}
          series={[{ key: 'revenue', label: t`Pendapatan`, color: 'var(--chart-1)' }]}
          data={(data ?? []).map((r) => ({
            key: String(r.day),
            label: formatDayKey(r.day),
            axisLabel: formatDayKey(r.day),
            values: { revenue: r.revenueIDR },
          }))}
          formatValue={(value) => formatIDR(Math.round(value))}
          formatTick={(value) => formatIDRCompact(value)}
        />
      </CardContent>
    </DashboardCard>
  );
}
