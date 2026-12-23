import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { ChefHat } from 'lucide-react';
import { ORDER_TYPE_OPTIONS } from '~/components/sale/order-types';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { CardGridSkeleton } from '~/components/ui/loading-skeletons';
import { PageHeader } from '~/components/ui/page-header';
import { cn } from '~/lib/utils';

export const Route = createFileRoute('/_pos/kitchen')({ component: KitchenPage });

function orderTypeLabel(orderType: 'dine_in' | 'takeaway' | 'pickup' | undefined) {
  return ORDER_TYPE_OPTIONS.find((o) => o.value === orderType)?.label ?? orderType;
}

function KitchenPage() {
  const tickets = useQuery(api.kitchen.tickets, {});
  const advance = useMutation(api.kitchen.advance);

  // Oldest first within each stage, so the longest wait is read first.
  const oldestFirst = [...(tickets ?? [])].sort((a, b) => a.createdAtClient - b.createdAtClient);
  const groups = [
    { status: 'new', label: <Trans>Dimasak</Trans>, dot: 'bg-warning' },
    { status: 'ready', label: <Trans>Siap</Trans>, dot: 'bg-success' },
  ]
    .map((g) => ({ ...g, tickets: oldestFirst.filter((t) => t.kitchenStatus === g.status) }))
    .filter((g) => g.tickets.length > 0);

  return (
    <main className="p-4">
      <PageHeader title={<Trans>Dapur</Trans>} />

      {tickets === undefined ? (
        <CardGridSkeleton count={8} />
      ) : tickets.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ChefHat />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Tidak ada pesanan di dapur.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Pesanan baru akan muncul di sini saat dibayar.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <section key={group.status} className="flex flex-col gap-2">
              <h2 className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span aria-hidden className={cn('size-1.5 rounded-full', group.dot)} />
                {group.label}
                <span className="tabular-nums opacity-70">{group.tickets.length}</span>
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {group.tickets.map((t) => (
                  <Card
                    key={t._id}
                    className="flex animate-in flex-col gap-2 rounded-[10px] p-3 fade-in-0 duration-200"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold">
                        {t.tableName ?? orderTypeLabel(t.orderType)}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {new Date(t.createdAtClient).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <ul className="flex flex-col gap-1 text-[13px]">
                      {t.lines.map((l, i) => (
                        <li key={i}>
                          <span className="tabular-nums text-muted-foreground">{l.qty}×</span>{' '}
                          {l.nameSnapshot}
                          {l.modifiers.length > 0 ? (
                            <ul className="ml-5 flex flex-col text-xs text-muted-foreground">
                              {l.modifiers.map((m, j) => (
                                <li key={j}>{m}</li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex justify-end pt-1">
                      {group.status === 'new' ? (
                        <Button
                          type="button"
                          size="sm"
                          className="h-9 min-w-24"
                          onClick={() => advance({ orderId: t._id, status: 'ready' })}
                        >
                          <Trans>Siap</Trans>
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-9 min-w-24"
                          onClick={() => advance({ orderId: t._id, status: 'done' })}
                        >
                          <Trans>Selesai</Trans>
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
