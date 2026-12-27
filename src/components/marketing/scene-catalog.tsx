import { Trans } from '@lingui/react/macro';
import { ClipboardList, Plus, Trash2, TriangleAlert, Upload } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { StockSummary } from '~/components/inventory/stock-summary';
import { Button } from '~/components/ui/button';
import { pillClass } from '~/components/ui/pill';
import { StatusBadge } from '~/components/ui/status-badge';
import { formatIDR } from '~/lib/money';
import { cn } from '~/lib/utils';
import { timing } from './motion';
import { AppPanel, AppWindow, Centered, List, ListBar, SidePanel, Still } from './scene-shell';

/** Menu, recipes, stock and purchase orders. */

const active = (
  <StatusBadge variant="success">
    <Trans>Aktif</Trans>
  </StatusBadge>
);

/** 24.000 less 8.900 leaves 15.100, a 63% margin. */
export function RecipeCard() {
  const lines: [ReactNode, string][] = [
    [<Trans key="beans">Biji kopi</Trans>, '18 g'],
    [<Trans key="milk">Susu segar</Trans>, '120 ml'],
    [<Trans key="sugar">Gula aren</Trans>, '25 ml'],
  ];
  const [tab, setTab] = useState<'recipe' | 'margin'>('recipe');
  return (
    <Centered>
      <SidePanel title="Es Kopi Susu">
        <div className="mb-4 flex gap-[6px]">
          {(['recipe', 'margin'] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
              className={cn(
                pillClass,
                'flex-1 justify-center',
                tab === name
                  ? 'border-panel-pill-border bg-panel-pill-active text-heading'
                  : 'bg-panel-pill text-pill-foreground'
              )}
            >
              {name === 'recipe' ? <Trans>Resep</Trans> : <Trans>Margin</Trans>}
            </button>
          ))}
        </div>
        {tab === 'margin' ? (
          <dl className="space-y-3 rounded-[10px] border px-3 py-3 tabular-nums">
            {[
              { label: <Trans>Harga</Trans>, value: 'Rp 24.000' },
              { label: <Trans>HPP</Trans>, value: 'Rp 8.900' },
              { label: <Trans>Margin (Rp)</Trans>, value: 'Rp 15.100' },
              { label: <Trans>Margin %</Trans>, value: '63%' },
            ].map((row) => (
              <div key={row.value} className="flex justify-between">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <>
            <p className="mb-2 flex items-end justify-between">
              <span className="text-sm font-medium">
                <Trans>Resep</Trans>
              </span>
              <span className="text-xs text-muted-foreground">
                ≈ <span className="font-medium">Rp 8.900</span> / <Trans>porsi</Trans>
              </span>
            </p>
            <div className="space-y-2 rounded-[10px] border px-3 py-3">
              <div className="mk-list space-y-2" style={timing(300, 120)}>
                {lines.map(([name, qty]) => (
                  <div key={qty} className="flex items-center gap-2">
                    <span className="flex h-[28px] flex-1 items-center rounded-[8px] border border-input px-[10px] text-[12px]">
                      {name}
                    </span>
                    <span className="flex h-[28px] w-[84px] items-center rounded-[8px] border border-input px-[10px] text-[12px] tabular-nums">
                      {qty}
                    </span>
                    <Trash2 className="size-[14px] text-muted-foreground" />
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-1">
                <Still variant="outline" size="sm">
                  + <Trans>Tambah bahan</Trans>
                </Still>
                <Still size="sm">
                  <Trans>Simpan resep</Trans>
                </Still>
              </div>
            </div>
          </>
        )}
      </SidePanel>
    </Centered>
  );
}

type Stocked = {
  id: string;
  name: ReactNode;
  left: string;
  level: string;
  cost: number;
  low?: boolean;
};
const STOCK: Stocked[] = [
  { id: 'beans', name: <Trans>Biji kopi</Trans>, left: '6200 g', level: '2000 g', cost: 220 },
  {
    id: 'croissant',
    name: <Trans>Croissant beku</Trans>,
    left: '6 piece',
    level: '12 piece',
    cost: 9_500,
    low: true,
  },
  { id: 'cup', name: <Trans>Gelas 16 oz</Trans>, left: '320 piece', level: '100 piece', cost: 850 },
  { id: 'sugar', name: <Trans>Gula aren</Trans>, left: '2100 ml', level: '1000 ml', cost: 45 },
  { id: 'syrup', name: <Trans>Sirup vanila</Trans>, left: '3400 ml', level: '1000 ml', cost: 110 },
  { id: 'oat', name: <Trans>Susu oat</Trans>, left: '4000 ml', level: '2000 ml', cost: 42 },
  {
    id: 'milk',
    name: <Trans>Susu segar</Trans>,
    left: '1800 ml',
    level: '5000 ml',
    cost: 22,
    low: true,
  },
  { id: 'egg', name: <Trans>Telur</Trans>, left: '24 piece', level: '12 piece', cost: 2_300 },
];
const LOW = STOCK.filter((item) => item.low);
const LOW_FIRST = [...LOW, ...STOCK.filter((item) => !item.low)];

function StockTable({ items, brief }: { items: Stocked[]; brief?: boolean }) {
  const heads = [
    <Trans key="name">Bahan</Trans>,
    <Trans key="left">Stok</Trans>,
    <Trans key="level">Ambang</Trans>,
    <Trans key="cost">Biaya / satuan</Trans>,
    <Trans key="status">Status</Trans>,
  ];
  return (
    <List
      menu={!brief}
      plain={brief ? [2] : [4]}
      heads={brief ? heads.filter((_, i) => i !== 2 && i !== 3) : heads}
      rows={items.map((item) => {
        const cells = [
          <span key="n" className="flex items-center gap-1.5">
            {item.low ? <TriangleAlert className="size-3.5 text-warning" /> : null}
            {item.name}
          </span>,
          item.left,
          item.level,
          formatIDR(item.cost),
          item.low ? (
            <StatusBadge key="s" variant="warn">
              <Trans>Rendah</Trans>
            </StatusBadge>
          ) : (
            active
          ),
        ];
        return {
          id: item.id,
          cells: brief ? cells.filter((_, i) => i !== 2 && i !== 3) : cells,
        };
      })}
    />
  );
}

const stockFilters = [
  { label: <Trans>Semua</Trans>, count: 8 },
  { label: <Trans>Stok rendah</Trans>, count: 2 },
  { label: <Trans>Arsip</Trans>, count: 0 },
];

const showing = (filter: number) => [STOCK, LOW, []][filter] ?? STOCK;

export function StockWindow() {
  const [filter, setFilter] = useState(0);
  return (
    <AppWindow
      path="/inventory"
      title={<Trans>Stok</Trans>}
      actions={
        <>
          <Still variant="outline">
            <Upload />
            <Trans>Impor CSV</Trans>
          </Still>
          <Still variant="outline">
            <ClipboardList />
            <Trans>Stok opname</Trans>
          </Still>
          <Still>
            <Plus />
            <Trans>Tambah Bahan</Trans>
          </Still>
        </>
      }
    >
      <ListBar
        search={<Trans>Cari bahan…</Trans>}
        filters={stockFilters}
        active={filter}
        onPick={setFilter}
      />
      {/* The eight rows below, quantity times cost. */}
      <StockSummary lowCount={2} stockValueIDR={2_424_300} />
      <StockTable items={showing(filter)} />
    </AppWindow>
  );
}

export function StockPanel() {
  return (
    <AppPanel fit width={640} title={<Trans>Stok</Trans>}>
      <StockTable items={STOCK} brief />
    </AppPanel>
  );
}

/** `all` lists every ingredient, the low ones first. */
export function LowStock({ all }: { all?: boolean }) {
  const [filter, setFilter] = useState(all ? 0 : 1);
  return (
    <AppPanel fit width={680} title={<Trans>Stok</Trans>}>
      <ListBar
        search={<Trans>Cari bahan…</Trans>}
        filters={stockFilters}
        active={filter}
        onPick={setFilter}
      />
      <StockSummary lowCount={2} stockValueIDR={2_424_300} />
      <StockTable items={filter === 0 ? LOW_FIRST : showing(filter)} />
    </AppPanel>
  );
}

function Ordered({
  name,
  cost,
  unit,
  ordered,
  received,
}: {
  name: ReactNode;
  cost: number;
  unit: string;
  ordered: number;
  received: number;
}) {
  const left = ordered - received;
  return (
    <div className="rounded-md border p-3">
      <p className="flex justify-between gap-2">
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground tabular-nums">{formatIDR(cost)}</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground tabular-nums">
        <Trans>Dipesan</Trans> {ordered} {unit} · <Trans>Diterima</Trans> {received} ·{' '}
        <Trans>Sisa</Trans> {left}
      </p>
      {left > 0 ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex h-[28px] w-24 items-center rounded-[8px] border border-input px-[10px] text-[12px] text-foreground tabular-nums">
            {left}
          </span>
          {unit}
        </p>
      ) : null}
    </div>
  );
}

/** Ordered 264.000 + 67.500 + 228.000 = 559.500; half the croissants are still to come. */
export function PurchaseOrder() {
  const [received, setReceived] = useState(false);
  return (
    <Centered>
      <SidePanel title="Pasar Segar">
        <div className="mt-2 flex flex-wrap items-center gap-3 text-muted-foreground tabular-nums">
          {received ? (
            <StatusBadge variant="success">
              <Trans>Diterima</Trans>
            </StatusBadge>
          ) : (
            <StatusBadge variant="warn">
              <Trans>Sebagian</Trans>
            </StatusBadge>
          )}
          <span>
            <Trans>Dipesan</Trans> Rp 559.500
          </span>
          <span>
            <Trans>Diterima</Trans> {received ? 'Rp 559.500' : 'Rp 445.500'}
          </span>
        </div>
        <div className="mk-list mt-4 space-y-3" style={timing(300, 140)}>
          <Ordered
            name={<Trans>Susu segar</Trans>}
            cost={22}
            unit="ml"
            ordered={12000}
            received={12000}
          />
          <Ordered
            name={<Trans>Gula aren</Trans>}
            cost={45}
            unit="ml"
            ordered={1500}
            received={1500}
          />
          <Ordered
            name={<Trans>Croissant beku</Trans>}
            cost={9_500}
            unit="piece"
            ordered={24}
            received={received ? 24 : 12}
          />
        </div>
        <div className="mt-4 flex justify-between">
          <Still variant="ghost">
            <Trans>Batalkan PO</Trans>
          </Still>
          <Button disabled={received} onClick={() => setReceived(true)}>
            <Trans>Terima</Trans>
          </Button>
        </div>
      </SidePanel>
    </Centered>
  );
}
