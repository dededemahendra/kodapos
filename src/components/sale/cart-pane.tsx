import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Banknote, Ellipsis, PauseCircle, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button } from '~/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';
import { formatIDR } from '~/lib/money';
import { usePermissions } from '~/lib/permissions';
import { formatPromoValue } from '~/lib/promo';
import { cn } from '~/lib/utils';
import { CartLineRow } from './cart-line-row';
import type { CartAction, CartPromo, CartState, ManualDiscount } from './cart-reducer';
import { ORDER_TYPE_OPTIONS } from './order-types';
import { methodLabel, type PaymentMethod } from './payment-methods';

export function CartPane({
  cart,
  dispatch,
  subtotalIDR,
  serviceChargeIDR,
  serviceChargeName,
  serviceChargePct,
  taxEnabled,
  taxRatePct,
  taxIDR,
  totalIDR,
  promo,
  discountIDR,
  onAddPromo,
  onRemovePromo,
  manualDiscount,
  onAddManualDiscount,
  onRemoveManualDiscount,
  payMethods,
  onPay,
  onSplit,
  onGiftCard,
  onKosongkan,
  onKas,
  onSwitch,
  onHold,
  onShowHeld,
  heldCount,
}: {
  cart: CartState;
  dispatch: (a: CartAction) => void;
  subtotalIDR: number;
  serviceChargeIDR: number;
  serviceChargeName: string;
  serviceChargePct: number;
  taxEnabled: boolean;
  taxRatePct: number;
  taxIDR: number;
  totalIDR: number;
  promo: CartPromo | null;
  discountIDR: number;
  onAddPromo: () => void;
  onRemovePromo: () => void;
  manualDiscount?: ManualDiscount | null;
  onAddManualDiscount?: () => void;
  onRemoveManualDiscount?: () => void;
  payMethods: PaymentMethod[];
  onPay: (method: PaymentMethod) => void;
  /** Opens the split-payment dialog. Omitted when a split isn't possible. */
  onSplit?: () => void;
  /** Opens the gift-card payment dialog. Omitted when unavailable. */
  onGiftCard?: () => void;
  onKosongkan: () => void;
  onKas?: () => void;
  onSwitch?: boolean;
  onHold?: () => void;
  onShowHeld?: () => void;
  heldCount?: number;
}) {
  const { t } = useLingui();
  const { can } = usePermissions();
  const empty = cart.lines.length === 0;

  return (
    <aside className="border-l border-border flex flex-col h-full min-h-0 min-w-0 [&_a]:rounded-full [&_button]:rounded-full">
      <div className="px-3 py-2 border-b border-border space-y-2">
        <div className="flex flex-wrap items-center gap-1">
          <h2 className="mr-auto text-sm font-semibold">
            <Trans>Pesanan ({cart.lines.length})</Trans>
          </h2>
          {onSwitch ? (
            <Button type="button" size="sm" variant="outline" asChild>
              <Link to="/pin">
                <Trans>Ganti kasir</Trans>
              </Link>
            </Button>
          ) : null}
          {onShowHeld ? (
            <Button type="button" size="sm" variant="outline" onClick={onShowHeld}>
              <Trans>Ditahan ({heldCount ?? 0})</Trans>
            </Button>
          ) : null}
          {onKas || onHold ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" size="icon-sm" variant="outline" aria-label={t`Lainnya`}>
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onKas ? (
                  <DropdownMenuItem onClick={onKas}>
                    <Banknote />
                    <Trans>Kas</Trans>
                  </DropdownMenuItem>
                ) : null}
                {onHold ? (
                  <DropdownMenuItem onClick={onHold} disabled={empty}>
                    <PauseCircle />
                    <Trans>Tahan pesanan</Trans>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  onClick={onKosongkan}
                  disabled={empty}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 />
                  <Trans>Kosongkan</Trans>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onKosongkan}
              disabled={empty}
              className="text-muted-foreground"
            >
              <Trans>Kosongkan</Trans>
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {ORDER_TYPE_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={cart.orderType === o.value}
              onClick={() => dispatch({ type: 'setOrderType', orderType: o.value })}
              className={cn(
                pillClass,
                'h-[32px] px-3',
                cart.orderType === o.value ? pillActiveClass : pillIdleClass
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto px-3">
        {empty ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <ShoppingBag className="size-6 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">
              <Trans>Belum ada item.</Trans>
            </p>
            <p className="text-xs text-muted-foreground">
              <Trans>Ketuk menu untuk menambah pesanan.</Trans>
            </p>
          </div>
        ) : (
          <ul>
            {cart.lines.map((line) => (
              <CartLineRow
                key={line.lineKey}
                line={line}
                onIncrement={() => dispatch({ type: 'incrementQty', lineKey: line.lineKey })}
                onDecrement={() => dispatch({ type: 'decrementQty', lineKey: line.lineKey })}
                onRemove={() => dispatch({ type: 'removeLine', lineKey: line.lineKey })}
              />
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-border px-3 py-3 space-y-1 text-sm">
        <Row label={t`Subtotal`} value={formatIDR(subtotalIDR)} />
        {promo && !empty ? (
          <div className="flex items-center justify-between text-success">
            <span className="flex items-center gap-1">
              <Trans>Diskon</Trans> {promo.name} ({formatPromoValue(promo.type, promo.value)})
              <button
                type="button"
                onClick={onRemovePromo}
                aria-label={t`Hapus promo`}
                className="ml-0.5 rounded p-0.5 hover:bg-muted"
              >
                <X className="size-3.5" />
              </button>
            </span>
            <span className="tabular-nums">−{formatIDR(discountIDR)}</span>
          </div>
        ) : null}
        {manualDiscount && !empty ? (
          <div className="flex items-center justify-between text-success">
            <span className="flex items-center gap-1">
              <Trans>Diskon manual</Trans> (
              {formatPromoValue(manualDiscount.type, manualDiscount.value)})
              <button
                type="button"
                onClick={onRemoveManualDiscount}
                aria-label={t`Hapus diskon`}
                className="ml-0.5 rounded p-0.5 hover:bg-muted"
              >
                <X className="size-3.5" />
              </button>
            </span>
          </div>
        ) : null}
        {!empty && can('canDiscount') && !(promo && manualDiscount) ? (
          <div className="flex flex-wrap gap-2 py-1">
            {promo ? null : (
              <Button type="button" variant="outline" size="sm" onClick={onAddPromo}>
                <Plus />
                <Trans>Tambah promo</Trans>
              </Button>
            )}
            {manualDiscount ? null : (
              <Button type="button" variant="outline" size="sm" onClick={onAddManualDiscount}>
                <Plus />
                <Trans>Diskon manual</Trans>
              </Button>
            )}
          </div>
        ) : null}
        {serviceChargeIDR > 0 ? (
          <Row
            label={`${serviceChargeName} ${serviceChargePct}%`}
            value={formatIDR(serviceChargeIDR)}
          />
        ) : null}
        {taxEnabled ? <Row label={t`PPN ${taxRatePct}%`} value={formatIDR(taxIDR)} /> : null}
        <Row label={t`Total`} value={formatIDR(totalIDR)} bold large />
        {payMethods.length === 0 ? (
          // No payment method is usable (all disabled, or QRIS enabled without an
          // uploaded image). Never leave the cart with zero buttons — surface a
          // disabled prompt that points the owner back to settings.
          <Button type="button" disabled className="w-full mt-2" size="lg">
            <Trans>Atur metode pembayaran</Trans>
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {payMethods.map((m, index) => (
              <Button
                key={m}
                type="button"
                variant={index === 0 ? 'default' : 'outline'}
                onClick={() => onPay(m)}
                disabled={empty}
                className={payMethods.length === 1 ? 'col-span-2' : ''}
                size="lg"
              >
                {methodLabel(m)}
              </Button>
            ))}
          </div>
        )}
        {onSplit || onGiftCard ? (
          <div className="mt-2 grid grid-flow-col auto-cols-fr gap-2">
            {onSplit ? (
              <Button type="button" variant="outline" onClick={onSplit} disabled={empty}>
                <Trans>Bagi pembayaran</Trans>
              </Button>
            ) : null}
            {onGiftCard ? (
              <Button type="button" variant="outline" onClick={onGiftCard} disabled={empty}>
                <Trans>Kartu hadiah</Trans>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function Row({
  label,
  value,
  bold,
  large,
}: {
  label: string;
  value: string;
  bold?: boolean;
  large?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${bold ? 'font-semibold' : ''} ${large ? 'text-base' : ''}`}
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
