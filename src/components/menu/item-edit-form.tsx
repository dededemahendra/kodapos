import { Trans, useLingui } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import type { Doc, Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { ChevronDown, ChevronUp, ImageIcon, Plus, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ConfirmArchive } from '~/components/menu/confirm-archive';
import { RowSep, SettingRow, SettingsSection } from '~/components/settings/primitives';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { SearchSelect } from '~/components/ui/search-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Spinner } from '~/components/ui/spinner';
import { Switch } from '~/components/ui/switch';
import { useErrorToast } from '~/lib/form-errors';
import { toast } from '~/lib/toast';
import { uploadToStorage } from '~/lib/upload';

export interface AttachedGroupRow {
  group: Doc<'modifierGroups'>;
  position: number;
}

export interface VariantRow {
  _id: Id<'menuItemVariants'>;
  name: string;
  priceIDR: number;
  position: number;
  barcode?: string;
}

export interface ItemEditFormProps {
  itemId: Id<'menuItems'> | 'new';
  initial: {
    name: string;
    categoryId: Id<'categories'> | '';
    priceIDR: number;
    isActive: boolean;
    barcode: string;
    imageStorageId?: Id<'_storage'>;
    imageUrl?: string | null;
  };
  attached: AttachedGroupRow[];
  variants: VariantRow[];
  onSaved: (id: Id<'menuItems'>) => void;
}

export function ItemEditForm(props: ItemEditFormProps) {
  const { t } = useLingui();
  const categories = useQuery(api.menu.categories.list, {});
  const allGroups = useQuery(api.menu.modifierGroups.list, {});
  const generateUploadUrl = useMutation(api.cafes.generateUploadUrl);
  const createItem = useMutation(api.menu.items.create);
  const updateItem = useMutation(api.menu.items.update);
  const setActive = useMutation(api.menu.items.setActive);
  const archive = useMutation(api.menu.items.archive);
  const attachGroup = useMutation(api.menu.itemGroups.attach);
  const detachGroup = useMutation(api.menu.itemGroups.detach);
  const reorderGroup = useMutation(api.menu.itemGroups.reorder);
  const createVariant = useMutation(api.menu.variants.create);
  const updateVariant = useMutation(api.menu.variants.update);
  const archiveVariant = useMutation(api.menu.variants.archive);
  const assignVariantBarcode = useMutation(api.menu.variants.assignBarcode);

  const [name, setName] = useState(props.initial.name);
  const [categoryId, setCategoryId] = useState<Id<'categories'> | ''>(props.initial.categoryId);
  const [priceIDR, setPriceIDR] = useState<number>(props.initial.priceIDR);
  const [isActive, setIsActive] = useState(props.initial.isActive);
  const [barcode, setBarcode] = useState(props.initial.barcode);
  const [imageStorageId, setImageStorageId] = useState<Id<'_storage'> | undefined>(
    props.initial.imageStorageId
  );
  const [imageUrl, setImageUrl] = useState<string | null>(props.initial.imageUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);
  const setError = useErrorToast();
  const [submitting, setSubmitting] = useState(false);

  async function onImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const storageId = await uploadToStorage(generateUploadUrl, file);
      setImageStorageId(storageId);
      setImageUrl(URL.createObjectURL(file));
    } catch {
      setError(t`Gagal mengunggah gambar.`);
    } finally {
      setUploading(false);
      if (imgRef.current) imgRef.current.value = '';
    }
  }

  function removeImage() {
    setImageStorageId(undefined);
    setImageUrl(null);
  }

  async function addVariant() {
    if (props.itemId === 'new') return;
    try {
      await createVariant({ menuItemId: props.itemId, name: t`Varian baru`, priceIDR });
      toast.success(t`Varian ditambahkan.`, { description: t`Bisa dipilih di kasir.` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal menambah varian.`);
    }
  }

  const attachedIds = new Set(props.attached.map((a) => a.group._id));
  const availableGroups = (allGroups ?? []).filter((g) => !attachedIds.has(g._id));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!categoryId) {
      setError(t`Pilih kategori terlebih dahulu.`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      let id: Id<'menuItems'>;
      if (props.itemId === 'new') {
        id = await createItem({
          categoryId,
          name,
          priceIDR,
          ...(imageStorageId ? { imageStorageId } : {}),
          ...(barcode.trim() ? { barcode: barcode.trim() } : {}),
        });
      } else {
        await updateItem({
          id: props.itemId,
          categoryId,
          name,
          priceIDR,
          ...(imageStorageId ? { imageStorageId } : {}),
          barcode: barcode.trim(),
        });
        id = props.itemId;
      }
      if (props.itemId !== 'new' && isActive !== props.initial.isActive) {
        await setActive({ id, isActive });
      }
      props.onSaved(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t`Gagal menyimpan item.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <SettingsSection title={<Trans>Dasar</Trans>}>
            <SettingRow
              label={<Trans>Nama</Trans>}
              control={
                <Input
                  id="name"
                  aria-label={t`Nama`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  className="w-64"
                />
              }
            />
            <RowSep />
            <SettingRow
              label={<Trans>Kategori</Trans>}
              control={
                <div className="w-64">
                  <SearchSelect
                    id="categoryId"
                    value={categoryId}
                    onValueChange={(v) => setCategoryId(v as Id<'categories'>)}
                    placeholder={t`Pilih kategori`}
                    options={(categories ?? []).map((c) => ({ value: c._id, label: c.name }))}
                  />
                </div>
              }
            />
            <RowSep />
            <SettingRow
              label={<Trans>Harga (Rp)</Trans>}
              control={
                <Input
                  id="priceIDR"
                  aria-label={t`Harga (Rp)`}
                  type="number"
                  min="0"
                  step="500"
                  value={priceIDR}
                  onChange={(e) => setPriceIDR(Number(e.target.value))}
                  required
                  className="w-64"
                />
              }
            />
            <RowSep />
            <SettingRow
              label={<Trans>Barcode</Trans>}
              description={<Trans>Pindai atau ketik barcode produk.</Trans>}
              control={
                <Input
                  id="barcode"
                  aria-label={t`Barcode`}
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  inputMode="numeric"
                  maxLength={64}
                  className="w-64"
                />
              }
            />
            <RowSep />
            <SettingRow
              label={<Trans>Gambar item</Trans>}
              control={
                <div className="flex items-center gap-2">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt=""
                      className="size-12 rounded-[8px] border object-cover"
                    />
                  ) : (
                    <div className="grid size-12 place-items-center rounded-[8px] bg-muted text-muted-foreground">
                      <ImageIcon className="size-4" />
                    </div>
                  )}
                  <input
                    ref={imgRef}
                    type="file"
                    accept="image/*"
                    onChange={onImageChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploading}
                    onClick={() => imgRef.current?.click()}
                  >
                    {uploading ? <Spinner data-icon="inline-start" /> : null}
                    {imageStorageId ? <Trans>Ganti gambar</Trans> : <Trans>Unggah gambar</Trans>}
                  </Button>
                  {imageStorageId ? (
                    <Button type="button" variant="ghost" size="sm" onClick={removeImage}>
                      <Trans>Hapus gambar</Trans>
                    </Button>
                  ) : null}
                </div>
              }
            />
            {props.itemId !== 'new' && (
              <>
                <RowSep />
                <SettingRow
                  label={<Trans>Aktif (tampil ke kasir)</Trans>}
                  control={
                    <Switch
                      aria-label={t`Aktif (tampil ke kasir)`}
                      checked={isActive}
                      onCheckedChange={setIsActive}
                    />
                  }
                />
              </>
            )}
          </SettingsSection>

          {props.itemId !== 'new' && (
            <SettingsSection
              title={<Trans>Varian ({props.variants.length})</Trans>}
              description={
                <Trans>Harga varian menggantikan harga dasar item saat dipilih di kasir.</Trans>
              }
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => void addVariant()}>
                  <Plus data-icon="inline-start" />
                  <Trans>Tambah varian</Trans>
                </Button>
              }
            >
              {props.variants.length === 0 ? (
                <p className="py-3 text-xs text-muted-foreground">
                  <Trans>Belum ada varian. Tambahkan untuk menawarkan pilihan ukuran/harga.</Trans>
                </p>
              ) : (
                <ul className="divide-y">
                  {props.variants.map((variant) => (
                    <VariantEditRow
                      key={variant._id}
                      variant={variant}
                      onSave={async (name, priceIDR, barcode) => {
                        await updateVariant({ id: variant._id, name, priceIDR, barcode });
                      }}
                      onAssignBarcode={async () => {
                        await assignVariantBarcode({ id: variant._id });
                      }}
                      onRemove={async () => {
                        await archiveVariant({ id: variant._id });
                      }}
                    />
                  ))}
                </ul>
              )}
            </SettingsSection>
          )}
        </div>

        <SettingsSection title={<Trans>Grup modifier ({props.attached.length})</Trans>}>
          {props.itemId === 'new' ? (
            <p className="py-3 text-xs text-muted-foreground">
              <Trans>Simpan item dulu untuk memasang grup modifier.</Trans>
            </p>
          ) : props.attached.length === 0 ? (
            <p className="py-3 text-xs text-muted-foreground">
              <Trans>Belum ada grup terpasang.</Trans>
            </p>
          ) : (
            <ul className="divide-y">
              {props.attached.map((a, i) => (
                <li key={a.group._id} className="flex items-center gap-1 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{a.group.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.group.required ? t`wajib` : t`opsional`} · {a.group.minSelect}/
                      {a.group.maxSelect}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={i === 0}
                    onClick={() =>
                      props.itemId !== 'new' &&
                      reorderGroup({
                        menuItemId: props.itemId,
                        modifierGroupId: a.group._id,
                        direction: 'up',
                      })
                    }
                    aria-label={t`Naikkan urutan`}
                  >
                    <ChevronUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={i === props.attached.length - 1}
                    onClick={() =>
                      props.itemId !== 'new' &&
                      reorderGroup({
                        menuItemId: props.itemId,
                        modifierGroupId: a.group._id,
                        direction: 'down',
                      })
                    }
                    aria-label={t`Turunkan urutan`}
                  >
                    <ChevronDown />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() =>
                      props.itemId !== 'new' &&
                      detachGroup({ menuItemId: props.itemId, modifierGroupId: a.group._id })
                    }
                  >
                    <Trans>Lepas</Trans>
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {props.itemId !== 'new' && availableGroups.length > 0 && (
            <div className="border-t py-3">
              <Select
                // Always empty: picking a group attaches it, it is not a value.
                value=""
                onValueChange={async (id) => {
                  if (id && props.itemId !== 'new') {
                    await attachGroup({
                      menuItemId: props.itemId,
                      modifierGroupId: id as Id<'modifierGroups'>,
                    });
                  }
                }}
              >
                <SelectTrigger className="h-8 w-full text-[13px]" aria-label={t`+ Pasang grup…`}>
                  <SelectValue placeholder={t`+ Pasang grup…`} />
                </SelectTrigger>
                <SelectContent>
                  {availableGroups.map((g) => (
                    <SelectItem key={g._id} value={g._id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </SettingsSection>
      </div>

      <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t bg-background/95 py-3 backdrop-blur">
        <div>
          {props.itemId !== 'new' && (
            <ConfirmArchive
              noun="item"
              name={name}
              onConfirm={async () => {
                if (props.itemId === 'new') return;
                await archive({ id: props.itemId });
                props.onSaved(props.itemId);
              }}
              trigger={
                <Button type="button" variant="ghost" className="text-destructive">
                  <Trans>Arsipkan item</Trans>
                </Button>
              }
            />
          )}
        </div>
        <Button type="submit" disabled={submitting}>
          {submitting && <Spinner data-icon="inline-start" />}
          {submitting ? <Trans>Menyimpan…</Trans> : <Trans>Simpan</Trans>}
        </Button>
      </div>
    </form>
  );
}

function VariantEditRow(props: {
  variant: VariantRow;
  onSave: (name: string, priceIDR: number, barcode: string) => Promise<void>;
  onAssignBarcode: () => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const { t } = useLingui();
  const [name, setName] = useState(props.variant.name);
  const [price, setPrice] = useState<number>(props.variant.priceIDR);
  const [barcode, setBarcode] = useState(props.variant.barcode ?? '');

  // Keep local drafts in sync when the reactive query delivers fresh values.
  useEffect(() => {
    setName(props.variant.name);
  }, [props.variant.name]);
  useEffect(() => {
    setPrice(props.variant.priceIDR);
  }, [props.variant.priceIDR]);
  useEffect(() => {
    setBarcode(props.variant.barcode ?? '');
  }, [props.variant.barcode]);

  async function commit() {
    const trimmed = name.trim();
    const bc = barcode.trim();
    if (
      trimmed === props.variant.name &&
      price === props.variant.priceIDR &&
      bc === (props.variant.barcode ?? '')
    )
      return;
    try {
      await props.onSave(trimmed, price, bc);
      toast.success(t`Varian diperbarui.`, { description: t`Berlaku di kasir.` });
    } catch (err) {
      // Revert to the server value and surface the validation error.
      setName(props.variant.name);
      setPrice(props.variant.priceIDR);
      setBarcode(props.variant.barcode ?? '');
      toast.error(err instanceof Error ? err.message : t`Gagal menyimpan varian.`);
    }
  }

  async function assign() {
    try {
      await props.onAssignBarcode();
      toast.success(t`Barcode dibuat.`, { description: t`Siap dicetak.` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal membuat barcode.`);
    }
  }

  async function remove() {
    try {
      await props.onRemove();
      toast.success(t`Varian dihapus.`, { description: t`Tidak dijual lagi.` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t`Gagal menghapus varian.`);
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-2 py-2">
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => void commit()}
        maxLength={24}
        aria-label={t`Nama varian`}
        className="min-w-40 flex-1"
      />
      <Input
        type="number"
        min="0"
        step="500"
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
        onBlur={() => void commit()}
        aria-label={t`Harga varian (Rp)`}
        className="w-32"
      />
      <Input
        value={barcode}
        onChange={(e) => setBarcode(e.target.value)}
        onBlur={() => void commit()}
        inputMode="numeric"
        maxLength={64}
        placeholder={t`Barcode`}
        aria-label={t`Barcode varian`}
        className="w-40"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void assign()}
        disabled={barcode.trim().length > 0}
      >
        <Trans>Buat</Trans>
      </Button>
      <ConfirmArchive
        noun={t`varian`}
        name={props.variant.name}
        onConfirm={() => void remove()}
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t`Hapus varian`}
            className="text-destructive"
          >
            <X />
          </Button>
        }
      />
    </li>
  );
}
