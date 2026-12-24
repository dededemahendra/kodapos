import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import {
  ArrowUpDown,
  BadgePercent,
  BarChart3,
  BookOpen,
  Boxes,
  Calculator,
  CalendarClock,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Clock,
  Coffee,
  ConciergeBell,
  CreditCard,
  Gift,
  Grid3x3,
  HelpCircle,
  History,
  IdCard,
  LayoutDashboard,
  LayoutList,
  MessageCircle,
  NotebookText,
  Package,
  Percent,
  Plug,
  Printer,
  Receipt,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  SlidersVertical,
  Store,
  Tags,
  Trash2,
  TrendingUp,
  Truck,
  UserRound,
  Users,
  UsersRound,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { Permission } from '~/lib/permissions';

export type SidebarNavItem = {
  title: MessageDescriptor;
  path?: string;
  icon?: ReactNode;
  isActive?: boolean;
  subItems?: SidebarNavItem[];
  /** The sidebar shows one link to here; `subItems` still feed search and titles. */
  opensAt?: string;
  requires?: Permission | 'owner' | 'platformAdmin';
};

export type SidebarNavGroup = {
  label?: MessageDescriptor;
  items: SidebarNavItem[];
};

// kodapos POS navigation. Paths map to real /_pos routes; sub-pages still in
// progress render a ComingSoon placeholder (see the stub route files).
export const navGroups: SidebarNavGroup[] = [
  {
    label: msg`Operasional`,
    items: [
      {
        title: msg`Dasbor`,
        path: '/dashboard',
        icon: <LayoutDashboard />,
        requires: 'canViewReports',
      },
      { title: msg`Kasir`, path: '/sale', icon: <Calculator /> },
      { title: msg`Meja`, path: '/tables', icon: <Grid3x3 /> },
      { title: msg`Pesanan Masuk`, path: '/self-orders', icon: <ConciergeBell /> },
      { title: msg`Reservasi`, path: '/reservations', icon: <CalendarClock /> },
      { title: msg`Dapur`, path: '/kitchen', icon: <ChefHat /> },
      { title: msg`Jam Kerja`, path: '/time-clock', icon: <Clock /> },
      { title: msg`Riwayat`, path: '/history', icon: <History /> },
      { title: msg`Shift`, path: '/shifts', icon: <Clock />, requires: 'canViewReports' },
    ],
  },
  {
    label: msg`Katalog`,
    items: [
      {
        title: msg`Menu`,
        icon: <UtensilsCrossed />,
        requires: 'canEditMenu',
        subItems: [
          { title: msg`Item Menu`, path: '/menu', icon: <Utensils /> },
          { title: msg`Kategori`, path: '/menu/categories', icon: <Tags /> },
          { title: msg`Modifier`, path: '/menu/modifiers', icon: <SlidersHorizontal /> },
        ],
      },
      { title: msg`Resep`, path: '/recipes', icon: <NotebookText />, requires: 'canEditMenu' },
      {
        title: msg`Inventaris`,
        icon: <Package />,
        requires: 'canEditMenu',
        subItems: [
          { title: msg`Stok`, path: '/inventory', icon: <Boxes /> },
          { title: msg`Penyesuaian`, path: '/inventory/adjustments', icon: <ArrowUpDown /> },
          { title: msg`Limbah`, path: '/inventory/waste', icon: <Trash2 /> },
          { title: msg`Pembelian`, path: '/inventory/purchases', icon: <ShoppingCart /> },
          {
            title: msg`Pesanan Beli`,
            path: '/inventory/purchase-orders',
            icon: <ClipboardList />,
            requires: 'canEditMenu',
          },
          { title: msg`Pemasok`, path: '/suppliers', icon: <Truck /> },
        ],
      },
      { title: msg`Promo`, path: '/promos', icon: <BadgePercent />, requires: 'canEditMenu' },
      { title: msg`Kartu Hadiah`, path: '/gift-cards', icon: <Gift />, requires: 'canEditMenu' },
    ],
  },
  {
    label: msg`Laporan`,
    items: [
      {
        title: msg`Asisten AI`,
        path: '/ai',
        icon: <MessageCircle />,
        requires: 'canViewReports',
      },
      { title: msg`Prediksi`, path: '/forecast', icon: <TrendingUp />, requires: 'canViewReports' },
      {
        title: msg`Laporan`,
        icon: <BarChart3 />,
        requires: 'canViewReports',
        opensAt: '/reports',
        subItems: [
          { title: msg`Ringkasan`, path: '/reports', icon: <LayoutList /> },
          { title: msg`Penjualan`, path: '/reports/sales', icon: <Receipt /> },
          { title: msg`Produk`, path: '/reports/products', icon: <Coffee /> },
          { title: msg`Kasir`, path: '/reports/cashiers', icon: <UserRound /> },
          { title: msg`Pembayaran`, path: '/reports/payments', icon: <CreditCard /> },
        ],
      },
    ],
  },
  {
    label: msg`Pelanggan`,
    items: [
      { title: msg`Pelanggan`, path: '/customers', icon: <Users /> },
      { title: msg`Loyalitas`, path: '/loyalty', icon: <Gift /> },
    ],
  },
  {
    label: msg`Akun`,
    items: [
      {
        title: msg`Pengaturan`,
        icon: <Settings />,
        opensAt: '/settings/general',
        // (no `requires` here — managers reach per-outlet settings; owner-only
        // sub-items are gated individually below)
        subItems: [
          { title: msg`Umum`, path: '/settings/general', icon: <SlidersVertical /> },
          { title: msg`Profil`, path: '/settings/profile', icon: <Store /> },
          { title: msg`Staf`, path: '/settings/staff', icon: <IdCard /> },
          { title: msg`Tim`, path: '/settings/members', icon: <UsersRound />, requires: 'owner' },
          { title: msg`Pajak & Pembayaran`, path: '/settings/tax', icon: <Percent /> },
          { title: msg`Struk & Printer`, path: '/settings/receipt', icon: <Printer /> },
          {
            title: msg`Integrasi`,
            path: '/settings/integrations',
            icon: <Plug />,
            requires: 'owner',
          },
        ],
      },
    ],
  },
];

// Footer help links shown above the copyright in the sidebar footer.
export const footerNavLinks: SidebarNavItem[] = [
  { title: msg`Pusat Bantuan`, path: '/help', icon: <HelpCircle /> },
  { title: msg`Dokumentasi`, path: '/docs', icon: <BookOpen /> },
];

export const navLinks: SidebarNavItem[] = [
  ...navGroups.flatMap((group) =>
    group.items.flatMap((item) => (item.subItems?.length ? [item, ...item.subItems] : [item]))
  ),
  ...footerNavLinks,
];
