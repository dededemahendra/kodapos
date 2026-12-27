import { Trans, useLingui } from '@lingui/react/macro';
import type { Doc } from 'convex/_generated/dataModel';
import {
  AlertTriangle,
  ChefHat,
  ChevronDown,
  Clock,
  History,
  LayoutGrid,
  Monitor,
  PackageSearch,
  Users,
  X,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { ItemCard } from '~/components/sale/item-card';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { formatIDR } from '~/lib/money';
import { cn } from '~/lib/utils';
import { timing } from './motion';
import { Centered, Popup, Still } from './scene-shell';

/**
 * The register and the dialogs that open from it. The order adds up:
 * 2 x 24.000 + 28.000 + 32.000 = 108.000, plus 11% PPN = 119.880.
 */
type Line = { name: string; qty: number };
const ORDER: Line[] = [
  { name: 'Es Kopi Susu', qty: 2 },
  { name: 'Croissant', qty: 1 },
  { name: 'Cappuccino', qty: 1 },
];
const TOTAL = 119_880;

const priceOf = (name: string) => ITEMS.find((item) => item.name === name)?.price ?? 0;
function sums(lines: Line[]) {
  const subtotal = lines.reduce((sum, line) => sum + line.qty * priceOf(line.name), 0);
  const tax = Math.round(subtotal * 0.11);
  return { subtotal, tax, total: subtotal + tax };
}

/** The bar shared by the register, tables, kitchen and incoming orders. */
export function RegisterBar({
  path = '/sale',
  waiting = 2,
}: {
  path?: string;
  /** Incoming orders not yet accepted. */
  waiting?: number;
}) {
  const tab = (to: string) => ({
    size: 'sm' as const,
    variant: path === to ? ('secondary' as const) : ('ghost' as const),
  });
  // A narrow bar names only the screen it is on; the rest keep their icons.
  const label = (to: string) => (path === to ? undefined : 'hidden @4xl:inline');
  return (
    <div
      inert
      className="@container flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-background px-4"
    >
      <div className="flex items-center gap-2">
        <span className="mr-1 font-semibold whitespace-nowrap">Rona Sore</span>
        <Button {...tab('/tables')}>
          <LayoutGrid />
          <span className={label('/tables')}>
            <Trans>Meja</Trans>
          </span>
        </Button>
        <Button {...tab('/self-orders')}>
          <Users />
          <span className={label('/self-orders')}>
            <Trans>Pesanan Masuk</Trans>
          </span>
          {waiting > 0 ? (
            <Badge variant="destructive" className="ml-1">
              {waiting}
            </Badge>
          ) : null}
        </Button>
        <Button {...tab('/kitchen')}>
          <ChefHat />
          <span className={label('/kitchen')}>
            <Trans>Dapur</Trans>
          </span>
        </Button>
        <Button {...tab('/history')}>
          <History />
          <span className={label('/history')}>
            <Trans>Riwayat</Trans>
          </span>
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button {...tab('/inventory')} className="text-warning hover:text-warning">
          <AlertTriangle />
          <span className="hidden @5xl:inline">
            <Trans>Stok rendah</Trans>
          </span>
          <Badge variant="destructive" className="ml-1">
            2
          </Badge>
        </Button>
        <Still size="sm" variant="ghost" className="hidden @5xl:inline-flex">
          <Monitor />
          <Trans>Layar pelanggan</Trans>
        </Still>
        <Button {...tab('/shift')} className="hidden @5xl:inline-flex">
          <Clock />
          <Trans>Shift</Trans>
        </Button>
        <Button {...tab('/dashboard')}>
          <PackageSearch />
          <span className={label('/dashboard')}>
            <Trans>Admin</Trans>
          </span>
        </Button>
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs text-heading">
          K
        </span>
      </div>
    </div>
  );
}

/** What the drawings sell. The app itself, further up, has the whole menu. */
const ITEMS: { name: string; price: number; options?: boolean }[] = [
  { name: 'Es Kopi Susu', price: 24_000, options: true },
  { name: 'Cappuccino', price: 32_000, options: true },
  { name: 'Matcha Latte', price: 34_000, options: true },
  { name: 'Croissant', price: 28_000 },
];

const photo = (name: string) => `/marketing/menu/${name.toLowerCase().replaceAll(' ', '-')}.svg`;

/** Four of the register's own tiles, for a card. */
export function MenuTiles() {
  return (
    <Centered>
      <div data-app-scene className="grid w-[380px] max-w-full grid-cols-2 gap-2">
        {ITEMS.map((item) => (
          <ItemCard
            key={item.name}
            item={{ name: item.name, priceIDR: item.price } as Doc<'menuItems'>}
            variants={[]}
            imageUrl={photo(item.name)}
            hasModifiers={item.options ?? false}
            lowStockIngredientNames={[]}
            onTap={() => undefined}
          />
        ))}
      </div>
    </Centered>
  );
}

function ReceiptLine({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex justify-between">
      <span>{left}</span>
      <span className="tabular-nums">{right}</span>
    </div>
  );
}

/** Order details print in English in the app, whatever its language. */
function Receipt() {
  const { subtotal, tax, total } = sums(ORDER);
  const [prints, setPrints] = useState(0);
  return (
    <Popup className="w-[440px]">
      <div key={prints} className="mk-print">
        <div className="mb-3 text-center text-xs text-muted-foreground">
          <p className="text-sm font-semibold text-foreground">Rona Sore</p>
          <p>26/12/2026, 14.32.08</p>
          <p>
            <Trans>Kasir: {'Sinta'}</Trans>
          </p>
          <p>Order #KS-7F3A</p>
          <p>Order type: Dine-in</p>
        </div>
        <hr className="my-2 border-dashed" />
        <div className="space-y-1.5">
          {ORDER.map(({ name, qty }) => (
            <ReceiptLine
              key={name}
              left={`${qty}× ${name}`}
              right={formatIDR(qty * priceOf(name))}
            />
          ))}
        </div>
        <hr className="my-2 border-dashed" />
        <ReceiptLine left={<Trans>Subtotal</Trans>} right={formatIDR(subtotal)} />
        <ReceiptLine left="PPN 11%" right={formatIDR(tax)} />
        <div className="text-base font-semibold">
          <ReceiptLine left={<Trans>Total</Trans>} right={formatIDR(total)} />
        </div>
        <div className="mt-1">
          <ReceiptLine left="Payment" right={`QRIS ${formatIDR(total)}`} />
        </div>
      </div>
      <div className="flex justify-between gap-2">
        <Still variant="outline">
          <Trans>Refund</Trans>
        </Still>
        <div className="flex gap-2">
          <Still variant="outline">WhatsApp</Still>
          <Button onClick={() => setPrints((n) => n + 1)}>
            <Trans>Cetak</Trans>
          </Button>
        </div>
      </div>
    </Popup>
  );
}

function Tender({ method, children }: { method: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-md border px-2.5 py-2">
      <span className="flex h-9 flex-1 items-center justify-between rounded-md border border-input px-3">
        {method}
        <ChevronDown className="size-4 opacity-50" />
      </span>
      {children}
      <X className="mx-1 size-4" />
    </div>
  );
}

const AMOUNT =
  'h-9 w-28 rounded-md border border-input bg-foreground/[0.02] px-3 text-right tabular-nums';

/** Whole rupiah from what was typed, up to `max`. */
const typed = (value: string, max: number) =>
  Math.min(max, Number(value.replace(/\D/g, '').slice(0, 9)));

/** 50.000 + 69.880 = 119.880. Change the cash and QRIS takes the rest. */
export function SplitPay() {
  const { t } = useLingui();
  const [cash, setCash] = useState(50_000);
  return (
    <Centered>
      <Popup
        title={<Trans>Bagi pembayaran</Trans>}
        description={<Trans>Gabungkan beberapa cara bayar.</Trans>}
      >
        <div className="space-y-3">
          <div className="rounded-md bg-muted px-3 py-2 text-center">
            <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
              <Trans>Total tagihan</Trans>
            </p>
            <p className="text-2xl font-semibold text-heading tabular-nums">{formatIDR(TOTAL)}</p>
          </div>
          <div className="mk-list space-y-3" style={timing(500, 400)}>
            <Tender method={<Trans>Tunai</Trans>}>
              <input
                className={AMOUNT}
                inputMode="numeric"
                aria-label={t`Tunai`}
                value={cash}
                onChange={(event) => setCash(typed(event.target.value, TOTAL))}
              />
            </Tender>
            <Tender method={<Trans>QRIS statis</Trans>}>
              <output className={cn(AMOUNT, 'flex items-center justify-end')}>
                {TOTAL - cash}
              </output>
            </Tender>
          </div>
          <Still size="lg" className="w-full">
            <Trans>Selesaikan</Trans>
          </Still>
        </div>
      </Popup>
    </Centered>
  );
}

export function ReceiptScene() {
  return (
    <Centered>
      <Receipt />
    </Centered>
  );
}

/** 500.000 + 1.250.000 - 75.000 = 1.675.000 expected, 1.670.000 counted. */
export function ShiftClose() {
  const { t } = useLingui();
  const [counted, setCounted] = useState(1_670_000);
  const gap = counted - 1_675_000;
  const rows = [
    { label: <Trans>Dibuka oleh</Trans>, value: 'Sinta' },
    { label: <Trans>Modal awal</Trans>, value: 'Rp 500.000' },
    { label: <Trans>Penjualan tunai</Trans>, value: 'Rp 1.250.000' },
    { label: <Trans>Kas keluar</Trans>, value: '−Rp 75.000' },
    { label: <Trans>Uang seharusnya</Trans>, value: 'Rp 1.675.000' },
  ];
  return (
    <Centered>
      <div
        data-app-scene
        className="grid w-[640px] max-w-full gap-8 rounded-[12px] border bg-background p-6 text-sm sm:grid-cols-2"
      >
        <div>
          <p className="mb-3 text-2xl font-semibold text-heading">
            <Trans>Tutup Shift</Trans>
          </p>
          <dl className="grid grid-cols-2 gap-y-2">
            {rows.map((row) => (
              <div key={row.value} className="contents">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="tabular-nums">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-3">
          <p className="font-medium">
            <Trans>Uang terhitung (Rp)</Trans>
          </p>
          <input
            className="h-10 w-full rounded-md border border-input bg-foreground/[0.02] px-3 tabular-nums"
            inputMode="numeric"
            aria-label={t`Uang terhitung (Rp)`}
            value={counted}
            onChange={(event) => setCounted(typed(event.target.value, 999_999_999))}
          />
          <p
            className={cn('mk-rise', gap === 0 ? 'text-success' : 'text-destructive')}
            style={timing(700)}
          >
            <Trans>Selisih</Trans>: {gap < 0 ? '-' : ''}
            {formatIDR(Math.abs(gap))} {gap < 0 ? <Trans>(Kurang)</Trans> : null}
            {gap > 0 ? <Trans>(Lebih)</Trans> : null}
          </p>
          <Still className="w-full">
            <Trans>Tutup Shift</Trans>
          </Still>
        </div>
      </div>
    </Centered>
  );
}
