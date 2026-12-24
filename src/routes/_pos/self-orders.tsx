import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { ConciergeBell } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { CardGridSkeleton } from '~/components/ui/loading-skeletons';
import { PageHeader } from '~/components/ui/page-header';
import { Spinner } from '~/components/ui/spinner';
import { StatusBadge } from '~/components/ui/status-badge';
import { useActiveCashier } from '~/lib/active-cashier';
import { formatIDR, formatRelative } from '~/lib/formater';
import { toast } from '~/lib/toast';

export const Route = createFileRoute('/_pos/self-orders')({ component: SelfOrdersPage });

function SelfOrdersPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { cashierId } = useActiveCashier();
  const queue = useQuery(api.selfOrders.queue);
  const reject = useMutation(api.selfOrders.reject);
  const acceptPaid = useMutation(api.selfOrders.acceptPaid);
  const [rejectTarget, setRejectTarget] = useState<Id<'selfOrders'> | null>(null);
  const [acceptingId, setAcceptingId] = useState<Id<'selfOrders'> | null>(null);

  async function handleAcceptPaid(id: Id<'selfOrders'>): Promise<void> {
    if (!cashierId) {
      toast.error(t`Masuk dengan PIN dulu untuk menerima pesanan.`);
      return;
    }
    setAcceptingId(id);
    try {
      await acceptPaid({ id, cashierId });
      toast.success(t`Pesanan diterima.`, { description: t`Siap diproses.` });
    } catch (err) {
      const message = err instanceof Error ? err.message : t`Gagal menerima pesanan.`;
      toast.error(message);
    } finally {
      setAcceptingId(null);
    }
  }

  return (
    <main className="p-4">
      <PageHeader title={<Trans>Pesanan Masuk</Trans>} />

      {queue === undefined ? (
        <CardGridSkeleton
          count={6}
          className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          cardClassName="h-40"
        />
      ) : queue.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ConciergeBell />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Belum ada pesanan masuk.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Pesanan dari QR meja akan muncul di sini untuk Anda terima.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {queue.map((order) => (
            <Card key={order.id} className="rounded-[10px]">
              <CardContent className="flex h-full flex-col gap-2 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">
                    {order.tableName ?? t`Tanpa meja`}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelative(order.createdAt)}
                  </span>
                </div>

                <ul className="flex flex-col gap-1 text-[13px]">
                  {order.lines.map((line, idx) => (
                    <li key={idx}>
                      <span className="tabular-nums text-muted-foreground">{line.qty}×</span>{' '}
                      <span>{line.nameSnapshot}</span>
                      {line.variantName ? (
                        <span className="text-muted-foreground"> · {line.variantName}</span>
                      ) : null}
                      {line.modifierLabels.length > 0 ? (
                        <div className="text-xs text-muted-foreground">
                          {line.modifierLabels.join(', ')}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>

                {order.customerNote ? (
                  <p className="border-l-2 border-border pl-2 text-xs text-muted-foreground">
                    {order.customerNote}
                  </p>
                ) : null}

                {order.paymentStatus === 'paid' ? (
                  <StatusBadge variant="success">
                    <Trans>Lunas (QRIS)</Trans>
                  </StatusBadge>
                ) : null}

                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="text-[13px] font-semibold tabular-nums">
                    {formatIDR(
                      order.paymentStatus === 'paid'
                        ? (order.totalIDR ?? order.subtotalIDR)
                        : order.subtotalIDR
                    )}
                  </span>
                  {order.paymentStatus === 'paid' ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8"
                      disabled={acceptingId === order.id}
                      onClick={() => handleAcceptPaid(order.id)}
                    >
                      {acceptingId === order.id ? <Spinner /> : null}
                      <Trans context="self-order action">Terima</Trans>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 text-muted-foreground"
                        onClick={() => setRejectTarget(order.id)}
                      >
                        <Trans>Tolak</Trans>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-8"
                        onClick={() => navigate({ to: '/sale', search: { selfOrder: order.id } })}
                      >
                        <Trans context="self-order action">Terima</Trans>
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={rejectTarget !== null}
        onOpenChange={(o) => {
          if (!o) setRejectTarget(null);
        }}
        title={<Trans>Tolak pesanan?</Trans>}
        description={<Trans>Pesanan ini akan dihapus dari daftar pesanan masuk.</Trans>}
        confirmLabel={<Trans>Tolak</Trans>}
        destructive
        onConfirm={async () => {
          if (!rejectTarget) return;
          try {
            await reject({ id: rejectTarget });
            toast.success(t`Pesanan ditolak.`, { description: t`Pesanan tidak akan diproses.` });
          } catch (err) {
            const message = err instanceof Error ? err.message : t`Gagal menolak pesanan.`;
            toast.error(message);
            throw err;
          }
        }}
      />
    </main>
  );
}
