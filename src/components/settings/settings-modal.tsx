import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { useLingui as useI18n } from '@lingui/react';
import { Trans, useLingui } from '@lingui/react/macro';
import { Link, useRouter } from '@tanstack/react-router';
import {
  IdCard,
  Percent,
  Plug,
  Printer,
  Search,
  SlidersHorizontal,
  Store,
  UsersRound,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { matchesSearch } from '~/components/settings/settings-search';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { usePermissions } from '~/lib/permissions';
import { cn } from '~/lib/utils';

interface Page {
  to: string;
  label: MessageDescriptor;
  keywords: MessageDescriptor;
  icon: ReactNode;
  ownerOnly?: boolean;
}

const GROUPS: { label: MessageDescriptor; pages: Page[] }[] = [
  {
    label: msg`Preferensi`,
    pages: [
      {
        to: '/settings/general',
        label: msg`Umum`,
        keywords: msg`bahasa tanggal waktu tampilan kepadatan animasi kursor keamanan notifikasi email pesanan`,
        icon: <SlidersHorizontal />,
      },
    ],
  },
  {
    label: msg`Outlet`,
    pages: [
      {
        to: '/settings/profile',
        label: msg`Profil`,
        keywords: msg`nama alamat kontak zona waktu jam operasional logo`,
        icon: <Store />,
      },
      {
        to: '/settings/tax',
        label: msg`Pajak & Pembayaran`,
        keywords: msg`pajak biaya layanan qris tunai metode`,
        icon: <Percent />,
      },
      {
        to: '/settings/receipt',
        label: msg`Struk & Printer`,
        keywords: msg`struk printer cetak kertas laci`,
        icon: <Printer />,
      },
    ],
  },
  {
    label: msg`Akses`,
    pages: [
      { to: '/settings/staff', label: msg`Staf`, keywords: msg`kasir pin peran`, icon: <IdCard /> },
      {
        to: '/settings/members',
        label: msg`Tim`,
        keywords: msg`undangan anggota email akses`,
        icon: <UsersRound />,
        ownerOnly: true,
      },
      {
        to: '/settings/integrations',
        label: msg`Integrasi`,
        keywords: msg`pembayaran token ai sambungan`,
        icon: <Plug />,
        ownerOnly: true,
      },
    ],
  },
];

const linkClass =
  'flex h-8 shrink-0 items-center gap-2 rounded-[8px] px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0';

/** Settings as a pop-up over the app, with its own searchable list of pages. */
export function SettingsModal({ children }: { children: ReactNode }) {
  const { t } = useLingui();
  const { i18n } = useI18n();
  const router = useRouter();
  const { isOwner } = usePermissions();
  const [query, setQuery] = useState('');

  function close() {
    if (router.history.canGoBack()) router.history.back();
    else void router.navigate({ to: '/dashboard' });
  }

  const groups = GROUPS.map((group) => ({
    ...group,
    pages: group.pages.filter(
      (page) =>
        (isOwner || !page.ownerOnly) &&
        matchesSearch(query, i18n._(page.label), i18n._(page.keywords))
    ),
  })).filter((group) => group.pages.length > 0);

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent
        // A toast is outside the pop-up; touching one must not close settings.
        onInteractOutside={(e) => e.preventDefault()}
        // Focus the pop-up itself, so no field opens already outlined.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="flex h-[min(780px,calc(100dvh-32px))] w-[calc(100vw-32px)] max-w-[1040px] flex-col gap-0 overflow-hidden p-0 compact:gap-0 compact:p-0 sm:rounded-[12px] md:flex-row"
      >
        <DialogTitle className="sr-only">
          <Trans>Pengaturan</Trans>
        </DialogTitle>
        <DialogDescription className="sr-only">
          <Trans>Atur aplikasi dan outlet Anda.</Trans>
        </DialogDescription>

        <div className="flex shrink-0 flex-col gap-3 border-b p-3 md:w-60 md:overflow-y-auto md:border-r md:border-b-0">
          <div className="relative mr-8 md:mr-0">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t`Cari…`}
              aria-label={t`Cari pengaturan`}
              className="h-8 rounded-full pl-8 text-[13px] compact:pl-8"
            />
          </div>

          <nav className="flex gap-1 overflow-x-auto md:flex-col md:gap-4 md:overflow-visible">
            {groups.map((group) => (
              <div key={group.label.id} className="flex gap-1 md:flex-col md:gap-0.5">
                <p className="hidden px-2 pb-1 text-xs text-muted-foreground md:block">
                  {i18n._(group.label)}
                </p>
                {group.pages.map((page) => (
                  <Link
                    key={page.to}
                    to={page.to}
                    replace
                    className={linkClass}
                    activeProps={{ className: cn(linkClass, 'bg-accent text-foreground') }}
                  >
                    {page.icon}
                    {i18n._(page.label)}
                  </Link>
                ))}
              </div>
            ))}
            {groups.length === 0 ? (
              <p className="px-2 text-xs text-muted-foreground">
                <Trans>Tidak ada yang cocok.</Trans>
              </p>
            ) : null}
          </nav>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-10 md:py-10">
          <div className="mx-auto w-full max-w-2xl">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
