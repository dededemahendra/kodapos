import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { api } from 'convex/_generated/api';
import type { Doc } from 'convex/_generated/dataModel';
import type { LoyaltyTier } from 'convex/lib/loyalty';
import { useMutation, useQuery } from 'convex/react';
import { Archive, Award, Copy, Gift, Pencil, Plus, X } from 'lucide-react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { RewardFormDialog } from '~/components/loyalty/reward-form-dialog';
import { SaveBar } from '~/components/settings/save-bar';
import { useEditableState } from '~/components/settings/use-editable-state';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { DataTable } from '~/components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Input } from '~/components/ui/input';
import { FormSkeleton, ListSkeleton } from '~/components/ui/loading-skeletons';
import { PageHeader } from '~/components/ui/page-header';
import { RowActions } from '~/components/ui/row-actions';
import { Switch } from '~/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import { useErrorToast } from '~/lib/form-errors';
import { formatCount, formatIDR } from '~/lib/formater';
import { toast } from '~/lib/toast';

export const Route = createFileRoute('/_pos/loyalty')({ component: LoyaltyPage });

interface ConfigDraft {
  enabled: boolean;
  earnRatePerIDR: number;
  redeemBlockPoints: number;
  redeemBlockIDR: number;
  tiers: LoyaltyTier[];
}

/** Parse an integer input, clamping to a non-negative number (NaN → 0). */
function toInt(value: string): number {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
}

/** Parse a float input (NaN → 1, the neutral multiplier). */
function toFloat(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isNaN(n) ? 1 : n;
}

type Reward = Doc<'loyaltyRewards'>;

/** A group's title, with its controls at the right. */
function SectionHeading({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-8 items-end justify-between gap-3 px-1">
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold">{title}</h2>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </div>
  );
}

/** One setting: what it is on the left, its control on the right. */
function Row({
  label,
  description,
  children,
}: {
  label: ReactNode;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{children}</div>
    </div>
  );
}

function Stat({ label, value }: { label: ReactNode; value: number | undefined }) {
  return (
    <div className="rounded-[10px] border bg-card px-3 py-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold tabular-nums">
        {value === undefined ? '—' : formatCount(value)}
      </p>
    </div>
  );
}

type TopCustomer = { _id: string; name: string; pointsBalance: number };

function TopCustomers({ customers }: { customers: TopCustomer[] | undefined }) {
  return (
    <section className="flex flex-col gap-2">
      <SectionHeading title={<Trans>Pelanggan teratas</Trans>} />
      {customers === undefined ? (
        <ListSkeleton rows={4} />
      ) : customers.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Award />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Belum ada anggota.</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>Pelanggan dengan poin akan muncul di sini.</Trans>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Trans>Nama</Trans>
              </TableHead>
              <TableHead className="text-right">
                <Trans>Poin</Trans>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c._id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCount(c.pointsBalance)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

/** Admin section: a catalog of redeemable rewards (points cost → a fixed
 *  discount). Owner-gated by the backend mutations. */
function RewardsSection() {
  const { t } = useLingui();
  const rewards = useQuery(api.loyaltyRewards.list, {});
  const archive = useMutation(api.loyaltyRewards.archive);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Reward | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Reward | null>(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  // Stable so the `columns` memo (dep [t]) doesn't capture a changing ref.
  const openEdit = useCallback((r: Reward) => {
    setEditing(r);
    setFormOpen(true);
  }, []);

  const columns = useMemo<ColumnDef<Reward, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: () => <Trans>Nama</Trans>,
        cell: ({ row }) => (
          <button
            type="button"
            className="text-left font-medium hover:underline"
            onClick={() => openEdit(row.original)}
          >
            {row.original.name}
          </button>
        ),
      },
      {
        accessorKey: 'pointsCost',
        header: () => <Trans>Poin</Trans>,
        cell: ({ row }) => (
          <span className="tabular-nums">
            <Trans>{formatCount(row.original.pointsCost)} poin</Trans>
          </span>
        ),
      },
      {
        accessorKey: 'discountIDR',
        header: () => <Trans>Diskon</Trans>,
        cell: ({ row }) => (
          <span className="tabular-nums">{formatIDR(row.original.discountIDR)}</span>
        ),
      },
      {
        id: 'actions',
        enableSorting: false,
        header: () => null,
        cell: ({ row }) => (
          <div className="text-right">
            <RowActions
              label={t`Aksi baris`}
              items={[
                {
                  label: <Trans>Ubah</Trans>,
                  icon: <Pencil />,
                  shortcut: 'E',
                  onSelect: () => openEdit(row.original),
                },
                {
                  label: <Trans>Salin nama</Trans>,
                  icon: <Copy />,
                  shortcut: 'C',
                  copy: row.original.name,
                },
                {
                  label: <Trans>Arsipkan</Trans>,
                  icon: <Archive />,
                  destructive: true,
                  shortcut: 'Backspace',
                  separatorBefore: true,
                  onSelect: () => setArchiveTarget(row.original),
                },
              ]}
            />
          </div>
        ),
      },
    ],
    [t, openEdit]
  );

  const emptyState = (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Gift />
        </EmptyMedia>
        <EmptyTitle>
          <Trans>Belum ada reward.</Trans>
        </EmptyTitle>
        <EmptyDescription>
          <Trans>Buat reward untuk ditukar pelanggan dengan poin.</Trans>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );

  return (
    <section className="flex flex-col gap-2">
      <SectionHeading title={<Trans>Reward</Trans>}>
        {/* The table puts its filter and display buttons here. */}
        <div id="table-tools" />
        <Button type="button" variant="outline" size="sm" className="h-7" onClick={openCreate}>
          <Plus />
          <Trans>Tambah reward</Trans>
        </Button>
      </SectionHeading>
      <DataTable
        columns={columns}
        data={rewards}
        emptyState={emptyState}
        initialSort={[{ id: 'pointsCost', desc: false }]}
      />

      <RewardFormDialog
        open={formOpen}
        editing={editing}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
      />
      <ConfirmDialog
        open={archiveTarget !== null}
        onOpenChange={(o) => {
          if (!o) setArchiveTarget(null);
        }}
        title={<Trans>Arsipkan reward?</Trans>}
        description={
          archiveTarget ? (
            <Trans>"{archiveTarget.name}" tidak akan bisa ditukar lagi.</Trans>
          ) : undefined
        }
        confirmLabel={<Trans>Arsipkan</Trans>}
        destructive
        onConfirm={async () => {
          if (!archiveTarget) return;
          try {
            await archive({ id: archiveTarget._id });
            toast.success(t`Reward diarsipkan.`, { description: t`Tidak bisa ditukar lagi.` });
          } catch (err) {
            const message = err instanceof Error ? err.message : t`Gagal mengarsipkan reward.`;
            toast.error(message);
            throw err;
          }
        }}
      />
    </section>
  );
}

function LoyaltyPage() {
  const { t } = useLingui();
  const config = useQuery(api.loyalty.getConfig);
  const stats = useQuery(api.loyalty.stats);
  const updateConfig = useMutation(api.loyalty.updateConfig);

  // Seed the draft with `tiers` always an array so the editor binds cleanly.
  const seed: ConfigDraft | undefined = config && { ...config, tiers: config.tiers ?? [] };
  const { draft, setDraft, dirty, reset } = useEditableState<ConfigDraft>(seed);
  const setError = useErrorToast();

  function patch(p: Partial<ConfigDraft>) {
    if (!draft) return;
    setDraft({ ...draft, ...p });
  }

  function patchTier(index: number, p: Partial<LoyaltyTier>) {
    if (!draft) return;
    patch({ tiers: draft.tiers.map((tier, i) => (i === index ? { ...tier, ...p } : tier)) });
  }

  function addTier() {
    if (!draft) return;
    patch({ tiers: [...draft.tiers, { name: '', minSpendIDR: 0, earnMultiplier: 1 }] });
  }

  function removeTier(index: number) {
    if (!draft) return;
    patch({ tiers: draft.tiers.filter((_, i) => i !== index) });
  }

  async function handleSave() {
    if (!draft) return;
    setError(null);

    // Drop rows with an empty name; normalize the rest.
    const tiers: LoyaltyTier[] = draft.tiers
      .filter((tier) => tier.name.trim().length > 0)
      .map((tier) => ({
        name: tier.name.trim(),
        minSpendIDR: Number.isNaN(tier.minSpendIDR) ? 0 : tier.minSpendIDR,
        earnMultiplier: Number.isNaN(tier.earnMultiplier) ? 1 : tier.earnMultiplier,
      }));

    // Client-side guard: every multiplier must be ≥ 1.
    if (tiers.some((tier) => tier.earnMultiplier < 1)) {
      const msg = t`Pengali poin minimal 1.`;
      setError(msg);
      return;
    }

    try {
      await updateConfig({
        enabled: draft.enabled,
        earnRatePerIDR: draft.earnRatePerIDR,
        redeemBlockPoints: draft.redeemBlockPoints,
        redeemBlockIDR: draft.redeemBlockIDR,
        tiers,
      });
      toast.success(t`Pengaturan loyalitas disimpan.`, {
        description: t`Berlaku untuk penjualan berikutnya.`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : t`Gagal menyimpan.`);
      throw e;
    }
  }

  return (
    <main className="p-4">
      <PageHeader title={<Trans>Loyalitas</Trans>} />

      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <div className="grid grid-cols-2 gap-3">
          <Stat label={<Trans>Anggota</Trans>} value={stats?.memberCount} />
          <Stat label={<Trans>Poin beredar</Trans>} value={stats?.pointsOutstanding} />
        </div>

        {config === undefined || !draft ? (
          <FormSkeleton rows={4} />
        ) : (
          <>
            <section className="flex flex-col gap-2">
              <SectionHeading title={<Trans>Program poin</Trans>} />
              <div className="divide-y rounded-[10px] border bg-card">
                <Row
                  label={<Trans>Program aktif</Trans>}
                  description={<Trans>Jika nonaktif, pelanggan tidak memperoleh poin.</Trans>}
                >
                  <Switch
                    aria-label={t`Program aktif`}
                    checked={draft.enabled}
                    onCheckedChange={(checked) => patch({ enabled: checked })}
                  />
                </Row>

                <Row
                  label={<Trans>Perolehan poin</Trans>}
                  description={<Trans>1 poin per {formatIDR(draft.earnRatePerIDR)} belanja.</Trans>}
                >
                  <Trans>1 poin / Rp</Trans>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={draft.earnRatePerIDR}
                    onChange={(e) => patch({ earnRatePerIDR: toInt(e.target.value) })}
                    className="h-8 w-24"
                    aria-label={t`Perolehan poin`}
                  />
                </Row>

                <Row
                  label={<Trans>Penukaran poin</Trans>}
                  description={
                    <Trans>
                      {formatCount(draft.redeemBlockPoints)} poin ={' '}
                      {formatIDR(draft.redeemBlockIDR)}.
                    </Trans>
                  }
                >
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={draft.redeemBlockPoints}
                    onChange={(e) => patch({ redeemBlockPoints: toInt(e.target.value) })}
                    className="h-8 w-20"
                    aria-label={t`Jumlah poin`}
                  />
                  <Trans>poin = Rp</Trans>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={draft.redeemBlockIDR}
                    onChange={(e) => patch({ redeemBlockIDR: toInt(e.target.value) })}
                    className="h-8 w-24"
                    aria-label={t`Nilai rupiah`}
                  />
                </Row>
              </div>
            </section>

            <section className="flex flex-col gap-2">
              <SectionHeading
                title={<Trans>Tier</Trans>}
                description={
                  <Trans>Pelanggan dengan belanja lebih tinggi memperoleh pengali poin.</Trans>
                }
              >
                <Button type="button" variant="outline" size="sm" className="h-7" onClick={addTier}>
                  <Plus />
                  <Trans>Tambah tier</Trans>
                </Button>
              </SectionHeading>

              {draft.tiers.length > 0 ? (
                <div className="flex flex-col gap-2 rounded-[10px] border bg-card p-2">
                  <div aria-hidden className="flex gap-2 px-1 text-xs text-muted-foreground">
                    <span className="flex-1">
                      <Trans>Nama tier</Trans>
                    </span>
                    <span className="w-28">
                      <Trans>Belanja minimum</Trans>
                    </span>
                    <span className="w-20">
                      <Trans>Pengali poin</Trans>
                    </span>
                    <span className="w-7" />
                  </div>
                  {draft.tiers.map((tier, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: tier rows are positional draft state with no stable id
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={tier.name}
                        onChange={(e) => patchTier(index, { name: e.target.value })}
                        placeholder={t`Nama tier`}
                        aria-label={t`Nama tier`}
                        className="h-8 flex-1"
                      />
                      <Input
                        type="number"
                        min={0}
                        step={1}
                        value={tier.minSpendIDR}
                        onChange={(e) => patchTier(index, { minSpendIDR: toInt(e.target.value) })}
                        aria-label={t`Belanja minimum`}
                        className="h-8 w-28"
                      />
                      <Input
                        type="number"
                        min={1}
                        step="0.1"
                        value={tier.earnMultiplier}
                        onChange={(e) =>
                          patchTier(index, { earnMultiplier: toFloat(e.target.value) })
                        }
                        aria-label={t`Pengali poin`}
                        className="h-8 w-20"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground"
                        onClick={() => removeTier(index)}
                        aria-label={t`Hapus tier`}
                      >
                        <X />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          </>
        )}

        <RewardsSection />

        <TopCustomers customers={stats?.topCustomers} />

        {draft ? <SaveBar dirty={dirty} onReset={reset} onSave={handleSave} /> : null}
      </div>
    </main>
  );
}
