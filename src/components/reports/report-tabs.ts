import { msg } from '@lingui/core/macro';

/** Every report, in tab order. The panel's title bar reads its names from here too. */
export const REPORT_TABS = [
  { to: '/reports', label: msg`Ringkasan` },
  { to: '/reports/sales', label: msg`Penjualan` },
  { to: '/reports/products', label: msg`Produk` },
  { to: '/reports/margin', label: msg`Margin` },
  { to: '/reports/profit-loss', label: msg`Laba/Rugi` },
  { to: '/reports/payments', label: msg`Pembayaran` },
  { to: '/reports/cashiers', label: msg`Kasir` },
  { to: '/reports/orders', label: msg`Pesanan` },
  { to: '/reports/reconciliation', label: msg`Rekonsiliasi` },
  { to: '/reports/expenses', label: msg`Pengeluaran` },
  { to: '/reports/other-income', label: msg`Pendapatan Lain` },
  { to: '/reports/export', label: msg`Ekspor Akuntansi` },
] as const;
