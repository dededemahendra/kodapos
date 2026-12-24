import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AiRestockAdvice } from '~/components/ai-restock-advice';
import { type ForecastDriver, RenderDriver } from '~/components/forecast/render-driver';
import { RequirePermission } from '~/components/permission/require-permission';
import { SettingsSection } from '~/components/settings/primitives';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Input } from '~/components/ui/input';
import { PageHeader } from '~/components/ui/page-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Skeleton } from '~/components/ui/skeleton';
import { StatusBadge } from '~/components/ui/status-badge';
import { Toolbar } from '~/components/ui/toolbar';
import { formatRestockText, waUrl } from '~/lib/whatsapp';

export const Route = createFileRoute('/_pos/forecast')({
  component: ForecastPage,
});

function ForecastPage() {
  return (
    <RequirePermission perm="canViewReports">
      <ForecastInner />
    </RequirePermission>
  );
}

type RestockLine = {
  ingredientId: string;
  name: string;
  unit: string;
  suggestedQty: number;
  currentStockQty: number;
};

function RestockPanel() {
  const { t } = useLingui();
  const data = useQuery(api.restock.suggestion, {});
  const cafe = useQuery(api.cafes.myCafe, {});
  const suppliers = useQuery(api.suppliers.list, {});
  const [supplierId, setSupplierId] = useState<string>('');
  const [edits, setEdits] = useState<Map<string, number>>(new Map());

  const markSent = useMutation(api.restock.markSent);
  const ready = data?.status === 'ready' ? data : null;
  const lines = ready?.lines ?? [];
  const suggestionId = ready?.suggestionId ?? null;
  const isSent = ready?.suggestionStatus === 'sent';
  const qtyOf = (l: RestockLine) => edits.get(l.ingredientId) ?? l.suggestedQty;

  async function onSend() {
    const supplier = suppliers?.find((s) => s._id === supplierId);
    if (!supplier) return;
    const sentLines = lines.map((l) => ({ name: l.name, qty: qtyOf(l), unit: l.unit }));
    if (suggestionId && !isSent) {
      await markSent({ id: suggestionId, supplierId: supplier._id, sentLines });
    }
    const text = formatRestockText(cafe?.name ?? '', sentLines);
    window.open(waUrl(supplier.phone, text), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="mt-8 flex flex-col gap-4">
      {lines.length > 0 ? <AiRestockAdvice /> : null}
      <SettingsSection
        title={<Trans>Daftar Belanja</Trans>}
        action={
          isSent ? (
            <StatusBadge variant="success">
              <Trans>Terkirim</Trans>
            </StatusBadge>
          ) : null
        }
      >
        {data === undefined ? (
          <div className="space-y-2 py-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : data.status === 'learning' ? (
          <p className="py-3 text-xs text-muted-foreground">
            <Trans>Daftar belanja akan muncul setelah perkiraan aktif.</Trans>
          </p>
        ) : lines.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">
            <Trans>Stok cukup untuk minggu ini.</Trans>
          </p>
        ) : (
          <>
            <ul className="divide-y">
              {[...(lines as RestockLine[])]
                .sort((x, y) => x.name.localeCompare(y.name))
                .map((line) => (
                  <li key={line.ingredientId} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{line.name}</p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        <Trans>Stok kini</Trans> {Number(line.currentStockQty.toFixed(2))}{' '}
                        {line.unit}
                      </p>
                    </div>
                    <Input
                      type="number"
                      min="0"
                      aria-label={t`Saran untuk ${line.name}`}
                      className="h-8 w-24 text-right tabular-nums"
                      value={qtyOf(line)}
                      onChange={(e) => {
                        const n = Math.max(0, Number(e.target.value));
                        setEdits((m) => new Map(m).set(line.ingredientId, n));
                      }}
                    />
                    <span className="w-10 text-xs text-muted-foreground">{line.unit}</span>
                  </li>
                ))}
            </ul>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t py-3">
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder={t`Pilih pemasok`} />
                </SelectTrigger>
                <SelectContent>
                  {(suppliers ?? []).map((s) => (
                    <SelectItem key={s._id} value={s._id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" disabled={!supplierId} onClick={onSend}>
                <Trans>Kirim ke WhatsApp</Trans>
              </Button>
            </div>
          </>
        )}
      </SettingsSection>
    </div>
  );
}

type Horizon = 'tomorrow' | 'week';

function ConfidenceBadge({ level }: { level: 'low' | 'med' | 'high' }) {
  if (level === 'high')
    return (
      <StatusBadge variant="success">
        <Trans>Tinggi</Trans>
      </StatusBadge>
    );
  if (level === 'med')
    return (
      <StatusBadge variant="warn">
        <Trans>Sedang</Trans>
      </StatusBadge>
    );
  return (
    <StatusBadge variant="muted">
      <Trans>Rendah</Trans>
    </StatusBadge>
  );
}

type DemandLine = {
  menuItemId: string;
  name: string;
  confidence: 'low' | 'med' | 'high';
  tomorrowQty: number;
  sevenDayQty: number;
  drivers: ForecastDriver[];
};

function ForecastInner() {
  const { t } = useLingui();
  const data = useQuery(api.forecast.demand, {});
  const [horizon, setHorizon] = useState<Horizon>('tomorrow');
  const [search, setSearch] = useState('');

  const qty = (line: DemandLine) => (horizon === 'tomorrow' ? line.tomorrowQty : line.sevenDayQty);

  const columns = useMemo<ColumnDef<DemandLine, unknown>[]>(
    () => [
      { accessorKey: 'name', header: () => <Trans>Item</Trans> },
      {
        id: 'qty',
        accessorFn: (line) => (horizon === 'tomorrow' ? line.tomorrowQty : line.sevenDayQty),
        header: () => <Trans>Perkiraan</Trans>,
        cell: ({ row }) => <span className="font-semibold tabular-nums">~{qty(row.original)}</span>,
      },
      {
        id: 'drivers',
        header: () => <Trans>Alasan</Trans>,
        enableSorting: false,
        cell: ({ row }) =>
          row.original.drivers.length > 0 ? (
            <ul className="text-xs text-muted-foreground">
              {row.original.drivers.map((d, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: reasons are a fixed list per item
                <li key={i}>
                  <RenderDriver driver={d} />
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'confidence',
        header: () => <Trans>Keyakinan</Trans>,
        enableSorting: false,
        cell: ({ row }) => <ConfidenceBadge level={row.original.confidence} />,
      },
    ],
    [horizon]
  );

  const lines = useMemo(() => {
    if (data?.status !== 'ready') return undefined;
    const q = search.trim().toLowerCase();
    return (data.lines as DemandLine[]).filter((l) => l.name.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <main className="p-6">
      <PageHeader
        title={<Trans>Prediksi Permintaan</Trans>}
        meta={
          data?.status === 'ready' && !data.weatherAvailable ? (
            <Trans>Data cuaca tidak tersedia.</Trans>
          ) : null
        }
      />
      {data?.status === 'learning' ? (
        <Empty className="mt-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TrendingUp />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Kami sedang belajar</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>
                Memerlukan minimal {data.daysNeeded} hari data (terkumpul {data.daysCollected}).
                Perkiraan akan aktif sekitar {data.etaDateKey}.
              </Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Toolbar
            search={search}
            onSearch={setSearch}
            searchPlaceholder={t`Cari item…`}
            active={horizon}
            onFilter={(v) => setHorizon(v as Horizon)}
            filters={[
              { label: <Trans>Besok</Trans>, value: 'tomorrow' },
              { label: <Trans>7 hari</Trans>, value: 'week' },
            ]}
          />
          <DataTable
            columns={columns}
            data={lines}
            emptyState={
              <p className="py-8 text-center text-xs text-muted-foreground">
                <Trans>Tidak ada yang cocok.</Trans>
              </p>
            }
            initialSort={[{ id: 'qty', desc: true }]}
          />
        </>
      )}
      <RestockPanel />
    </main>
  );
}
