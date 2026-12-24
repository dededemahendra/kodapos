import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useAction, usePaginatedQuery, useQuery } from 'convex/react';
import { ArrowLeft, History, Mail } from 'lucide-react';
import { useState } from 'react';
import { RequirePermission } from '~/components/permission/require-permission';
import { ShiftOrderList } from '~/components/shift/shift-order-list';
import { PinGate } from '~/components/staff/pin-gate';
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
import { Label } from '~/components/ui/label';
import { PageHeader } from '~/components/ui/page-header';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { Spinner } from '~/components/ui/spinner';
import { formatIDR } from '~/lib/money';
import { toast } from '~/lib/toast';
import { cn } from '~/lib/utils';

export const Route = createFileRoute('/_pos/shifts')({
  component: ShiftsPage,
});

function ShiftsPage() {
  return (
    <RequirePermission perm="canViewReports">
      <PinGate>
        <ShiftHistoryPage />
      </PinGate>
    </RequirePermission>
  );
}

function formatDuration(ms: number): string {
  const mins = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}j ${m}m` : `${m}m`;
}

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Per-row "Email ringkasan" control: a popover with an email input + Kirim. */
function EmailSummaryButton({
  shiftId,
  defaultEmail,
}: {
  shiftId: Id<'shifts'>;
  defaultEmail: string;
}) {
  const { t } = useLingui();
  const send = useAction(api.email.sendShiftSummary);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState(defaultEmail);
  const [sending, setSending] = useState(false);

  async function handleSend() {
    const to = email.trim();
    if (!to) return;
    setSending(true);
    try {
      await send({ shiftId, to });
      toast.success(t`Ringkasan dikirim.`, { description: t`Cek kotak masuk penerima.` });
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal mengirim ringkasan.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-muted-foreground"
          aria-label={t`Email ringkasan`}
          title={t`Email ringkasan`}
        >
          <Mail className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-2">
        <Label htmlFor={`summary-email-${shiftId}`} className="text-xs">
          <Trans>Email penerima ringkasan</Trans>
        </Label>
        <Input
          id={`summary-email-${shiftId}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@contoh.com"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <Button
          type="button"
          size="sm"
          className="w-full"
          disabled={sending || email.trim().length === 0}
          onClick={handleSend}
        >
          {sending && <Spinner data-icon="inline-start" />}
          <Trans>Kirim</Trans>
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function ShiftHistoryPage() {
  const open = useQuery(api.shifts.current, {});
  const settings = useQuery(api.settings.get);
  const summaryEmail = settings?.notifications?.summaryEmail ?? '';
  const { results, status, loadMore } = usePaginatedQuery(
    api.shifts.listClosed,
    {},
    { initialNumItems: 20 }
  );
  const [selected, setSelected] = useState<Id<'shifts'> | null>(null);
  const sessions = useQuery(
    api.cashierSessions.listForShift,
    selected ? { shiftId: selected } : 'skip'
  );

  if (selected) {
    return (
      <main key="detail" className="flex animate-in flex-col gap-3 p-4 fade-in-0 duration-200">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 self-start text-muted-foreground"
          onClick={() => setSelected(null)}
        >
          <ArrowLeft />
          <Trans>Daftar shift</Trans>
        </Button>
        {sessions && sessions.length > 0 ? (
          <div className="flex flex-col gap-2">
            <h2 className="px-1 text-xs font-medium text-muted-foreground">
              <Trans>Riwayat kasir</Trans>
            </h2>
            <ul className="divide-y rounded-[10px] border bg-card text-[13px]">
              {sessions.map((s) => (
                <li key={s._id} className="flex h-9 items-center justify-between gap-3 px-3">
                  <span>
                    {s.cashierName}
                    <span className="text-muted-foreground">
                      {' · '}
                      {s.type === 'login' ? (
                        <Trans>Masuk</Trans>
                      ) : s.type === 'switch' ? (
                        <Trans>Ganti</Trans>
                      ) : (
                        <Trans>Keluar</Trans>
                      )}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {new Date(s.at).toLocaleTimeString('id-ID')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <ShiftOrderList shiftId={selected} />
      </main>
    );
  }

  type ShiftRow = (typeof results)[number];
  const columns: ColumnDef<ShiftRow, unknown>[] = [
    {
      accessorKey: 'cashierName',
      header: () => <Trans>Kasir</Trans>,
      cell: ({ row }) => <span className="font-medium">{row.original.cashierName}</span>,
      meta: { filter: (s) => s.cashierName },
    },
    {
      accessorKey: 'openedAt',
      header: () => <Trans>Waktu</Trans>,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="tabular-nums">
            {new Date(s.openedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
            <div className="text-xs text-muted-foreground">
              {clock(s.openedAt)} – {clock(s.closedAt)} · {formatDuration(s.closedAt - s.openedAt)}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'ordersCount',
      header: () => <Trans>Pesanan</Trans>,
      cell: ({ row }) => <span className="tabular-nums">{row.original.ordersCount}</span>,
    },
    {
      id: 'counted',
      accessorFn: (s) => s.countedCashIDR ?? 0,
      header: () => <Trans>Kas dihitung</Trans>,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="tabular-nums">
            {s.countedCashIDR !== null ? formatIDR(s.countedCashIDR) : '-'}
            {/* Offline cash that landed after this shift was counted. Shown so
                the recomputed expected cash is explainable rather than looking
                like a number that quietly moved. */}
            {s.lateCashIDR > 0 ? (
              <div className="text-xs text-warning">
                <Trans>Penjualan offline masuk setelah tutup</Trans>: {formatIDR(s.lateCashIDR)}
              </div>
            ) : null}
            {s.queuedCashIDR > 0 && s.lateCashIDR < s.queuedCashIDR ? (
              <div className="text-xs text-warning">
                <Trans>Belum terkirim saat tutup</Trans>:{' '}
                {formatIDR(s.queuedCashIDR - s.lateCashIDR)}
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      id: 'variance',
      accessorFn: (s) => s.varianceIDR ?? 0,
      header: () => <Trans>Selisih</Trans>,
      cell: ({ row }) => {
        const v = row.original.varianceIDR;
        if (v === null) return <span className="text-muted-foreground">-</span>;
        return (
          <span
            className={cn(
              'tabular-nums',
              v === 0 && 'text-muted-foreground',
              v > 0 && 'text-success',
              v < 0 && 'text-destructive'
            )}
          >
            {v > 0 ? `+${formatIDR(v)}` : formatIDR(v)}{' '}
            {v > 0 ? <Trans>(Lebih)</Trans> : v < 0 ? <Trans>(Kurang)</Trans> : null}
          </span>
        );
      },
    },
    {
      accessorKey: 'salesTotalIDR',
      header: () => <Trans>Penjualan</Trans>,
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">{formatIDR(row.original.salesTotalIDR)}</span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        // The popover is inside the row, so its clicks and keys stop here.
        // biome-ignore lint/a11y/noStaticElementInteractions: only stops bubbling
        <div
          className="flex justify-end"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <EmailSummaryButton
            key={summaryEmail}
            shiftId={row.original._id}
            defaultEmail={summaryEmail}
          />
        </div>
      ),
    },
  ];

  return (
    <main className="flex flex-col gap-3 p-4">
      <PageHeader title={<Trans>Riwayat Shift</Trans>} />

      {open ? (
        <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-success" />
          <span className="font-medium text-foreground">
            <Trans>Sedang berjalan</Trans>
          </span>
          <span className="tabular-nums">{new Date(open.openedAt).toLocaleString('id-ID')}</span>
        </p>
      ) : null}

      <DataTable
        columns={columns}
        data={status === 'LoadingFirstPage' ? undefined : results}
        onRowClick={(s) => setSelected(s._id)}
        emptyState={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <History />
              </EmptyMedia>
              <EmptyTitle>
                <Trans>Belum ada shift yang ditutup.</Trans>
              </EmptyTitle>
              <EmptyDescription>
                <Trans>Shift akan muncul di sini setelah ditutup.</Trans>
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />

      {status === 'CanLoadMore' ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 self-center text-muted-foreground"
          onClick={() => loadMore(20)}
        >
          <Trans>Muat lebih banyak</Trans>
        </Button>
      ) : null}
    </main>
  );
}
