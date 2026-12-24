import { useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { MetricCard } from '~/components/arc/metric-card/metric-card';
import { Skeleton } from '~/components/ui/skeleton';

/** '+12,5%' or '−94,7%'. The sign is what colours the badge. */
function change(pct: number) {
  const size = Math.abs(pct).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  return `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${size}%`;
}

export function DashboardStats() {
  const { t } = useLingui();
  const data = useQuery(api.dashboard.kpis, {});

  if (data === undefined) {
    return ['revenue', 'orders', 'average', 'items'].map((key) => (
      <Skeleton key={key} className="h-[140px] rounded-[8px]" />
    ));
  }

  const tiles = [
    {
      label: t`Pendapatan hari ini`,
      value: data.revenueIDR,
      delta: data.revenueDeltaPct,
      prefix: 'Rp\u00a0',
    },
    { label: t`Transaksi`, value: data.orders, delta: data.ordersDeltaPct },
    {
      label: t`Rata-rata transaksi`,
      value: data.avgOrderIDR,
      delta: data.avgOrderDeltaPct,
      prefix: 'Rp\u00a0',
    },
    { label: t`Item terjual`, value: data.itemsSold, delta: data.itemsSoldDeltaPct },
  ];

  return tiles.map((tile) => (
    <MetricCard
      key={tile.label}
      label={tile.label}
      value={Math.round(tile.value)}
      {...(tile.prefix ? { prefix: tile.prefix } : {})}
      locale="id-ID"
      context={t`vs kemarin`}
      change={change(tile.delta)}
    />
  ));
}
