import { Trans } from '@lingui/react/macro';
import {
  Beef,
  Boxes,
  CakeSlice,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Donut,
  Egg,
  IceCreamCone,
  Milk,
  NotebookText,
  Pizza,
  Salad,
  Sandwich,
  Soup,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandMark } from '~/components/brand-mark';
import { cn } from '~/lib/utils';

const KEY_ROWS = [
  [Cookie, Croissant, Pizza, CakeSlice, Salad],
  [Donut, CupSoda, Coffee, Coffee, Milk, IceCreamCone],
  [Sandwich, Egg, Soup, Beef, Cookie],
];

/** Menu items laid out like keyboard keys around the one that holds them. */
export function MenuKeys() {
  return (
    <div className="mk-fade-radial absolute inset-0">
      <div className="absolute top-[68px] left-1/2 flex -translate-x-1/2 flex-col gap-[12px]">
        {KEY_ROWS.map((row, y) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
          <div key={y} className="flex justify-center gap-[8px]">
            {row.map((Icon, x) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
                key={x}
                className="mk-key flex size-[64px] shrink-0 items-center justify-center rounded-[10px] text-muted-foreground"
              >
                <Icon className="size-[24px]" strokeWidth={1.5} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="mk-key absolute top-[128px] left-1/2 flex size-[96px] -translate-x-1/2 items-center justify-center rounded-[16px]">
        <BrandMark className="h-[44px] w-auto text-heading" />
      </span>
    </div>
  );
}

/** Recipe cards in a pile; the front one costs out the drink in the hero. */
export function RecipeStack() {
  const sheet = 'mk-pane absolute top-[64px] left-1/2 h-[300px] w-[240px] rounded-[10px] border';
  return (
    <div className="mk-fade-br absolute inset-0">
      <div className={cn(sheet, 'origin-bottom-left -translate-x-1/2 rotate-[-6deg] opacity-40')} />
      <div className={cn(sheet, 'origin-bottom-left -translate-x-1/2 rotate-[-3deg] opacity-70')} />
      <div className={cn(sheet, '-translate-x-1/2 p-[20px]')}>
        <NotebookText className="size-[20px] text-chart-2" strokeWidth={1.75} />
        <p className="mt-[16px] text-[15px]/[20px] font-medium text-heading">Es Kopi Susu</p>
        <p className="mt-[4px] text-[12px]/[16px] text-muted-foreground">
          <Trans>HPP Rp 8.900, margin 63%</Trans>
        </p>
        <p className="mt-[18px] text-[12px]/[16px] text-muted-foreground">
          <Trans>Bahan</Trans>
        </p>
        <dl className="mt-[8px] space-y-[8px] text-[13px]/[16px] text-foreground">
          <Ingredient amount="18 g">
            <Trans>Biji kopi</Trans>
          </Ingredient>
          <Ingredient amount="120 ml">
            <Trans>Susu segar</Trans>
          </Ingredient>
          <Ingredient amount="20 ml">
            <Trans>Gula aren</Trans>
          </Ingredient>
        </dl>
      </div>
    </div>
  );
}

function Ingredient({ amount, children }: { amount: string; children: ReactNode }) {
  return (
    <div className="flex justify-between">
      <dt>{children}</dt>
      <dd className="text-muted-foreground">{amount}</dd>
    </div>
  );
}

/** A ring filled to the share of stock left. */
function Level({ share, className }: { share: number; className: string }) {
  const around = 2 * Math.PI * 1.9;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn('size-[16px] shrink-0', className)}
      fill="none"
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="8"
        cy="8"
        r="1.9"
        stroke="currentColor"
        strokeWidth="3.8"
        strokeDasharray={`${share * around} ${around}`}
        transform="rotate(-90 8 8)"
      />
    </svg>
  );
}

function Leaf({
  amount,
  share,
  tone,
  children,
}: {
  amount: string;
  share: number;
  tone: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-[32px] items-center gap-[8px] text-[13px] font-medium whitespace-nowrap text-foreground">
      <Level share={share} className={tone} />
      {children}
      <span className="font-normal text-muted-foreground">{amount}</span>
    </div>
  );
}

export function StockTree() {
  return (
    <div className="mk-fade-br absolute inset-0">
      <div className="absolute top-[60px] left-[72px]">
        <p className="flex h-[24px] items-center gap-[12px] text-[13px] font-medium text-foreground">
          <span className="flex size-[24px] items-center justify-center rounded-full bg-white/10 text-muted-foreground">
            <Boxes className="size-[14px]" strokeWidth={1.75} />
          </span>
          <Trans>Semua bahan</Trans>
        </p>
        <div className="ml-[12px] border-l pt-[18px] pl-[18px]">
          <p className="flex h-[28px] items-center gap-[10px] text-[13px] font-medium text-foreground">
            <Coffee className="size-[15px] text-muted-foreground" strokeWidth={1.75} />
            <Trans>Minuman</Trans>
          </p>
          <div className="mt-[4px] ml-[7px] border-l pl-[16px]">
            <Leaf amount="6.200 g" share={0.8} tone="text-success">
              <Trans>Biji kopi</Trans>
            </Leaf>
            <Leaf amount="1.800 ml" share={0.2} tone="text-warning">
              <Trans>Susu segar</Trans>
            </Leaf>
            <Leaf amount="2.100 ml" share={0.55} tone="text-success">
              <Trans>Gula aren</Trans>
            </Leaf>
          </div>
          <p className="mt-[8px] flex h-[28px] items-center gap-[10px] text-[13px] font-medium text-foreground">
            <Croissant className="size-[15px] text-muted-foreground" strokeWidth={1.75} />
            <Trans>Makanan</Trans>
          </p>
          <div className="mt-[4px] ml-[7px] border-l pl-[16px]">
            <Leaf amount="24" share={0.7} tone="text-success">
              <Trans>Telur</Trans>
            </Leaf>
          </div>
        </div>
      </div>
    </div>
  );
}
