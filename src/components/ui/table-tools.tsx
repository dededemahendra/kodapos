import { Trans, useLingui } from '@lingui/react/macro';
import type { Column, SortingState, Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ListFilter, SlidersHorizontal, X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import { type Filters, filterOptions } from '~/components/ui/data-table-state';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { cn } from '~/lib/utils';

/** What the column is called, taken from its header. */
function columnName<T>(column: Column<T, unknown>): ReactNode {
  const header = column.columnDef.header;
  // Our headers are plain text or `() => <Trans>…`, neither needs the context.
  return typeof header === 'function' ? (header as () => ReactNode)() : (header ?? column.id);
}

/** F opens the filter menu, unless the key belongs to something being typed in. */
function useFilterKey(enabled: boolean, open: () => void) {
  useEffect(() => {
    if (!enabled) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== 'f' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) return;
      e.preventDefault();
      open();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, open]);
}

export function TableTools<T>({
  table,
  rows,
  filters,
  onFilters,
  sorting,
  onSorting,
}: {
  table: Table<T>;
  /** Every row, before filtering, so options never disappear once picked. */
  rows: T[];
  filters: Filters;
  onFilters: (next: Filters) => void;
  sorting: SortingState;
  onSorting: (next: SortingState) => void;
}) {
  const { t } = useLingui();
  const [filterOpen, setFilterOpen] = useState(false);
  const columns = table.getAllLeafColumns();
  const filterable = columns.filter((c) => c.columnDef.meta?.filter);
  const sortable = columns.filter((c) => c.getCanSort());
  // The first column names the row, and the menu column is how you act on it.
  const hideable = columns.slice(1).filter((c) => c.id !== 'actions');
  const sort = sorting[0];
  const filtering = Object.values(filters).some((v) => v.length);
  useFilterKey(filterable.length > 0, () => setFilterOpen(true));

  function toggle(id: string, value: string) {
    const picked = filters[id] ?? [];
    const next = picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value];
    onFilters({ ...filters, [id]: next });
  }

  return (
    <div className="flex items-center gap-[8px]">
      {filterable.length > 0 ? (
        <DropdownMenu open={filterOpen} onOpenChange={setFilterOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={t`Filter`}
              className={cn(filtering && 'bg-secondary')}
            >
              <ListFilter />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[12rem]">
            <DropdownMenuLabel className="flex items-center font-normal text-muted-foreground text-xs">
              <Trans>Tambah filter…</Trans>
              <DropdownMenuShortcut>F</DropdownMenuShortcut>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {filterable.map((column) => (
              <DropdownMenuSub key={column.id}>
                <DropdownMenuSubTrigger>{columnName(column)}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="max-h-64 min-w-[10rem] overflow-y-auto">
                  {filterOptions(rows, column.columnDef.meta?.filter as (row: T) => string).map(
                    ({ value, count }) => (
                      <DropdownMenuCheckboxItem
                        key={value}
                        checked={filters[column.id]?.includes(value) ?? false}
                        onCheckedChange={() => toggle(column.id, value)}
                        // Stay open so several values can be ticked.
                        onSelect={(e) => e.preventDefault()}
                      >
                        {value}
                        <DropdownMenuShortcut>{count}</DropdownMenuShortcut>
                      </DropdownMenuCheckboxItem>
                    )
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="icon-sm" aria-label={t`Tampilan`}>
            <SlidersHorizontal />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72 p-0 text-[13px] md:text-[12px]">
          {sortable.length > 0 ? (
            <div className="flex items-center gap-2 border-border border-b p-3">
              <span className="mr-auto text-muted-foreground">
                <Trans>Urutkan</Trans>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!sort}
                aria-label={t`Balik urutan`}
                className="size-7"
                onClick={() => sort && onSorting([{ id: sort.id, desc: !sort.desc }])}
              >
                {sort?.desc ? <ArrowDown /> : <ArrowUp />}
              </Button>
              <Select
                value={sort?.id ?? ''}
                onValueChange={(id) => onSorting([{ id, desc: sort?.desc ?? false }])}
              >
                <SelectTrigger aria-label={t`Urutkan`} className="h-7 w-32 text-xs">
                  <SelectValue placeholder={t`Tidak ada`} />
                </SelectTrigger>
                <SelectContent>
                  {sortable.map((column) => (
                    <SelectItem key={column.id} value={column.id}>
                      {columnName(column)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          <div className="p-3">
            <p className="mb-2 text-muted-foreground">
              <Trans>Kolom yang tampil</Trans>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {hideable.map((column) => (
                <button
                  key={column.id}
                  type="button"
                  aria-pressed={column.getIsVisible()}
                  onClick={() => column.toggleVisibility()}
                  className={cn(
                    'rounded-full border border-border px-2.5 py-1 transition-colors',
                    column.getIsVisible()
                      ? 'bg-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {columnName(column)}
                </button>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** The filters in force, each removable, so a short list is never a mystery. */
export function ActiveFilters<T>({
  table,
  filters,
  onFilters,
}: {
  table: Table<T>;
  filters: Filters;
  onFilters: (next: Filters) => void;
}) {
  const { t } = useLingui();
  const active = Object.entries(filters).filter(([, values]) => values.length);
  if (!active.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-[8px] pb-2">
      {active.map(([id, values]) => {
        const column = table.getColumn(id);
        return (
          <Button
            key={id}
            type="button"
            variant="secondary"
            size="sm"
            aria-label={t`Hapus filter`}
            onClick={() => onFilters({ ...filters, [id]: [] })}
          >
            {column ? columnName(column) : id}: {values.join(', ')}
            <X />
          </Button>
        );
      })}
      <Button type="button" variant="ghost" size="sm" onClick={() => onFilters({})}>
        <Trans>Hapus semua</Trans>
      </Button>
    </div>
  );
}
