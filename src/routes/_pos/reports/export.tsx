import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { FileSpreadsheet } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';
import {
  AmountRowsSkeleton,
  ExportButtons,
  ReportActions,
  ReportStats,
} from '~/components/reports/report-ui';
import { useReportRange } from '~/components/reports/use-report-range';
import { SettingsSection } from '~/components/settings/primitives';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { downloadCSV, toCSV } from '~/lib/csv';
import { formatIDR } from '~/lib/money';
import { exportTablePdf } from '~/lib/pdf';
import { toast } from '~/lib/toast';

export const Route = createFileRoute('/_pos/reports/export')({
  component: AccountingExport,
});

type EntryType = 'sale' | 'expense' | 'other_income' | 'refund' | 'purchase';

type Entry = {
  at: number;
  dateKey: string;
  type: EntryType;
  ref: string;
  description: string;
  account: string;
  method?: string;
  inflowIDR: number;
  outflowIDR: number;
};

// Translated badge labels for the on-screen table.
function typeLabel(type: EntryType): ReactNode {
  switch (type) {
    case 'sale':
      return <Trans>Penjualan</Trans>;
    case 'refund':
      return <Trans>Pengembalian</Trans>;
    case 'expense':
      return <Trans>Pengeluaran</Trans>;
    case 'other_income':
      return <Trans>Pendapatan Lain</Trans>;
    case 'purchase':
      return <Trans>Pembelian</Trans>;
  }
}

function methodLabel(method: string): ReactNode {
  switch (method) {
    case 'cash':
      return <Trans>Tunai</Trans>;
    case 'qris_static':
      return <Trans>QRIS statis</Trans>;
    case 'qris_dynamic':
      return <Trans>QRIS dinamis</Trans>;
    case 'split':
      return <Trans>Bagi pembayaran</Trans>;
    default:
      return method;
  }
}

function AccountingExport() {
  const { t } = useLingui();
  const { range } = useReportRange();
  const data = useQuery(api.accounting.ledger, { range });

  // Plain-text type labels keyed by the DB value for CSV export (off-screen, so
  // the translated ReactNode labels above can't be reused).
  const typeText: Record<EntryType, string> = {
    sale: t`Penjualan`,
    refund: t`Pengembalian`,
    expense: t`Pengeluaran`,
    other_income: t`Pendapatan Lain`,
    purchase: t`Pembelian`,
  };

  const columns = useMemo<ColumnDef<Entry, unknown>[]>(
    () => [
      {
        accessorKey: 'at',
        header: () => <Trans>Tanggal</Trans>,
        cell: ({ row }) => (
          <span className="text-sm">{new Date(row.original.at).toLocaleDateString('id-ID')}</span>
        ),
      },
      {
        accessorKey: 'type',
        header: () => <Trans>Tipe</Trans>,
        cell: ({ row }) => <Badge variant="secondary">{typeLabel(row.original.type)}</Badge>,
      },
      {
        accessorKey: 'description',
        header: () => <Trans>Keterangan</Trans>,
        cell: ({ row }) => <span className="text-sm">{row.original.description}</span>,
      },
      {
        accessorKey: 'account',
        header: () => <Trans>Akun</Trans>,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">{row.original.account}</span>
        ),
      },
      {
        accessorKey: 'method',
        header: () => <Trans>Metode</Trans>,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {row.original.method ? methodLabel(row.original.method) : '-'}
          </span>
        ),
      },
      {
        accessorKey: 'inflowIDR',
        header: () => (
          <div className="text-right">
            <Trans>Uang Masuk</Trans>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            {row.original.inflowIDR ? formatIDR(row.original.inflowIDR) : '-'}
          </div>
        ),
      },
      {
        accessorKey: 'outflowIDR',
        header: () => (
          <div className="text-right">
            <Trans>Uang Keluar</Trans>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            {row.original.outflowIDR ? formatIDR(row.original.outflowIDR) : '-'}
          </div>
        ),
      },
    ],
    []
  );

  function exportCSV() {
    if (!data) return;
    const rows = data.entries.map((e) => ({
      Tanggal: e.dateKey,
      Tipe: typeText[e.type],
      Ref: e.ref,
      Keterangan: e.description,
      Akun: e.account,
      Metode: e.method ?? '',
      Masuk: e.inflowIDR || '',
      Keluar: e.outflowIDR || '',
    }));
    const csv = toCSV(rows, [
      { key: 'Tanggal', header: t`Tanggal` },
      { key: 'Tipe', header: t`Tipe` },
      { key: 'Ref', header: 'Ref' },
      { key: 'Keterangan', header: t`Keterangan` },
      { key: 'Akun', header: t`Akun` },
      { key: 'Metode', header: t`Metode` },
      { key: 'Masuk', header: t`Uang Masuk` },
      { key: 'Keluar', header: t`Uang Keluar` },
    ]);
    downloadCSV(`buku-besar-${data.fromKey}-${data.toKey}.csv`, csv);
  }

  // English type labels for the off-catalog PDF document.
  const typeEnglish: Record<EntryType, string> = {
    sale: 'Sale',
    refund: 'Refund',
    expense: 'Expense',
    other_income: 'Other income',
    purchase: 'Purchase',
  };

  async function exportPDF() {
    if (!data) return;
    try {
      const rows = data.entries.map((e) => ({
        date: e.dateKey,
        type: typeEnglish[e.type],
        ref: e.ref,
        description: e.description,
        account: e.account,
        method: e.method ?? '',
        inflow: e.inflowIDR ? formatIDR(e.inflowIDR) : '',
        outflow: e.outflowIDR ? formatIDR(e.outflowIDR) : '',
      }));
      await exportTablePdf({
        filename: `buku-besar-${data.fromKey}-${data.toKey}.pdf`,
        title: 'Ledger',
        subtitle: `${data.fromKey} to ${data.toKey}`,
        columns: [
          { key: 'date', header: 'Date' },
          { key: 'type', header: 'Type' },
          { key: 'ref', header: 'Ref' },
          { key: 'description', header: 'Description' },
          { key: 'account', header: 'Account' },
          { key: 'method', header: 'Method' },
          { key: 'inflow', header: 'Inflow' },
          { key: 'outflow', header: 'Outflow' },
        ],
        rows,
        numericKeys: ['inflow', 'outflow'],
        footRows: [
          [
            '',
            '',
            '',
            '',
            '',
            'Total',
            formatIDR(data.summary.inflowIDR),
            formatIDR(data.summary.outflowIDR),
          ],
          ['', '', '', '', '', 'Net', formatIDR(data.summary.netIDR), ''],
        ],
      });
    } catch {
      toast.error(t`Gagal mengunduh PDF.`);
    }
  }

  const saleCount = data?.entries.filter((e) => e.type === 'sale').length ?? 0;
  const reversed = useMemo(() => (data ? [...data.entries].reverse() : []), [data]);

  return (
    <div className="space-y-4">
      <ReportActions>
        <ExportButtons
          onCSV={exportCSV}
          onPDF={exportPDF}
          disabled={!data || data.entries.length === 0}
          csvLabel={<Trans>Unduh Buku Besar (CSV)</Trans>}
        />
      </ReportActions>

      {data ? (
        <>
          <ReportStats
            threeUp
            items={[
              {
                key: 'in',
                label: <Trans>Arus Masuk</Trans>,
                value: formatIDR(data.summary.inflowIDR),
              },
              {
                key: 'out',
                label: <Trans>Arus Keluar</Trans>,
                value: formatIDR(data.summary.outflowIDR),
              },
              {
                key: 'net',
                label: <Trans>Bersih</Trans>,
                value: formatIDR(data.summary.netIDR),
                negative: data.summary.netIDR < 0,
              },
              { key: 'count', label: <Trans>Transaksi</Trans>, value: data.entries.length },
              {
                key: 'average',
                label: <Trans>Rata-rata penjualan</Trans>,
                value: saleCount ? formatIDR(Math.round(data.summary.salesIDR / saleCount)) : '-',
              },
              {
                key: 'margin',
                label: <Trans>Margin bersih</Trans>,
                value: data.summary.inflowIDR
                  ? `${Math.round((data.summary.netIDR / data.summary.inflowIDR) * 100)}%`
                  : '-',
                negative: data.summary.netIDR < 0,
              },
            ]}
          />
          <SettingsSection title={<Trans>Rincian</Trans>}>
            <dl className="divide-y">
              {[
                { key: 'sales', label: <Trans>Penjualan</Trans>, value: data.summary.salesIDR },
                {
                  key: 'income',
                  label: <Trans>Pendapatan Lain</Trans>,
                  value: data.summary.otherIncomeIDR,
                },
                {
                  key: 'refunds',
                  label: <Trans>Pengembalian</Trans>,
                  value: data.summary.refundsIDR,
                },
                {
                  key: 'expenses',
                  label: <Trans>Pengeluaran</Trans>,
                  value: data.summary.expensesIDR,
                },
                {
                  key: 'purchases',
                  label: <Trans>Pembelian</Trans>,
                  value: data.summary.purchasesIDR,
                },
              ].map((row) => (
                <div key={row.key} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt>{row.label}</dt>
                  <dd className="tabular-nums">{formatIDR(row.value)}</dd>
                </div>
              ))}
            </dl>
          </SettingsSection>
        </>
      ) : (
        <>
          <ReportStats
            threeUp
            items={[
              { key: 'in', label: <Trans>Arus Masuk</Trans>, value: undefined },
              { key: 'out', label: <Trans>Arus Keluar</Trans>, value: undefined },
              { key: 'net', label: <Trans>Bersih</Trans>, value: undefined },
              { key: 'count', label: <Trans>Transaksi</Trans>, value: undefined },
              { key: 'average', label: <Trans>Rata-rata penjualan</Trans>, value: undefined },
              { key: 'margin', label: <Trans>Margin bersih</Trans>, value: undefined },
            ]}
          />
          <SettingsSection title={<Trans>Rincian</Trans>}>
            <AmountRowsSkeleton rows={5} />
          </SettingsSection>
        </>
      )}

      {data?.entries.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSpreadsheet />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Belum ada transaksi.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Coba ubah rentang tanggal di atas.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <DataTable columns={columns} data={data && reversed} emptyState={null} />
      )}
    </div>
  );
}
