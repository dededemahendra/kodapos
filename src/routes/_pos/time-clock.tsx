import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { Clock, Wallet } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { type ReactNode, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { PageHeader } from '~/components/ui/page-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Spinner } from '~/components/ui/spinner';
import { StatusBadge } from '~/components/ui/status-badge';
import { Toolbar } from '~/components/ui/toolbar';
import { downloadCSV, toCSV } from '~/lib/csv';
import { formatIDR } from '~/lib/money';
import { exportTablePdf } from '~/lib/pdf';
import { toast } from '~/lib/toast';

export const Route = createFileRoute('/_pos/time-clock')({
  component: TimeClockPage,
});

type Preset = 'today' | 'last7' | 'last30';

function formatMinutes(m: number) {
  return `${Math.floor(m / 60)}j ${m % 60}m`;
}

type View = 'attendance' | 'hours' | 'payroll';

function TimeClockPage() {
  // The server gives hours and pay to the owner's account only.
  const isOwner = useQuery(api.cafes.myCafe, {})?.role === 'owner';
  const [view, setView] = useState<View>('attendance');
  const [preset, setPreset] = useState<Preset>('last7');
  // Each view puts its own controls at the right end of the toolbar.
  const [actions, setActions] = useState<HTMLElement | null>(null);
  const report = { preset, onPreset: setPreset, actions };
  // The role can change while a view is open, so it is checked on every render.
  const shown: View = isOwner ? view : 'attendance';

  return (
    <main className="p-4">
      <PageHeader title={<Trans>Jam Kerja</Trans>} />
      {isOwner ? (
        <Toolbar
          filters={[
            { value: 'attendance', label: <Trans>Absen</Trans> },
            { value: 'hours', label: <Trans>Jam kerja</Trans> },
            { value: 'payroll', label: <Trans>Payroll</Trans> },
          ]}
          active={view}
          onFilter={(v) => setView(v as View)}
        >
          <div
            ref={setActions}
            className="flex items-center gap-[8px] *:animate-in *:fade-in-0 *:duration-200"
          />
        </Toolbar>
      ) : null}
      <MotionConfig reducedMotion="user">
        <motion.div
          key={shown}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {shown === 'attendance' ? <ClockSection /> : null}
          {shown === 'hours' ? <ReportSection {...report} /> : null}
          {shown === 'payroll' ? <PayrollSection {...report} /> : null}
        </motion.div>
      </MotionConfig>
    </main>
  );
}

type ReportProps = {
  preset: Preset;
  onPreset: (preset: Preset) => void;
  actions: HTMLElement | null;
};

function PeriodSelect({ preset, onPreset }: Omit<ReportProps, 'actions'>) {
  return (
    <Select value={preset} onValueChange={(v) => onPreset(v as Preset)}>
      <SelectTrigger className="h-8 w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="today">
          <Trans>Hari ini</Trans>
        </SelectItem>
        <SelectItem value="last7">
          <Trans>7 hari</Trans>
        </SelectItem>
        <SelectItem value="last30">
          <Trans>30 hari</Trans>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

function Total({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end gap-2 px-2 pt-3 text-[13px]">
      <span className="text-muted-foreground">
        <Trans>Total</Trans>
      </span>
      <span className="font-semibold tabular-nums">{children}</span>
    </div>
  );
}

type StaffRow = {
  _id: Id<'cafeStaff'>;
  name: string;
  since: number | null;
};

function ClockSection() {
  const { t } = useLingui();
  const staff = useQuery(api.staff.list, {});
  const inNow = useQuery(api.timeClock.currentlyIn, {});
  const clockIn = useMutation(api.timeClock.clockIn);
  const clockOut = useMutation(api.timeClock.clockOut);

  const inByCashier = new Map(inNow?.map((r) => [r.cashierId, r.clockInAt] as const));
  const rows: StaffRow[] | undefined =
    staff === undefined || inNow === undefined
      ? undefined
      : staff
          .filter((s) => !s.archived)
          .map((s) => ({ _id: s._id, name: s.name, since: inByCashier.get(s._id) ?? null }));

  async function onClockIn(cashierId: Id<'cafeStaff'>) {
    try {
      await clockIn({ cashierId });
      toast.success(t`Berhasil clock in.`, { description: t`Jam masuk tercatat.` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal clock in.`);
    }
  }

  async function onClockOut(cashierId: Id<'cafeStaff'>) {
    try {
      await clockOut({ cashierId });
      toast.success(t`Berhasil clock out.`, { description: t`Jam pulang tercatat.` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal clock out.`);
    }
  }

  const columns: ColumnDef<StaffRow, unknown>[] = [
    {
      accessorKey: 'name',
      header: () => <Trans>Staf</Trans>,
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      meta: { filter: (r) => r.name },
    },
    {
      id: 'status',
      accessorFn: (r) => (r.since === null ? 0 : 1),
      header: () => <Trans>Status</Trans>,
      cell: ({ row }) =>
        row.original.since === null ? (
          <StatusBadge variant="muted">
            <Trans>Belum masuk</Trans>
          </StatusBadge>
        ) : (
          <StatusBadge variant="success">
            <Trans>Bekerja</Trans>
          </StatusBadge>
        ),
      meta: { filter: (r) => (r.since === null ? t`Belum masuk` : t`Bekerja`) },
    },
    {
      id: 'since',
      accessorFn: (r) => r.since ?? 0,
      header: () => <Trans>Masuk sejak</Trans>,
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          {row.original.since === null
            ? '-'
            : new Date(row.original.since).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          {row.original.since === null ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7"
              onClick={() => onClockIn(row.original._id)}
            >
              <Trans>Clock in</Trans>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 text-muted-foreground"
              onClick={() => onClockOut(row.original._id)}
            >
              <Trans>Clock out</Trans>
            </Button>
          )}
        </div>
      ),
    },
  ];

  const working = rows?.filter((r) => r.since !== null).length ?? 0;
  const total = rows?.length ?? 0;

  return (
    <div className="flex flex-col gap-2">
      {rows ? (
        <p className="px-1 text-xs text-muted-foreground tabular-nums">
          <Trans>
            {working} dari {total} sedang bekerja
          </Trans>
        </p>
      ) : null}
      <DataTable columns={columns} data={rows} emptyState={null} />
    </div>
  );
}

type ReportRow = {
  cashierName: string;
  sessionCount: number;
  totalMinutes: number;
};

function ReportSection({ preset, onPreset, actions }: ReportProps) {
  const { t } = useLingui();
  const report = useQuery(api.timeClock.report, { range: { preset } });

  const columns = useMemo<ColumnDef<ReportRow, unknown>[]>(
    () => [
      {
        accessorKey: 'cashierName',
        header: () => <Trans>Staf</Trans>,
        cell: ({ row }) => <span>{row.original.cashierName}</span>,
      },
      {
        accessorKey: 'sessionCount',
        header: () => <Trans>Sesi</Trans>,
        cell: ({ row }) => <span className="tabular-nums">{row.original.sessionCount}</span>,
      },
      {
        accessorKey: 'totalMinutes',
        header: () => <Trans>Jam</Trans>,
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMinutes(row.original.totalMinutes)}</span>
        ),
      },
    ],
    []
  );

  function exportCSV() {
    if (!report) return;
    const csv = toCSV(
      report.rows.map((r) => ({
        staff: r.cashierName,
        sessions: r.sessionCount,
        minutes: r.totalMinutes,
      })),
      [
        { key: 'staff', header: t`Staf` },
        { key: 'sessions', header: t`Sesi` },
        { key: 'minutes', header: t`Jam` },
      ]
    );
    downloadCSV('jam-kerja.csv', csv);
  }

  return (
    <>
      {actions
        ? createPortal(
            <>
              <PeriodSelect preset={preset} onPreset={onPreset} />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-muted-foreground"
                onClick={exportCSV}
                disabled={!report || report.rows.length === 0}
              >
                <Trans>Unduh CSV</Trans>
              </Button>
            </>,
            actions
          )
        : null}

      {report === undefined ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : report.rows.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Clock />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Belum ada jam kerja pada rentang ini.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Coba pilih rentang lain.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <DataTable columns={columns} data={report.rows} emptyState={null} />
          <Total>{formatMinutes(report.totalMinutes)}</Total>
        </>
      )}
    </>
  );
}

type PayrollRow = {
  staffId: Id<'cafeStaff'>;
  name: string;
  totalMinutes: number;
  hours: number;
  hourlyRateIDR: number;
  payIDR: number;
};

function PayrollSection({ preset, onPreset, actions }: ReportProps) {
  const { t } = useLingui();
  const payroll = useQuery(api.timeClock.payroll, { range: { preset } });

  const columns = useMemo<ColumnDef<PayrollRow, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: () => <Trans>Nama</Trans>,
        cell: ({ row }) => <span>{row.original.name}</span>,
      },
      {
        accessorKey: 'hours',
        header: () => <Trans>Jam</Trans>,
        cell: ({ row }) => <span className="tabular-nums">{row.original.hours}</span>,
      },
      {
        accessorKey: 'hourlyRateIDR',
        header: () => <Trans>Tarif/jam</Trans>,
        cell: ({ row }) => (
          <span className="tabular-nums">{formatIDR(row.original.hourlyRateIDR)}</span>
        ),
      },
      {
        accessorKey: 'payIDR',
        header: () => <Trans>Bayar</Trans>,
        cell: ({ row }) => <span className="tabular-nums">{formatIDR(row.original.payIDR)}</span>,
      },
    ],
    []
  );

  function exportCSV() {
    if (!payroll) return;
    const csv = toCSV(
      payroll.rows.map((r) => ({
        name: r.name,
        hours: r.hours,
        rate: r.hourlyRateIDR,
        pay: r.payIDR,
      })),
      [
        { key: 'name', header: t`Nama` },
        { key: 'hours', header: t`Jam` },
        { key: 'rate', header: t`Tarif/jam` },
        { key: 'pay', header: t`Bayar` },
      ]
    );
    downloadCSV(`payroll-${payroll.fromKey}-${payroll.toKey}.csv`, csv);
  }

  async function exportPDF() {
    if (!payroll) return;
    // PDF document content is intentionally English (printable export).
    await exportTablePdf({
      // eslint-disable-next-line lingui/no-unlocalized-strings
      filename: 'payroll.pdf',
      // eslint-disable-next-line lingui/no-unlocalized-strings
      title: 'Payroll',
      subtitle: `${payroll.fromKey} to ${payroll.toKey}`,
      columns: [
        // eslint-disable-next-line lingui/no-unlocalized-strings
        { key: 'name', header: 'Name' },
        // eslint-disable-next-line lingui/no-unlocalized-strings
        { key: 'hours', header: 'Hours' },
        // eslint-disable-next-line lingui/no-unlocalized-strings
        { key: 'rate', header: 'Rate' },
        // eslint-disable-next-line lingui/no-unlocalized-strings
        { key: 'pay', header: 'Pay' },
      ],
      rows: payroll.rows.map((r) => ({
        name: r.name,
        hours: r.hours,
        rate: formatIDR(r.hourlyRateIDR),
        pay: formatIDR(r.payIDR),
      })),
      numericKeys: ['rate', 'pay'],
      // eslint-disable-next-line lingui/no-unlocalized-strings
      footRows: [['', '', 'Total', formatIDR(payroll.totalPayIDR)]],
    });
  }

  const isEmpty = payroll !== undefined && payroll.rows.length === 0;

  return (
    <>
      {actions
        ? createPortal(
            <>
              <PeriodSelect preset={preset} onPreset={onPreset} />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-muted-foreground"
                onClick={exportCSV}
                disabled={!payroll || payroll.rows.length === 0}
              >
                <Trans>Unduh CSV</Trans>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-muted-foreground"
                onClick={() => void exportPDF()}
                disabled={!payroll || payroll.rows.length === 0}
              >
                <Trans>Unduh PDF</Trans>
              </Button>
            </>,
            actions
          )
        : null}

      {payroll === undefined ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isEmpty ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Wallet />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Belum ada payroll pada rentang ini.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Atur tarif per jam staf dan catat jam kerja.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <DataTable columns={columns} data={payroll.rows} emptyState={null} />
          <Total>{formatIDR(payroll.totalPayIDR)}</Total>
        </>
      )}
    </>
  );
}
