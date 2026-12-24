import { Trans } from '@lingui/react/macro';
import { type ReactNode, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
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
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
