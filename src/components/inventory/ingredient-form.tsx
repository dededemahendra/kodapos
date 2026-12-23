import { Trans, useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { type FormEvent, useEffect, useState } from 'react';
import { ConfirmArchive } from '~/components/menu/confirm-archive';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Spinner } from '~/components/ui/spinner';
import { useErrorToast } from '~/lib/form-errors';
import { toast } from '~/lib/toast';

type CanonicalUnit = 'g' | 'ml' | 'piece';

export function IngredientForm({
  open,
  ingredientId,
  onOpenChange,
}: {
  open: boolean;
  ingredientId: Id<'ingredients'> | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLingui();
  const isEdit = ingredientId !== null;
  const existing = useQuery(
    api.ingredients.get,
    isEdit && ingredientId ? { id: ingredientId } : 'skip'
  );
  const upsert = useMutation(api.ingredients.upsert);
  const archive = useMutation(api.ingredients.archive);

  const [name, setName] = useState('');
  const [unit, setUnit] = useState<CanonicalUnit>('ml');
  const [reorderThreshold, setReorderThreshold] = useState<string>('0');
  const [lastCostPerUnitIDR, setLastCostPerUnitIDR] = useState<string>('0');
  const [barcode, setBarcode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const setError = useErrorToast();

  const unitLabels: Record<CanonicalUnit, string> = {
    g: t`Gram (g)`,
    ml: t`Mililiter (ml)`,
    piece: t`Buah (pcs)`,
  };

  useEffect(() => {
    if (open && existing) {
      setName(existing.name);
      setUnit(existing.canonicalUnit);
      setReorderThreshold(String(existing.reorderThreshold));
      setLastCostPerUnitIDR(String(existing.lastCostPerUnitIDR));
      setBarcode(existing.barcode ?? '');
    } else if (open && !isEdit) {
      setName('');
      setUnit('ml');
      setReorderThreshold('0');
      setLastCostPerUnitIDR('0');
      setBarcode('');
    }
    setError(null);
  }, [open, isEdit, existing]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await upsert({
        ...(ingredientId ? { id: ingredientId } : {}),
        name,
        canonicalUnit: unit,
        reorderThreshold: Number.parseInt(reorderThreshold, 10) || 0,
        lastCostPerUnitIDR: Number.parseInt(lastCostPerUnitIDR, 10) || 0,
        barcode: barcode.trim(),
      });
      toast.success(isEdit ? t`Bahan diperbarui.` : t`Bahan ditambahkan.`, {
        description: t`Bisa dipakai di resep.`,
      });
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : t`Gagal menyimpan bahan.`;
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
            {isEdit ? <Trans>Ubah bahan</Trans> : <Trans>Tambah bahan</Trans>}
          </DialogTitle>
          <DialogDescription>
            <Trans>Bahan baku untuk resep.</Trans>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="ing-name">
                <Trans>Nama</Trans>
              </FieldLabel>
              <Input
                id="ing-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ing-unit">
                <Trans>Satuan</Trans>
              </FieldLabel>
              <Select value={unit} onValueChange={(v) => setUnit(v as CanonicalUnit)}>
                <SelectTrigger id="ing-unit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['g', 'ml', 'piece'] as CanonicalUnit[]).map((u) => (
                    <SelectItem key={u} value={u}>
                      {unitLabels[u]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="ing-threshold">
                <Trans>Ambang isi ulang</Trans>
              </FieldLabel>
              <Input
                id="ing-threshold"
                type="number"
                min="0"
                step="1"
                value={reorderThreshold}
                onChange={(e) => setReorderThreshold(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ing-cost">
                <Trans>Biaya per satuan (Rp)</Trans>
              </FieldLabel>
              <Input
                id="ing-cost"
                type="number"
                min="0"
                step="1"
                value={lastCostPerUnitIDR}
                onChange={(e) => setLastCostPerUnitIDR(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ing-barcode">
                <Trans>Barcode</Trans>
              </FieldLabel>
              <Input
                id="ing-barcode"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                inputMode="numeric"
                maxLength={64}
                placeholder={t`Pindai atau ketik barcode bahan`}
              />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            {isEdit && ingredientId ? (
              <ConfirmArchive
                noun={t`bahan`}
                name={existing?.name ?? ''}
                trigger={
                  <Button type="button" variant="ghost" className="text-muted-foreground mr-auto">
                    <Trans>Arsipkan</Trans>
                  </Button>
                }
                onConfirm={async () => {
                  await archive({ id: ingredientId });
                  toast.success(t`Bahan diarsipkan.`, {
                    description: t`Tidak muncul lagi di pilihan.`,
                  });
                  onOpenChange(false);
                }}
              />
            ) : null}
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              <Trans>Batal</Trans>
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Spinner data-icon="inline-start" />}
              {submitting ? <Trans>Menyimpan…</Trans> : <Trans>Simpan</Trans>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
