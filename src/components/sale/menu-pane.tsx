import { Trans, useLingui } from '@lingui/react/macro';
import type { Doc, Id } from 'convex/_generated/dataModel';
import { UtensilsCrossed } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ScanBar } from '~/components/scan/scan-bar';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';
import { cn } from '~/lib/utils';
import { ItemCard } from './item-card';

export type ItemForSale = {
  item: Doc<'menuItems'>;
  attachedGroups: Array<{
    group: Doc<'modifierGroups'>;
    options: Doc<'modifierOptions'>[];
    position: number;
  }>;
  variants: { _id: Id<'menuItemVariants'>; name: string; priceIDR: number; barcode?: string }[];
  lowStockIngredientNames: string[];
  imageUrl: string | null;
};

export function MenuPane({
  categories,
  items,
  onItemTap,
  onScan,
  scanFlash,
}: {
  categories: Doc<'categories'>[];
  items: ItemForSale[];
  onItemTap: (item: ItemForSale) => void;
  onScan?: (code: string) => void;
  scanFlash?: 'hit' | 'miss' | null;
}) {
  const { t } = useLingui();
  const [activeCategoryId, setActiveCategoryId] = useState<Id<'categories'> | 'all'>('all');
  const visible = useMemo(() => {
    if (activeCategoryId === 'all') return items;
    return items.filter((row) => row.item.categoryId === activeCategoryId);
  }, [items, activeCategoryId]);

  return (
    <div className="flex flex-col h-full min-h-0 min-w-0">
      <ScanBar
        onScan={(code) => onScan?.(code)}
        flash={scanFlash}
        className="px-3 py-2 border-b border-border"
      />
      <div className="flex shrink-0 gap-2 overflow-x-auto px-3 py-2 border-b border-border">
        <CategoryTab
          label={t`Semua`}
          count={items.length}
          active={activeCategoryId === 'all'}
          onClick={() => setActiveCategoryId('all')}
        />
        {categories.map((c) => {
          const count = items.filter((r) => r.item.categoryId === c._id).length;
          return (
            <CategoryTab
              key={c._id}
              label={c.name}
              count={count}
              active={activeCategoryId === c._id}
              onClick={() => setActiveCategoryId(c._id)}
            />
          );
        })}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3">
        {visible.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UtensilsCrossed />
              </EmptyMedia>
              <EmptyTitle>
                <Trans>Tidak ada item di kategori ini.</Trans>
              </EmptyTitle>
              <EmptyDescription>
                <Trans>Pilih kategori lain atau tambah item di menu.</Trans>
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2">
            {visible.map((row) => (
              <ItemCard
                key={row.item._id}
                item={row.item}
                variants={row.variants}
                imageUrl={row.imageUrl}
                hasModifiers={row.attachedGroups.length > 0}
                lowStockIngredientNames={row.lowStockIngredientNames}
                soldOut={row.item.soldOut}
                onTap={() => onItemTap(row)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      // Taller than the admin pill: this one is tapped, often in a hurry.
      className={cn(pillClass, 'h-[32px] shrink-0 px-3', active ? pillActiveClass : pillIdleClass)}
    >
      {label}
      <span className="tabular-nums text-muted-foreground">{count}</span>
    </button>
  );
}
