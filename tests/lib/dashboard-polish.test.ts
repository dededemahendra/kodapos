import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('dashboard', () => {
  it('shows the four figures as metric cards, in rupiah where it is money', () => {
    const stats = read('components/stats.tsx');
    expect(stats).toContain("from '~/components/arc/metric-card/metric-card'");
    expect(stats).toContain("prefix: 'Rp\\u00a0'");
    expect(stats).toContain('locale="id-ID"');
  });

  it('draws both charts with the new line chart', () => {
    for (const file of ['net-revenue-chart', 'channel-sales-chart']) {
      const chart = read(`components/${file}.tsx`);
      expect(chart, file).toContain("from '~/components/arc/line-chart/line-chart'");
      expect(chart, file).not.toContain('recharts');
      expect(chart, file).not.toContain('<Delta');
    }
  });

  it('gives the new components our colours', () => {
    expect(read('components/dashboard.tsx')).toContain('data-arc');
    const css = read('styles/globals.css');
    expect(css).toMatch(/\[data-arc\] \{[^}]*--surface: var\(--card\)/);
    expect(css).toContain('[data-arc] .v2-badge');
  });

  it('keeps stock quantities short and names visible', () => {
    const stock = read('components/billing-health.tsx');
    expect(stock).toContain('maximumFractionDigits: 2');
    expect(stock).toContain('min-w-0 flex-1 truncate');
  });

  it('does not cut off activity titles or fade out transactions', () => {
    expect(read('components/dashboard-activity.tsx')).not.toContain('line-clamp-1');
    expect(read('components/dashboard-invoices.tsx')).not.toContain('mask-');
  });
});

describe('dashboard range', () => {
  it('offers today, 7, 30 and 90 days, and passes the choice to the figures and charts', () => {
    const page = read('components/dashboard.tsx');
    for (const value of ['1', '7', '30', '90']) {
      expect(page).toContain(`<SelectItem value="${value}">`);
    }
    expect(page).toContain('<DashboardStats days={days} />');
    expect(page).toContain('<NetRevenueChart days={chartDays} />');
    expect(page).toContain('<ChannelSalesChart days={chartDays} />');
  });
});
