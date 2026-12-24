import { Trans } from '@lingui/react/macro';
import { type ReactNode, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utils';

/** Puts a report's buttons on the date row, which the reports layout owns. */
export function ReportActions({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setSlot(document.getElementById('report-actions')), []);
  return slot ? createPortal(children, slot) : null;
}

export function ExportButtons({
  onCSV,
  onPDF,
  disabled = false,
  csvLabel,
}: {
  onCSV: () => void;
  onPDF: () => void;
  disabled?: boolean;
  csvLabel?: ReactNode;
}) {
  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={onCSV} disabled={disabled}>
        {csvLabel ?? <Trans>Unduh CSV</Trans>}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onPDF} disabled={disabled}>
        <Trans>Unduh PDF</Trans>
      </Button>
    </>
  );
}

/** A row of headline figures, one box each, sharing the full width. */
export function ReportStats({
  items,
  threeUp = false,
}: {
  /** Three to a row, for a set that would otherwise wrap unevenly. */
  threeUp?: boolean;
  /** A figure with no value yet holds its box open with a placeholder. */
  items: { key: string; label: ReactNode; value: ReactNode; negative?: boolean }[];
}) {
  return (
    <dl
      className={cn(
        'grid gap-3',
        threeUp ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-[repeat(auto-fit,minmax(180px,1fr))]'
      )}
    >
      {items.map((item) => (
        <div key={item.key} className="rounded-[10px] border bg-card px-4 py-3">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd
            className={cn(
              'mt-1 text-xl font-semibold tabular-nums',
              item.negative && 'text-destructive'
            )}
          >
            {item.value === undefined ? <Skeleton className="my-1 h-5 w-32" /> : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Placeholder for a box of label and amount lines. */
export function AmountRowsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="divide-y" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

/** Placeholder for two-line rows with something on the right. */
export function DetailRowsSkeleton({ rows, className }: { rows: number; className?: string }) {
  return (
    <div className={cn('divide-y', className)} aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-2.5">
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
