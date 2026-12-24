import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { CircleCheck } from 'lucide-react';
import { DashboardCard } from '~/components/dashboard-card';
import { Button } from '~/components/ui/button';
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '~/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Skeleton } from '~/components/ui/skeleton';

export function BillingHealth() {
  const data = useQuery(api.dashboard.lowStock, {});

  return (
    <DashboardCard className="gap-0">
      <CardHeader className="border-b">
        <CardTitle className="text-balance text-base font-semibold">
          <Trans>Kesehatan stok</Trans>
        </CardTitle>
        <CardDescription className="text-pretty">
          <Trans>Bahan yang perlu diisi ulang.</Trans>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-0 in-data-app-panel:px-0">
        {data === undefined ? (
          <div className="flex w-full flex-col gap-3 px-6 py-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
        ) : data.count === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleCheck aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>
                <Trans>Stok aman.</Trans>
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                <Trans>Tidak ada bahan di bawah ambang.</Trans>
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent />
          </Empty>
        ) : (
          <ul className="w-full divide-y">
            {data.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between px-6 py-2">
                <span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>
                <span className="ml-4 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {item.currentStockQty.toLocaleString('id-ID', { maximumFractionDigits: 1 })}/
                  {item.reorderThreshold} {item.unit}
                </span>
              </li>
            ))}
            {data.count > data.items.length && (
              <li className="px-6 py-2 text-xs text-muted-foreground">
                <Trans>+{data.count - data.items.length} lainnya</Trans>
              </li>
            )}
          </ul>
        )}
      </CardContent>

      {data !== undefined && data.count > 0 && (
        <CardFooter className="border-t pt-4">
          <Button asChild variant="outline" size="sm">
            <Link to="/inventory">
              <Trans>Tinjau inventaris</Trans>
            </Link>
          </Button>
        </CardFooter>
      )}
    </DashboardCard>
  );
}
