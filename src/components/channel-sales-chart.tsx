import { Trans, useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { LineChart } from '~/components/arc/line-chart/line-chart';
import { DashboardCard } from '~/components/dashboard-card';
import { CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { formatCount, formatDayKey } from '~/lib/formater';

export function ChannelSalesChart({ days }: { days: 7 | 30 | 90 }) {
  const { t } = useLingui();
  const data = useQuery(api.dashboard.paymentMethods, days === 7 ? {} : { days });

  return (
    <DashboardCard className="gap-0 md:col-span-2">
      <CardHeader className="gap-1">
        <CardTitle>
          <Trans>Metode pembayaran</Trans>
        </CardTitle>
        <CardDescription>
          <Trans>Jumlah transaksi per metode, {days} hari terakhir.</Trans>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LineChart
          label={t`Metode pembayaran`}
          // The legend takes a row, so the plot gives it up to match its neighbour.
          height={204}
          loading={data === undefined}
          emptyLabel={t`Belum ada data.`}
          hiddenLabel={t`Pilih metode untuk ditampilkan.`}
          categoryLabel={t`Tanggal`}
          series={[
            { key: 'cash', label: t`Tunai`, color: 'var(--chart-2)', area: false },
            { key: 'qris', label: t`QRIS`, color: 'var(--chart-1)' },
          ]}
          data={(data ?? []).map((r) => ({
            key: String(r.day),
            label: formatDayKey(r.day),
            axisLabel: formatDayKey(r.day),
            values: { cash: r.cash, qris: r.qris },
          }))}
          formatValue={(value) => formatCount(value)}
        />
      </CardContent>
    </DashboardCard>
  );
}
