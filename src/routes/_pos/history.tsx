import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { ArrowLeft } from 'lucide-react';
import { ShiftGate } from '~/components/shift/shift-gate';
import { ShiftOrderList } from '~/components/shift/shift-order-list';
import { PinGate } from '~/components/staff/pin-gate';
import { Button } from '~/components/ui/button';
import { ListSkeleton } from '~/components/ui/loading-skeletons';
import { PageHeader } from '~/components/ui/page-header';

export const Route = createFileRoute('/_pos/history')({
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <PinGate>
      <ShiftGate>
        <HistoryList />
      </ShiftGate>
    </PinGate>
  );
}

function HistoryList() {
  const shift = useQuery(api.shifts.current, {});

  return (
    <main className="p-4">
      <PageHeader
        title={<Trans>Riwayat shift ini</Trans>}
        actions={
          <Button asChild variant="ghost" size="sm" className="h-8 text-muted-foreground">
            <Link to="/sale">
              <ArrowLeft />
              <Trans>Kasir</Trans>
            </Link>
          </Button>
        }
      />
      {shift === undefined ? <ListSkeleton rows={5} /> : null}
      {shift ? <ShiftOrderList shiftId={shift._id} /> : null}
    </main>
  );
}
