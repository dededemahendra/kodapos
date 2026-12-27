import { useLingui } from '@lingui/react/macro';
import {
  ChevronDown,
  ChevronsUpDown,
  ListFilter,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  SquarePen,
  X,
} from 'lucide-react';
import { type ComponentProps, type CSSProperties, Fragment, type ReactNode, useState } from 'react';
import { navGroups } from '~/components/app-shared';
import { Button } from '~/components/ui/button';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import { cn } from '~/lib/utils';

/**
 * Frames for the product drawings. They are built from the app's own parts
 * (sidebar menu, buttons, tables, pills) and its own colours, so a drawing
 * looks like the screen it stands for. `data-app-scene` restores the app's
 * colours inside the darker public pages.
 */

/** A button that is only drawn: it cannot be clicked, focused or read out. */
export function Still(props: ComponentProps<typeof Button>) {
  return <Button inert {...props} />;
}

const ROW =
  'flex h-[28px] items-center gap-[6px] rounded-[8px] px-[8px] text-[13px] [font-weight:500] [&>svg]:size-[14px]';

function Caret({ open }: { open?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 8"
      className={cn('size-[8px]! shrink-0', !open && '-rotate-90')}
    >
      <path d="M1 2.5h6L4 6z" fill="currentColor" />
    </svg>
  );
}

function Sidebar({ path }: { path: string }) {
  const { i18n } = useLingui();
  return (
    <div
      inert
      className="hidden w-[244px] shrink-0 overflow-hidden text-sidebar-foreground lg:block"
    >
      <div className="flex items-center gap-[4px] px-[12px] pt-[16px] pb-[17px]">
        <span className="mr-auto flex h-[28px] items-center gap-[6px] rounded-[8px] bg-secondary/60 pr-[8px] pl-[4px] text-[13px] font-medium text-heading">
          <span className="flex size-[20px] items-center justify-center rounded-full bg-selected text-[11px] font-semibold text-selected-foreground">
            R
          </span>
          Rona Sore
          <ChevronDown className="size-[12px] text-muted-foreground" />
        </span>
        <span className="flex size-[28px] items-center justify-center">
          <Search className="size-[14px]" />
        </span>
        <span className="flex size-[28px] items-center justify-center rounded-full bg-secondary text-heading">
          <SquarePen className="size-[14px]" />
        </span>
      </div>
      {navGroups.map((group, index) => (
        <div
          key={group.label?.id ?? index}
          className={cn('space-y-px px-[12px]', index > 0 && 'mt-[17px]')}
        >
          {index > 0 && group.label ? (
            <p className="mb-[2px] flex h-[28px] items-center gap-[6px] px-[9px] text-[12px] font-medium">
              {i18n._(group.label)}
              <Caret open />
            </p>
          ) : null}
          {group.items.map((item) => {
            const nested = item.subItems && !item.opensAt ? item.subItems : null;
            const open = nested?.some((sub) => sub.path === path) ?? false;
            const active = (item.opensAt ?? item.path) === path;
            return (
              <Fragment key={item.title.id}>
                <p className={cn(ROW, active && 'bg-sidebar-accent text-heading')}>
                  {item.icon}
                  {i18n._(item.title)}
                  {nested ? <Caret open={open} /> : null}
                </p>
                {open
                  ? nested?.map((sub) => (
                      <p
                        key={sub.title.id}
                        className={cn(
                          ROW,
                          'ml-[18px]',
                          sub.path === path && 'bg-sidebar-accent text-heading'
                        )}
                      >
                        {sub.icon}
                        {i18n._(sub.title)}
                      </p>
                    ))
                  : null}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function PageBody({
  title,
  actions,
  children,
}: {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b pr-[12px] pl-[18px]">
        <p className="text-[13px] font-medium whitespace-nowrap text-heading">{title}</p>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </>
  );
}

/** A management screen with its sidebar. Fills the top of a page. */
export function AppWindow({
  path,
  ...page
}: {
  path: string;
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-app-scene
      className="absolute top-0 left-0 flex h-[760px] w-[1000px] origin-top-left scale-[0.672] overflow-hidden rounded-[16px] border bg-sidebar md:h-full md:w-full md:scale-100"
    >
      <Sidebar path={path} />
      <div
        data-app-panel
        className="m-[8px] min-w-0 flex-1 overflow-hidden rounded-[12px] border bg-background text-sm lg:ml-0"
      >
        <PageBody {...page} />
      </div>
    </div>
  );
}

/**
 * The same screen without its sidebar. It fits its panel on larger screens and
 * runs off the edge on phones. `fit` keeps it inside on phones too, for screens
 * whose right side matters; `bleed` lets it run off everywhere.
 */
export function AppPanel({
  width = 720,
  fit,
  bleed,
  ...page
}: {
  width?: number;
  fit?: boolean;
  bleed?: boolean;
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-app-scene
      data-app-panel
      className={cn(
        'mk-panel absolute top-[40px] left-[24px] overflow-hidden rounded-[12px] border bg-background text-sm md:top-[56px] md:left-[48px]',
        bleed && 'w-(--panel-width)',
        fit && 'right-[24px] max-w-(--panel-width) md:right-[48px]',
        !bleed && !fit && 'w-(--panel-width) md:right-[48px] md:w-auto md:max-w-(--panel-width)'
      )}
      style={{ '--panel-width': `${width}px` } as CSSProperties}
    >
      <PageBody {...page} />
    </div>
  );
}

/** A dialog, as it opens over the app. */
export function Popup({
  title,
  description,
  className,
  onClose,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
  /** Without it the cross is only drawn. */
  onClose?: (() => void) | undefined;
  children: ReactNode;
}) {
  const { t } = useLingui();
  return (
    <div
      data-app-scene
      className={cn(
        'relative grid w-[384px] max-w-full gap-4 rounded-[12px] border bg-card p-6 text-sm shadow-lg',
        className
      )}
    >
      {title ? (
        <div className="space-y-1.5">
          <p className="text-lg leading-none font-semibold tracking-tight">{title}</p>
          {description ? <p className="text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}
      {children}
      {onClose ? (
        <button
          type="button"
          aria-label={t`Tutup`}
          onClick={onClose}
          className="absolute top-2 right-2 flex size-8 items-center justify-center opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      ) : (
        <X className="absolute top-4 right-4 size-4 opacity-70" />
      )}
    </div>
  );
}

/** A register-side screen that fills its frame. Phones show it small. */
export const FULL_SCREEN =
  'absolute top-0 left-0 h-[760px] w-[1000px] origin-top-left scale-[0.672] overflow-hidden rounded-[16px] border bg-background text-sm md:h-full md:w-full md:scale-100';

/** Puts a dialog in the middle of a panel. */
export function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="mk-focus absolute inset-0 flex items-center justify-center px-[16px]">
      {children}
    </div>
  );
}

/** The app's side panel: a step lighter, with pill tabs. */
export function SidePanel({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div
      data-app-scene
      data-app-panel
      className="w-[380px] max-w-full overflow-hidden rounded-[10px] border border-panel-border bg-panel! bg-none! text-[13px] [--border:var(--panel-pill-active)]"
    >
      <p className="px-4 pt-3 pb-2 text-sm font-semibold">{title}</p>
      <div className="px-4 pb-4">{children}</div>
    </div>
  );
}

/** Search box, filter pills and the two table buttons. */
export function ListBar({
  search,
  filters,
  active = 0,
  onPick,
}: {
  search?: ReactNode;
  filters: { label: ReactNode; count?: number }[];
  active?: number;
  /** Without it the pills are only drawn. */
  onPick?: (index: number) => void;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {search ? (
        <span className="flex h-[28px] w-[200px] items-center overflow-hidden max-md:w-[150px] max-md:shrink-0 rounded-[8px] border whitespace-nowrap border-input bg-foreground/[0.02] px-[10px] text-[12px] text-muted-foreground">
          {search}
        </span>
      ) : null}
      {filters.map((filter, i) => (
        <button
          type="button"
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
          key={i}
          inert={!onPick}
          aria-pressed={i === active}
          onClick={() => onPick?.(i)}
          className={cn(
            pillClass,
            'whitespace-nowrap',
            i === active ? pillActiveClass : pillIdleClass
          )}
        >
          {filter.label}
          {filter.count !== undefined ? (
            <span className="ml-1 tabular-nums opacity-70">{filter.count}</span>
          ) : null}
        </button>
      ))}
      <span className="ml-auto flex gap-[8px]">
        <Still variant="outline" size="icon-sm">
          <ListFilter />
        </Still>
        <Still variant="outline" size="icon-sm">
          <SlidersHorizontal />
        </Still>
      </span>
    </div>
  );
}

/** What a cell sorts by: the number in "Rp 26.000" or "6200 g", else its text. */
function sortValue(cell: ReactNode) {
  if (typeof cell === 'number') return cell;
  if (typeof cell !== 'string') return undefined;
  return /^(Rp|\d)/.test(cell) ? Number(cell.replace(/\D/g, '')) : cell;
}

/** A list screen's table. Its headings sort it, except those in `plain`. */
export function List({
  heads,
  plain = [],
  rows,
  menu,
}: {
  heads: ReactNode[];
  plain?: number[];
  rows: { id: string; cells: ReactNode[] }[];
  menu?: boolean;
}) {
  const [sort, setSort] = useState<{ column: number; down: boolean }>();
  const sortable = (i: number) =>
    !plain.includes(i) && rows.every((row) => sortValue(row.cells[i]) !== undefined);
  const sorted = sort
    ? [...rows].sort((a, b) => {
        const x = sortValue(a.cells[sort.column]) ?? 0;
        const y = sortValue(b.cells[sort.column]) ?? 0;
        const order =
          typeof x === 'number' && typeof y === 'number'
            ? x - y
            : String(x).localeCompare(String(y));
        return sort.down ? -order : order;
      })
    : rows;
  return (
    // The drawing always fits, so it never shows a scrollbar.
    <div className="[&>div]:overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {heads.map((head, i) => (
              <TableHead
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
                key={i}
                className="px-2.5! whitespace-nowrap max-sm:px-2!"
              >
                {sortable(i) ? (
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-foreground"
                    onClick={() =>
                      setSort((was) => ({ column: i, down: was?.column === i && !was.down }))
                    }
                  >
                    {head}
                    <ChevronsUpDown
                      className={cn(
                        'size-3.5',
                        sort?.column === i ? 'text-foreground' : 'opacity-50'
                      )}
                    />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    {head}
                    {plain.includes(i) ? null : <ChevronsUpDown className="size-3.5 opacity-50" />}
                  </span>
                )}
              </TableHead>
            ))}
            {menu ? <TableHead /> : null}
          </TableRow>
        </TableHeader>
        <TableBody className={sort ? undefined : 'mk-list'}>
          {sorted.map((row) => (
            <TableRow key={row.id}>
              {row.cells.map((cell, i) => (
                <TableCell
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
                  key={i}
                  className={cn(
                    'px-2.5! whitespace-nowrap tabular-nums max-sm:px-2!',
                    i === 0 && 'font-medium'
                  )}
                >
                  {cell}
                </TableCell>
              ))}
              {menu ? (
                <TableCell className="text-right">
                  <Still variant="ghost" size="icon-sm">
                    <MoreHorizontal />
                  </Still>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
