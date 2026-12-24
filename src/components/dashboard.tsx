import { Trans, useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { AiInsights } from '~/components/ai-insights';
import { BillingHealth } from '~/components/billing-health';
import { ChannelSalesChart } from '~/components/channel-sales-chart';
import { DashboardActivity } from '~/components/dashboard-activity';
import { DashboardInvoices } from '~/components/dashboard-invoices';
import { NetRevenueChart } from '~/components/net-revenue-chart';
import { DashboardStats } from '~/components/stats';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import type { RangeDays } from '~/lib/dashboard-range';

export function Dashboard() {
  const { t } = useLingui();
  const [days, setDays] = useState<RangeDays>(1);
  // One day is no line to draw, so the charts keep a week while the figures show today.
  const chartDays = days === 1 ? 7 : days;

  return (
    <div data-arc className="space-y-4 p-4">
      <Select value={String(days)} onValueChange={(value) => setDays(Number(value) as RangeDays)}>
        <SelectTrigger className="w-[180px]" aria-label={t`Rentang tanggal`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">
            <Trans>Hari ini</Trans>
          </SelectItem>
          <SelectItem value="7">
            <Trans>7 hari terakhir</Trans>
          </SelectItem>
          <SelectItem value="30">
            <Trans>30 hari terakhir</Trans>
          </SelectItem>
          <SelectItem value="90">
            <Trans>90 hari terakhir</Trans>
          </SelectItem>
        </SelectContent>
      </Select>
      <AiInsights />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <DashboardStats days={days} />
        <NetRevenueChart days={chartDays} />
        <ChannelSalesChart days={chartDays} />
        <DashboardInvoices />
        <BillingHealth />
        <DashboardActivity />
      </div>
    </div>
  );
}
