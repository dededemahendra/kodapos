import { Trans, useLingui } from '@lingui/react/macro';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import type { Doc, Id } from 'convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { Receipt } from 'lucide-react';
import { useState } from 'react';
import { ReceiptPreview } from '~/components/sale/receipt-preview';
import { DataTable } from '~/components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { formatIDR } from '~/lib/money';

export function ShiftOrderList({ shiftId }: { shiftId: Id<'shifts'> }) {
  const { t } = useLingui();
  const [openId, setOpenId] = useState<Id<'orders'> | null>(null);
  const orders = useQuery(api.orders.listForShift, { shiftId });

  const methods: Record<Doc<'orders'>['paymentMethod'], string> = {
    cash: t`Tunai`,
    qris_static: 'QRIS',
    qris_dynamic: 'QRIS',
    giftcard: t`Kartu hadiah`,
    split: t`Terbagi`,
  };

  type OrderRow = NonNullable<typeof orders>[number];
  const columns: ColumnDef<OrderRow, unknown>[] = [
    {
      accessorKey: 'createdAtClient',
      header: () => <Trans>Waktu</Trans>,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {new Date(row.original.createdAtClient).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      ),
    },
    {
      id: 'items',
      accessorFn: (o) => o.lines.length,
      header: () => <Trans>Item</Trans>,
      cell: ({ row }) => <span className="tabular-nums">{row.original.lines.length}</span>,
    },
    {
      accessorKey: 'paymentMethod',
      header: () => <Trans>Pembayaran</Trans>,
      cell: ({ row }) => (
        <span className="text-muted-foreground">{methods[row.original.paymentMethod]}</span>
      ),
      meta: { filter: (o) => methods[o.paymentMethod] },
    },
    {
      accessorKey: 'totalIDR',
      header: () => <Trans>Total</Trans>,
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">{formatIDR(row.original.totalIDR)}</span>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={orders}
        onRowClick={(o) => setOpenId(o._id)}
        emptyState={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Receipt />
              </EmptyMedia>
              <EmptyTitle>
                <Trans>Belum ada pesanan di shift ini.</Trans>
              </EmptyTitle>
              <EmptyDescription>
                <Trans>Pesanan yang diselesaikan selama shift ini akan muncul di sini.</Trans>
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <ReceiptPreview
        open={openId !== null}
        onOpenChange={(open) => {
          if (!open) setOpenId(null);
        }}
        orderId={openId}
        onDone={() => setOpenId(null)}
      />
    </>
  );
}
