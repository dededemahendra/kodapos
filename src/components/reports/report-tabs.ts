import { msg } from '@lingui/core/macro';

/** Every report, in tab order. The panel's title bar reads its names from here too. */
export const REPORT_TABS = [
  { to: '/reports', group: 'sales', label: msg`Ringkasan` },
  { to: '/reports/sales', group: 'sales', label: msg`Penjualan` },
  { to: '/reports/products', group: 'sales', label: msg`Produk` },
  { to: '/reports/margin', group: 'money', label: msg`Margin` },
  { to: '/reports/profit-loss', group: 'money', label: msg`Laba/Rugi` },
  { to: '/reports/payments', group: 'sales', label: msg`Pembayaran` },
  { to: '/reports/cashiers', group: 'sales', label: msg`Kasir` },
  { to: '/reports/orders', group: 'sales', label: msg`Pesanan` },
  { to: '/reports/reconciliation', group: 'sales', label: msg`Rekonsiliasi` },
  { to: '/reports/expenses', group: 'money', label: msg`Pengeluaran` },
  { to: '/reports/other-income', group: 'money', label: msg`Pendapatan Lain` },
  { to: '/reports/export', group: 'money', label: msg`Ekspor Akuntansi` },
] as const;
