import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { RecipeEditor } from '~/components/inventory/recipe-editor';
import { ItemEditForm } from '~/components/menu/item-edit-form';
import { FormSkeleton } from '~/components/ui/loading-skeletons';
import { Skeleton } from '~/components/ui/skeleton';

export const Route = createFileRoute('/_pos/menu/items/$itemId')({
  component: ItemEditPage,
});

function ItemEditPage() {
  const { itemId } = Route.useParams();
  const navigate = useNavigate();
  const isNew = itemId === 'new';
  const detail = useQuery(
    api.menu.items.getById,
    isNew ? 'skip' : { id: itemId as Id<'menuItems'> }
  );

  if (!isNew && detail === undefined)
    return (
      <div>
        <Skeleton className="mb-2 h-3 w-40" />
        <Skeleton className="mb-4 h-7 w-48" />
        <FormSkeleton rows={5} />
      </div>
    );
  if (!isNew && detail === null)
    return (
      <p className="text-muted-foreground">
        <Trans>Item tidak ditemukan.</Trans>
      </p>
    );

  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">
        <Link to="/menu" className="hover:underline">
          <Trans>Menu</Trans>
        </Link>{' '}
        ›{' '}
        <Link to="/menu" className="hover:underline">
          <Trans>Items</Trans>
        </Link>{' '}
        › {isNew ? <Trans>Baru</Trans> : detail?.item.name}
      </div>
      <h1 className="mb-4 text-xl font-semibold">
        {isNew ? <Trans>Item baru</Trans> : detail?.item.name}
      </h1>
      <ItemEditForm
        itemId={isNew ? 'new' : (itemId as Id<'menuItems'>)}
        initial={{
          name: detail?.item.name ?? '',
          categoryId: detail?.item.categoryId ?? '',
          priceIDR: detail?.item.priceIDR ?? 0,
          isActive: detail?.item.isActive ?? true,
          barcode: detail?.item.barcode ?? '',
          ...(detail?.item.imageStorageId ? { imageStorageId: detail.item.imageStorageId } : {}),
          imageUrl: detail?.imageUrl ?? null,
        }}
        attached={(detail?.attachedGroups ?? []).map((a) => ({
          group: a.group,
          position: a.position,
        }))}
        variants={detail?.variants ?? []}
        onSaved={() => navigate({ to: '/menu' })}
      />
      {!isNew ? (
        <div className="mt-6">
          <RecipeEditor menuItemId={itemId as Id<'menuItems'>} />
        </div>
      ) : null}
    </div>
  );
}
