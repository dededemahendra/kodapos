import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '~/components/ui/button';
import { formatIDR } from '~/lib/money';
import type { CartLine } from './cart-reducer';

export function CartLineRow({
  line,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  line: CartLine;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}) {
  const { t } = useLingui();
  return (
    <li className="border-b border-border py-2">
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-sm font-medium leading-tight">
          {line.nameSnapshot}
          {line.variantName ? ` (${line.variantName})` : ''}
        </div>
        <div className="text-sm tabular-nums">{formatIDR(line.qty * line.unitPriceIDR)}</div>
      </div>
      {line.modifierLabels.length > 0 ? (
        <ul className="text-xs text-muted-foreground mt-0.5">
          {line.modifierLabels.map((m, i) => (
            <li key={`${line.lineKey}-mod-${i}`}>
              • {m.groupName}: {m.optionName}
              {m.priceAdjustmentIDR > 0 ? ` (+${formatIDR(m.priceAdjustmentIDR)})` : ''}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-center justify-between mt-1.5">
        <div className="text-xs text-muted-foreground">
          <Trans>{formatIDR(line.unitPriceIDR)} / item</Trans>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            onClick={onDecrement}
            aria-label={t`Kurangi jumlah`}
            className="rounded-full"
          >
            −
          </Button>
          <span className="w-7 text-center text-sm tabular-nums" aria-label={t`Jumlah ${line.qty}`}>
            {line.qty}
          </span>
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            onClick={onIncrement}
            aria-label={t`Tambah jumlah`}
            className="rounded-full"
            disabled={line.qty >= 99}
          >
            +
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={onRemove}
            aria-label={t`Hapus baris`}
            className="rounded-full text-muted-foreground hover:text-destructive"
          >
            ×
          </Button>
        </div>
      </div>
    </li>
  );
}
