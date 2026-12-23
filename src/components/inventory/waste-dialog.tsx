import { Trans, useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { type FormEvent, useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Reveal } from '~/components/ui/reveal';
import { SearchSelect } from '~/components/ui/search-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Spinner } from '~/components/ui/spinner';
import { useErrorToast } from '~/lib/form-errors';
import { formatIDR } from '~/lib/money';
import { toast } from '~/lib/toast';

// Raw enum values match convex/waste.ts; labels are translated at render time.
const REASONS = ['rusak', 'basi', 'tumpah', 'salah_masak', 'lainnya'] as const;
type WasteReason = (typeof REASONS)[number];

export function WasteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLingui();
  const ingredients = useQuery(api.ingredients.list, {});
  const record = useMutation(api.waste.record);

  const reasonLabels: Record<WasteReason, string> = {
    rusak: t`Rusak`,
    basi: t`Basi/Kedaluwarsa`,
    tumpah: t`Tumpah`,
    salah_masak: t`Salah masak`,
    lainnya: t`Lainnya`,
  };

  const [ingredientId, setIngredientId] = useState<string>('');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<WasteReason>(REASONS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const setError = useErrorToast();

  useEffect(() => {
    if (open) {
      setIngredientId('');
      setQty('');
      setReason(REASONS[0]);
      setNote('');
      setError(null);
    }
  }, [open]);

  const selected = ingredients?.find((i) => i._id === ingredientId);
  const qtyNum = Number.parseInt(qty, 10) || 0;
  const estLoss = selected ? qtyNum * selected.lastCostPerUnitIDR : 0;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ingredientId || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await record({
        ingredientId: ingredientId as Id<'ingredients'>,
        qtyWasted: qtyNum,
        wasteReason: reason,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      toast.success(t`Limbah dicatat.`, { description: t`Stok sudah dikurangi.` });
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : t`Gagal mencatat limbah.`;
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <Trans>Catat limbah</Trans>
          </DialogTitle>
          <DialogDescription>
            <Trans>Bahan yang terbuang.</Trans>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="waste-ingredient">
                <Trans>Bahan</Trans>
              </FieldLabel>
              <SearchSelect
                id="waste-ingredient"
                value={ingredientId}
                onValueChange={setIngredientId}
                placeholder={t`Pilih bahan`}
                options={(ingredients ?? []).map((i) => ({ value: i._id, label: i.name }))}
              />
            </Field>
            <Reveal open={Boolean(selected)}>
              {selected && (
                <div className="rounded-md bg-muted px-3 py-2 text-sm">
                  <Trans>Stok saat ini:</Trans>{' '}
                  <span className="font-semibold tabular-nums">
                    {selected.currentStockQty} {selected.canonicalUnit}
                  </span>
                </div>
              )}
            </Reveal>
            <Field>
              <FieldLabel htmlFor="waste-qty">
                <Trans>Jumlah dibuang</Trans>
                {selected ? ` (${selected.canonicalUnit})` : ''}
              </FieldLabel>
              <Input
                id="waste-qty"
                type="number"
                min="1"
                step="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="waste-reason">
                <Trans>Alasan</Trans>
              </FieldLabel>
              <Select value={reason} onValueChange={(v) => setReason(v as WasteReason)}>
                <SelectTrigger id="waste-reason">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REASONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {reasonLabels[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="waste-note">
                <Trans>Catatan (opsional)</Trans>
              </FieldLabel>
              <Input
                id="waste-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
              />
            </Field>
            <Reveal open={Boolean(selected && qtyNum > 0)}>
              {selected && qtyNum > 0 && (
                <div className="text-sm text-muted-foreground">
                  <Trans>Perkiraan kerugian:</Trans>{' '}
                  <span className="font-semibold tabular-nums">{formatIDR(estLoss)}</span>
                </div>
              )}
            </Reveal>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              <Trans>Batal</Trans>
            </Button>
            <Button type="submit" disabled={submitting || !ingredientId}>
              {submitting && <Spinner data-icon="inline-start" />}
              {submitting ? <Trans>Menyimpan…</Trans> : <Trans>Simpan</Trans>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
