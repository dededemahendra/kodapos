'use client';

import { useAuthActions } from '@convex-dev/auth/react';
import { Trans } from '@lingui/react/macro';
import { Link, useNavigate } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { Languages, LifeBuoy, LineChart, LogOut, RefreshCw, Settings, Users } from 'lucide-react';
import { useLocale } from '~/components/locale-provider';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useActiveCashier } from '~/lib/active-cashier';
import { defaultAvatarUrl } from '~/lib/avatar';
import { LOCALES, type Locale } from '~/lib/locale';

/** The cafe's picture, or an illustrated default seeded by its stable id. */
function useAccount() {
  const cafe = useQuery(api.cafes.myCafe, {});
  const name = cafe?.name ?? 'kodapos';
  const avatarUrl = cafe?.logoUrl ?? (cafe ? defaultAvatarUrl(cafe._id) : undefined);
  return { name, initial: name.charAt(0).toUpperCase(), avatarUrl };
}

/** Settings, cashier, language and sign out, for whichever menu holds them. */
export function AccountMenuItems({
  onNavigate,
  hideHelp,
  subClassName,
}: {
  onNavigate?: () => void;
  /** For menus that already list the help centre. */
  hideHelp?: boolean;
  /** Sizes the language submenu to match the menu holding it. */
  subClassName?: string;
}) {
  const { signOut } = useAuthActions();
  const navigate = useNavigate();
  const record = useMutation(api.cashierSessions.record);
  const { cashierId, clearCashier } = useActiveCashier();
  const { locale, setLocale } = useLocale();
  async function handleSignOut(): Promise<void> {
    if (cashierId) {
      try {
        await record({ cashierId, type: 'logout' });
      } catch {
        /* best effort */
      }
    }
    clearCashier();
    await signOut();
    window.location.replace('/');
  }

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuItem asChild>
          <Link onClick={onNavigate} to="/settings/profile">
            <Settings />
            <Trans>Pengaturan</Trans>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link onClick={onNavigate} to="/settings/staff">
            <Users />
            <Trans>Kelola staf</Trans>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link onClick={onNavigate} to="/reports" search={{ preset: 'today' }}>
            <LineChart />
            <Trans>Laporan</Trans>
          </Link>
        </DropdownMenuItem>
        {hideHelp ? null : (
          <DropdownMenuItem asChild>
            <Link onClick={onNavigate} to="/help">
              <LifeBuoy />
              <Trans>Bantuan</Trans>
            </Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem className="cursor-pointer" onClick={() => void navigate({ to: '/pin' })}>
        <RefreshCw />
        <Trans>Ganti kasir</Trans>
      </DropdownMenuItem>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <Languages />
          <Trans>Bahasa</Trans>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className={subClassName}>
          <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
            {LOCALES.map((l) => (
              <DropdownMenuRadioItem key={l.value} value={l.value}>
                {l.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem className="cursor-pointer" onClick={handleSignOut} variant="destructive">
        <LogOut />
        <Trans>Keluar</Trans>
      </DropdownMenuItem>
    </>
  );
}

export function NavUser() {
  const { name, initial, avatarUrl } = useAccount();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="size-8 cursor-pointer">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-3">
          <Avatar className="size-10">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{name}</p>
            <p className="truncate text-muted-foreground text-xs">
              <Trans>Pemilik</Trans>
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <AccountMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
