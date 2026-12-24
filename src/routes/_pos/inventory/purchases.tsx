import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PurchaseForm } from '~/components/inventory/purchase-form';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import { DetailPanel } from '~/components/ui/detail-panel';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { ListSkeleton } from '~/components/ui/loading-skeletons';
import { PageHeader } from '~/components/ui/page-header';
import { formatDate } from '~/lib/formater';
import { formatIDR } from '~/lib/money';

export const Route = createFileRoute('/_pos/inventory/purchases')({
  component: PurchasesPage,
});

type PurchaseRow = {
  id: Id<'purchases'>;
  at: number;
  supplierName?: string;
  lineCount: number;
  totalIDR: number;
};

function PurchasesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [viewId, setViewId] = useState<Id<'purchases'> | null>(null);
  const rows = useQuery(api.purchases.recent, {}) as PurchaseRow[] | undefined;

  const columns = useMemo<ColumnDef<PurchaseRow, unknown>[]>(
    () => [
      {
        accessorKey: 'at',
        header: () => <Trans>Tanggal</Trans>,
        cell: ({ row }) => (
          <button
            type="button"
            className="font-medium hover:underline"
            onClick={() => setViewId(row.original.id)}
          >
            {formatDate(new Date(row.original.at).toISOString(), 'day-month')}
          </button>
        ),
      },
      {
        accessorKey: 'supplierName',
        enableSorting: false,
        header: () => <Trans>Pemasok</Trans>,
        cell: ({ row }) => <span>{row.original.supplierName ?? '-'}</span>,
      },
      {
        accessorKey: 'lineCount',
        enableSorting: false,
        header: () => <Trans>Item</Trans>,
        cell: ({ row }) => <span className="tabular-nums">{row.original.lineCount}</span>,
      },
      {
        accessorKey: 'totalIDR',
        header: () => <Trans>Total</Trans>,
        cell: ({ row }) => <span className="tabular-nums">{formatIDR(row.original.totalIDR)}</span>,
      },
    ],
    []
  );

  const emptyState = (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Truck />
        </EmptyMedia>
        <EmptyTitle>
          <Trans>Belum ada pembelian.</Trans>
        </EmptyTitle>
        <EmptyDescription>
          <Trans>Catat pembelian untuk menambah stok dan memperbarui biaya bahan.</Trans>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );

  return (
    <main className="p-6">
      <PageHeader
        title={<Trans>Pembelian</Trans>}
        meta={rows ? <Trans>{rows.length} pembelian · 30 hari</Trans> : null}
        actions={
          <Button type="button" onClick={() => setFormOpen(true)}>
            <Truck />
            <Trans>Catat Pembelian</Trans>
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        emptyState={emptyState}
        initialSort={[{ id: 'at', desc: true }]}
      />

      <PurchaseForm open={formOpen} onOpenChange={setFormOpen} />
      <PurchaseDetailSheet
        viewId={viewId}
        onOpenChange={(o) => {
          if (!o) setViewId(null);
        }}
      />
    </main>
  );
}

function PurchaseDetailSheet({
  viewId,
  onOpenChange,
}: {
  viewId: Id<'purchases'> | null;
  onOpenChange: (open: boolean) => void;
}) {
  const detail = useQuery(api.purchases.get, viewId ? { id: viewId } : 'skip');
  return (
    <DetailPanel
      open={viewId !== null}
      onOpenChange={onOpenChange}
      recordKey={viewId}
      title={detail?.supplierName ?? <Trans>Pembelian</Trans>}
      subtitle={detail ? formatDate(new Date(detail.at).toISOString(), 'day-month') : undefined}
      description={<Trans>Rincian baris pembelian.</Trans>}
    >
      <div className="mt-4 text-sm">
        {detail === undefined ? (
          <ListSkeleton rows={4} />
        ) : detail === null ? (
          <p className="text-muted-foreground">
            <Trans>Pembelian tidak ditemukan.</Trans>
          </p>
        ) : (
          <div className="rounded-[10px] border px-3">
            <ul className="divide-y">
              {detail.lines.map((l, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: purchase lines are an immutable snapshot in stored order
                <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{l.ingredientName}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {l.qty} {l.unit} × {formatIDR(Math.round(l.unitCostIDR))}
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums">
                    {formatIDR(Math.round(l.subtotalIDR))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t py-2.5">
              <span className="text-muted-foreground">
                <Trans>Total</Trans>
              </span>
              <span className="font-semibold tabular-nums">{formatIDR(detail.totalIDR)}</span>
            </div>
          </div>
        )}
      </div>
    </DetailPanel>
  );
}
