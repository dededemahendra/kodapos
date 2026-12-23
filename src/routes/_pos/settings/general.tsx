import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { useMemo, useState } from 'react';
import { useLocale } from '~/components/locale-provider';
import {
  RowSep,
  SettingRow,
  SettingsPageHeader,
  SettingsSection,
} from '~/components/settings/primitives';
import { SaveBar } from '~/components/settings/save-bar';
import { useEditableState } from '~/components/settings/use-editable-state';
import { Input } from '~/components/ui/input';
import { FormSkeleton } from '~/components/ui/loading-skeletons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Switch } from '~/components/ui/switch';
import { useErrorToast } from '~/lib/form-errors';
import { applyInterfacePreferences } from '~/lib/interface-preferences';
import { LOCALES, type Locale } from '~/lib/locale';
import {
  applyDensity,
  type Density,
  getDensity,
  storeDensity,
  useBoolPreference,
  usePreference,
} from '~/lib/preferences';

export const Route = createFileRoute('/_pos/settings/general')({
  component: GeneralSettings,
});

// ---------------------------------------------------------------------------
// Section IDs
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A saved choice of this browser, applied as soon as it is picked. */
function PreferenceSelect({
  name,
  fallback,
  options,
}: {
  name: string;
  fallback: string;
  options: { value: string; label: React.ReactNode }[];
}) {
  const [value, setValue] = usePreference<string>(name, fallback);
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PreferenceSwitch({ name, label }: { name: string; label: string }) {
  const [checked, setChecked] = useBoolPreference(name, false);
  return (
    <Switch
      aria-label={label}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        applyInterfacePreferences();
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// Section content components
// ---------------------------------------------------------------------------

function RegionSection({
  locale,
  setLocale,
  dateFormat,
  setDateFormat,
  timeFormat,
  setTimeFormat,
}: {
  locale: string;
  setLocale: (v: Locale) => void;
  dateFormat: string;
  setDateFormat: (v: string) => void;
  timeFormat: string;
  setTimeFormat: (v: string) => void;
}) {
  return (
    <SettingsSection title={<Trans>Bahasa &amp; Wilayah</Trans>}>
      <SettingRow
        label={<Trans>Bahasa</Trans>}
        description={<Trans>Bahasa tampilan aplikasi.</Trans>}
        control={
          <Select value={locale} onValueChange={(v) => setLocale(v as Locale)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOCALES.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Format Tanggal</Trans>}
        description={<Trans>Cara tanggal ditampilkan di struk dan laporan.</Trans>}
        control={
          <Select value={dateFormat} onValueChange={setDateFormat}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dmy-short">13 Mei 2026</SelectItem>
              <SelectItem value="dmy-numeric">13/05/2026</SelectItem>
              <SelectItem value="iso">2026-05-13</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Format Waktu</Trans>}
        description={<Trans>Format jam 24-jam atau 12-jam (AM/PM).</Trans>}
        control={
          <Select value={timeFormat} onValueChange={setTimeFormat}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24">
                <Trans>24 jam</Trans>
              </SelectItem>
              <SelectItem value="12">
                <Trans>12 jam (AM/PM)</Trans>
              </SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Hari pertama dalam minggu</Trans>}
        description={<Trans>Dipakai di pemilih tanggal.</Trans>}
        control={
          <PreferenceSelect
            name="weekStart"
            fallback="sunday"
            options={[
              { value: 'sunday', label: <Trans>Minggu</Trans> },
              { value: 'monday', label: <Trans>Senin</Trans> },
            ]}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Mata Uang</Trans>}
        description={<Trans>Semua transaksi dalam Rupiah.</Trans>}
        control={<span className="text-sm font-mono text-muted-foreground">Rupiah (Rp)</span>}
      />
    </SettingsSection>
  );
}

function AppearanceSection({
  density,
  handleDensity,
}: {
  density: Density;
  handleDensity: (v: string) => void;
}) {
  const { t } = useLingui();
  return (
    <SettingsSection title={<Trans>Tampilan</Trans>}>
      <SettingRow
        label={<Trans>Kepadatan tampilan</Trans>}
        description={<Trans>Atur kerapatan elemen antarmuka.</Trans>}
        control={
          <Select value={density} onValueChange={handleDensity}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compact">
                <Trans>Ringkas</Trans>
              </SelectItem>
              <SelectItem value="comfortable">
                <Trans>Nyaman</Trans>
              </SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Baris per halaman</Trans>}
        description={<Trans>Jumlah baris awal di setiap tabel.</Trans>}
        control={
          <PreferenceSelect
            name="rowsPerPage"
            fallback="10"
            options={[
              { value: '10', label: '10' },
              { value: '20', label: '20' },
              { value: '50', label: '50' },
            ]}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Kurangi animasi</Trans>}
        description={<Trans>Matikan gerakan dan transisi.</Trans>}
        control={<PreferenceSwitch name="reduceMotion" label={t`Kurangi animasi`} />}
      />

      <RowSep />

      <SettingRow
        label={<Trans>Kursor penunjuk</Trans>}
        description={<Trans>Tampilkan tangan di atas tombol dan tautan.</Trans>}
        control={<PreferenceSwitch name="pointerCursor" label={t`Kursor penunjuk`} />}
      />
    </SettingsSection>
  );
}

function OrdersSection({
  t,
  confirmClearCart,
  setConfirmClearCart,
  orderPrefix,
  setOrderPrefix,
}: {
  t: (s: TemplateStringsArray, ...args: unknown[]) => string;
  confirmClearCart: boolean;
  setConfirmClearCart: (v: boolean) => void;
  orderPrefix: string;
  setOrderPrefix: (v: string) => void;
}) {
  return (
    <SettingsSection title={<Trans>Pesanan</Trans>}>
      <SettingRow
        label={<Trans>Konfirmasi sebelum kosongkan keranjang</Trans>}
        description={<Trans>Tampilkan dialog konfirmasi sebelum keranjang dikosongkan.</Trans>}
        control={
          <Switch
            checked={confirmClearCart}
            onCheckedChange={setConfirmClearCart}
            aria-label={t`Konfirmasi sebelum kosongkan keranjang`}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Awalan nomor pesanan</Trans>}
        description={<Trans>Prefiks yang ditambahkan di depan nomor pesanan.</Trans>}
        control={
          <Input
            value={orderPrefix}
            onChange={(e) => setOrderPrefix(e.target.value)}
            placeholder={t`mis. INV-`}
            aria-label={t`Awalan nomor pesanan`}
            className="h-8 w-44"
          />
        }
      />
    </SettingsSection>
  );
}

function NotificationsSection({
  t,
  lowStockAlerts,
  setLowStockAlerts,
  saleSound,
  setSaleSound,
}: {
  t: (s: TemplateStringsArray, ...args: unknown[]) => string;
  lowStockAlerts: boolean;
  setLowStockAlerts: (v: boolean) => void;
  saleSound: boolean;
  setSaleSound: (v: boolean) => void;
}) {
  return (
    <SettingsSection title={<Trans>Notifikasi</Trans>}>
      <SettingRow
        label={<Trans>Peringatan stok rendah</Trans>}
        description={<Trans>Tampilkan peringatan saat stok bahan mendekati ambang batas.</Trans>}
        control={
          <Switch
            checked={lowStockAlerts}
            onCheckedChange={setLowStockAlerts}
            aria-label={t`Peringatan stok rendah`}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Suara saat transaksi berhasil</Trans>}
        description={<Trans>Putar suara konfirmasi setelah pembayaran selesai.</Trans>}
        control={
          <Switch
            checked={saleSound}
            onCheckedChange={setSaleSound}
            aria-label={t`Suara saat transaksi berhasil`}
          />
        }
      />
    </SettingsSection>
  );
}

function SecuritySection({
  t,
  pinForVoid,
  setPinForVoid,
  autoLock,
  setAutoLock,
}: {
  t: (s: TemplateStringsArray, ...args: unknown[]) => string;
  pinForVoid: boolean;
  setPinForVoid: (v: boolean) => void;
  autoLock: string;
  setAutoLock: (v: string) => void;
}) {
  return (
    <SettingsSection title={<Trans>Keamanan</Trans>}>
      <SettingRow
        label={<Trans>Wajib PIN untuk void/refund</Trans>}
        description={<Trans>Kasir harus memasukkan PIN pemilik untuk membatalkan transaksi.</Trans>}
        control={
          <Switch
            checked={pinForVoid}
            onCheckedChange={setPinForVoid}
            aria-label={t`Wajib PIN untuk void/refund`}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Kunci otomatis saat tidak aktif</Trans>}
        description={<Trans>Kembali ke layar PIN setelah periode tidak aktif.</Trans>}
        control={
          <Select value={autoLock} onValueChange={setAutoLock}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="off">
                <Trans>Mati</Trans>
              </SelectItem>
              <SelectItem value="5">
                <Trans>5 menit</Trans>
              </SelectItem>
              <SelectItem value="15">
                <Trans>15 menit</Trans>
              </SelectItem>
              <SelectItem value="30">
                <Trans>30 menit</Trans>
              </SelectItem>
            </SelectContent>
          </Select>
        }
      />
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Ringkasan email — persists to Convex via settings.updateNotifications
// ---------------------------------------------------------------------------

interface NotificationsDraft {
  emailSummaryOnClose: boolean;
  summaryEmail: string;
  emailLowStockDaily: boolean;
}

function EmailSummarySection() {
  const { t } = useLingui();
  const s = useQuery(api.settings.get);
  const updateNotifications = useMutation(api.settings.updateNotifications);
  const setError = useErrorToast();

  const initialDraft = useMemo<NotificationsDraft | undefined>(() => {
    if (!s) return undefined;
    const n = s.notifications ?? { emailSummaryOnClose: false };
    return {
      emailSummaryOnClose: n.emailSummaryOnClose,
      summaryEmail: ('summaryEmail' in n ? n.summaryEmail : undefined) ?? '',
      emailLowStockDaily: ('emailLowStockDaily' in n ? n.emailLowStockDaily : undefined) ?? false,
    };
  }, [s]);

  const { draft, setDraft, dirty, reset } = useEditableState<NotificationsDraft>(initialDraft);

  if (s === undefined) {
    return (
      <SettingsSection title={<Trans>Ringkasan email</Trans>}>
        <FormSkeleton rows={3} />
      </SettingsSection>
    );
  }
  if (!draft) return null;

  async function handleSave() {
    const d = draft;
    if (!d) return;
    setError(null);
    try {
      const summaryEmail = d.summaryEmail.trim() || undefined;
      await updateNotifications({
        notifications: {
          emailSummaryOnClose: d.emailSummaryOnClose,
          ...(summaryEmail !== undefined ? { summaryEmail } : {}),
          emailLowStockDaily: d.emailLowStockDaily,
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : t`Gagal menyimpan.`);
      throw e;
    }
  }

  return (
    <SettingsSection title={<Trans>Ringkasan email</Trans>}>
      <SettingRow
        label={<Trans>Kirim ringkasan saat tutup shift</Trans>}
        description={<Trans>Kirim rekap penjualan dan kas ke email saat shift ditutup.</Trans>}
        control={
          <Switch
            checked={draft.emailSummaryOnClose}
            onCheckedChange={(checked) => setDraft({ ...draft, emailSummaryOnClose: checked })}
            aria-label={t`Kirim ringkasan saat tutup shift`}
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Email penerima ringkasan</Trans>}
        control={
          <Input
            type="email"
            value={draft.summaryEmail}
            onChange={(e) => setDraft({ ...draft, summaryEmail: e.target.value })}
            placeholder="email@contoh.com"
            aria-label={t`Email penerima ringkasan`}
            className="h-8 w-56"
          />
        }
      />

      <RowSep />

      <SettingRow
        label={<Trans>Email peringatan stok menipis harian</Trans>}
        description={<Trans>Memakai email penerima yang sama.</Trans>}
        control={
          <Switch
            checked={draft.emailLowStockDaily}
            onCheckedChange={(checked) => setDraft({ ...draft, emailLowStockDaily: checked })}
            aria-label={t`Email peringatan stok menipis harian`}
          />
        }
      />

      <SaveBar dirty={dirty} onReset={reset} onSave={handleSave} />
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

function GeneralSettings() {
  const { t } = useLingui();
  const { locale, setLocale } = useLocale();

  // Tampilan — density (live)
  const [density, setDensityState] = useState<Density>(() => getDensity());
  function handleDensity(v: string) {
    const d = v as Density;
    setDensityState(d);
    storeDensity(d);
    applyDensity(d);
  }

  // Tampilan — tema (live)
  // Bahasa & Wilayah
  const [dateFormat, setDateFormat] = usePreference<string>('dateFormat', 'dmy-short');
  const [timeFormat, setTimeFormat] = usePreference<string>('timeFormat', '24');

  // Pesanan
  const [confirmClearCart, setConfirmClearCart] = useBoolPreference('confirmClearCart', true);
  const [orderPrefix, setOrderPrefix] = usePreference<string>('orderPrefix', '');

  // Notifikasi
  const [lowStockAlerts, setLowStockAlerts] = useBoolPreference('lowStockAlerts', true);
  const [saleSound, setSaleSound] = useBoolPreference('saleSound', false);

  // Keamanan
  const [pinForVoid, setPinForVoid] = useBoolPreference('pinForVoid', true);
  const [autoLock, setAutoLock] = usePreference<string>('autoLock', 'off');

  return (
    <div className="space-y-6">
      <SettingsPageHeader
        title={<Trans>Umum</Trans>}
        description={<Trans>Perubahan berlaku langsung.</Trans>}
      />

      <RegionSection
        locale={locale}
        setLocale={setLocale}
        dateFormat={dateFormat}
        setDateFormat={setDateFormat}
        timeFormat={timeFormat}
        setTimeFormat={setTimeFormat}
      />

      <AppearanceSection density={density} handleDensity={handleDensity} />

      <EmailSummarySection />

      <OrdersSection
        t={t}
        confirmClearCart={confirmClearCart}
        setConfirmClearCart={setConfirmClearCart}
        orderPrefix={orderPrefix}
        setOrderPrefix={setOrderPrefix}
      />

      <NotificationsSection
        t={t}
        lowStockAlerts={lowStockAlerts}
        setLowStockAlerts={setLowStockAlerts}
        saleSound={saleSound}
        setSaleSound={setSaleSound}
      />

      <SecuritySection
        t={t}
        pinForVoid={pinForVoid}
        setPinForVoid={setPinForVoid}
        autoLock={autoLock}
        setAutoLock={setAutoLock}
      />
    </div>
  );
}
