import { Trans, useLingui } from '@lingui/react/macro';
import type { Doc, Id } from 'convex/_generated/dataModel';
import { AlertTriangle } from 'lucide-react';
import { pressClass } from '~/components/ui/press';
import { StatusBadge } from '~/components/ui/status-badge';
import { formatIDR } from '~/lib/money';

export function ItemCard({
  item,
  variants,
  imageUrl,
  hasModifiers,
  lowStockIngredientNames,
  soldOut,
  onTap,
}: {
  item: Doc<'menuItems'>;
  variants: { _id: Id<'menuItemVariants'>; name: string; priceIDR: number }[];
  imageUrl: string | null;
  hasModifiers: boolean;
  lowStockIngredientNames: string[];
  soldOut?: boolean | undefined;
  onTap: () => void;
}) {
  const { t } = useLingui();
  const isLow = lowStockIngredientNames.length > 0;
  return (
    <button
      type="button"
      onClick={onTap}
      className={`flex flex-col text-left rounded-[8px] border border-border bg-card p-3 hover:bg-accent ${pressClass} ${
        soldOut ? 'opacity-60' : ''
      }`}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="" className="mb-2 h-24 w-full rounded-[6px] object-cover" />
      ) : (
        <div
          aria-hidden
          className="mb-2 grid size-8 place-items-center rounded-full bg-foreground/[0.06] text-xs text-muted-foreground"
        >
          {item.name.charAt(0)}
        </div>
      )}
      <div className="flex w-full items-start justify-between gap-1">
        <div className="text-[13px] font-medium leading-tight">{item.name}</div>
        {isLow ? (
          <span className="shrink-0" title={t`Stok rendah: ${lowStockIngredientNames.join(', ')}`}>
            <AlertTriangle
              role="img"
              aria-label={t`Stok rendah`}
              className="size-3.5 text-warning"
            />
          </span>
        ) : null}
      </div>
      <div className="text-[12px] text-muted-foreground mt-1">
        {variants.length > 0 ? (
          <Trans>dari {formatIDR(Math.min(...variants.map((v) => v.priceIDR)))}</Trans>
        ) : (
          formatIDR(item.priceIDR)
        )}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2 empty:hidden">
        {hasModifiers ? (
          <span className="inline-block rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
            <Trans>Pilihan</Trans>
          </span>
        ) : null}
        {soldOut ? (
          <StatusBadge variant="danger">
            <Trans>Habis</Trans>
          </StatusBadge>
        ) : null}
      </div>
    </button>
  );
}
