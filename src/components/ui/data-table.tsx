import { Trans } from '@lingui/react/macro';
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Row,
  type RowData,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  ChevronUp,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Skeleton } from '~/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import { ActiveFilters, TableTools } from '~/components/ui/table-tools';
import { getRowsPerPage } from '~/lib/interface-preferences';
import { cn } from '~/lib/utils';
import { type Filters, filterRows, rowId, tableViewState } from './data-table-state';

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Set to offer this column as a filter: the text a row is filtered by. */
    filter?: (row: TData) => string;
  }
}

/** Which columns are hidden, remembered per page on this device. */
function useHiddenColumns(key: string) {
  const [visibility, setVisibility] = useState<VisibilityState>({});
  useEffect(() => {
    try {
      setVisibility(JSON.parse(localStorage.getItem(key) ?? '{}'));
    } catch {
      // Storage can be blocked; the default is every column.
    }
  }, [key]);
  useEffect(() => {
    try {
      if (Object.keys(visibility).length) localStorage.setItem(key, JSON.stringify(visibility));
    } catch {
      // Same: remembering is a convenience.
    }
  }, [key, visibility]);
  return [visibility, setVisibility] as const;
}

const MotionRow = motion.create(TableRow);
// Sorting is frequent, so rows move quickly; new rows only fade.
const ROW_TRANSITION = {
  layout: { duration: 0.2, ease: [0.77, 0, 0.175, 1] },
  opacity: { duration: 0.15, ease: [0.23, 1, 0.32, 1] },
} as const;

export interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  /** undefined === loading (Convex useQuery contract). */
  data: T[] | undefined;
  /** Rendered when data is an empty array. */
  emptyState: ReactNode;
  /** Per-row className, e.g. tint low-stock rows. */
  getRowClassName?: (row: T) => string;
  /** Makes each row open something, by click or Enter. */
  onRowClick?: (row: T) => void;
  /** Initial sort, e.g. [{ id: 'name', desc: false }]. */
  initialSort?: SortingState;
  /** Skeleton row count while loading. */
  skeletonRows?: number;
  /** Rows per page (client-side pagination). Controls appear only when there
   * is more than one page. */
  pageSize?: number;
}

export function DataTable<T>({
  columns,
  data,
  emptyState,
  getRowClassName,
  onRowClick,
  initialSort = [],
  skeletonRows = 6,
  pageSize = getRowsPerPage(),
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>(initialSort);
  const view = tableViewState(data);
  const [filters, setFilters] = useState<Filters>({});
  const ids = columns.map((c) => c.id ?? ('accessorKey' in c ? String(c.accessorKey) : ''));
  const [columnVisibility, setColumnVisibility] = useHiddenColumns(`columns:${ids.join()}`);

  const getters = Object.fromEntries(
    columns.flatMap((c, i) => (c.meta?.filter ? [[ids[i] as string, c.meta.filter]] : []))
  );
  // Recomputed only when the data or the picks change, so paging stays put.
  // biome-ignore lint/correctness/useExhaustiveDependencies: getters follow columns
  const shown = useMemo(() => filterRows(data ?? [], getters, filters), [data, filters, columns]);

  // Toolbars leave a slot for the tools; tables without one get their own row.
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setSlot(document.getElementById('table-tools')), []);

  const table = useReactTable({
    data: shown,
    columns,
    getRowId: rowId,
    state: { sorting, columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const pageCount = table.getPageCount();
  const pageIndex = table.getState().pagination.pageIndex;
  const currentPageSize = table.getState().pagination.pageSize;
  const totalRows = table.getFilteredRowModel().rows.length;
  const fromRow = totalRows === 0 ? 0 : pageIndex * currentPageSize + 1;
  const toRow = Math.min((pageIndex + 1) * currentPageSize, totalRows);
  const PAGE_SIZES = [10, 20, 50, 100];
  // Rows are only re-measured when their order changes.
  const order = table
    .getRowModel()
    .rows.map((row) => row.id)
    .join();

  const tools =
    view === 'data' ? (
      <TableTools
        table={table}
        rows={data ?? []}
        filters={filters}
        onFilters={setFilters}
        sorting={sorting}
        onSorting={setSorting}
      />
    ) : null;

  return (
    <div className="rounded-lg border bg-card in-data-app-panel:rounded-none in-data-app-panel:border-0 in-data-app-panel:bg-transparent">
      {slot ? (
        createPortal(tools, slot)
      ) : tools ? (
        <div className="flex justify-end px-2 pt-2 pb-3 in-data-app-panel:px-0">{tools}</div>
      ) : null}
      <ActiveFilters table={table} filters={filters} onFilters={setFilters} />
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      canSort
                        ? sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : 'none'
                        : undefined
                    }
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 hover:text-foreground"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sorted === 'asc' ? (
                          <ChevronUp className="size-3.5" />
                        ) : sorted === 'desc' ? (
                          <ChevronDown className="size-3.5" />
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" />
                        )}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {view === 'loading' ? (
            Array.from({ length: skeletonRows }).map((_, r) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows are positional and never reorder
              <TableRow key={`skeleton-${r}`}>
                {columns.map((_col, c) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton cells are positional and never reorder
                  <TableCell key={`skeleton-${r}-${c}`}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : view === 'data' && shown.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-8 text-center">
                <p className="mb-2 text-muted-foreground text-sm">
                  <Trans>Tidak ada yang cocok dengan filter ini.</Trans>
                </p>
                <Button type="button" variant="outline" size="sm" onClick={() => setFilters({})}>
                  <Trans>Hapus semua</Trans>
                </Button>
              </TableCell>
            </TableRow>
          ) : view === 'empty' ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="p-0">
                {emptyState}
              </TableCell>
            </TableRow>
          ) : (
            <MotionConfig reducedMotion="user">
              {table.getRowModel().rows.map((row: Row<T>) => (
                <MotionRow
                  key={row.id}
                  layout="position"
                  layoutDependency={order}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={ROW_TRANSITION}
                  className={cn(onRowClick && 'cursor-pointer', getRowClassName?.(row.original))}
                  {...(onRowClick && {
                    tabIndex: 0,
                    onClick: () => onRowClick(row.original),
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' && e.target === e.currentTarget) {
                        onRowClick(row.original);
                      }
                    },
                  })}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </MotionRow>
              ))}
            </MotionConfig>
          )}
        </TableBody>
      </Table>
      {view === 'data' && totalRows > 10 ? (
        <div className="flex flex-col gap-3 border-t px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="tabular-nums text-muted-foreground">
            <Trans>
              Menampilkan {fromRow}-{toRow} dari {totalRows}
            </Trans>
          </span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">
                <Trans>Baris</Trans>
              </span>
              <Select
                value={String(currentPageSize)}
                onValueChange={(v) => table.setPageSize(Number(v))}
              >
                <SelectTrigger className="h-8 w-[4.5rem]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span className="tabular-nums text-muted-foreground">
              <Trans>
                Halaman {pageIndex + 1} dari {pageCount}
              </Trans>
            </span>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsLeft />
                <span className="sr-only">
                  <Trans>Halaman pertama</Trans>
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft />
                <span className="sr-only">
                  <Trans>Sebelumnya</Trans>
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronRight />
                <span className="sr-only">
                  <Trans>Berikutnya</Trans>
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => table.setPageIndex(pageCount - 1)}
                disabled={!table.getCanNextPage()}
              >
                <ChevronsRight />
                <span className="sr-only">
                  <Trans>Halaman terakhir</Trans>
                </span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
