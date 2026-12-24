'use client';

import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { Link, useNavigate } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { Bell, Check, ChevronDown, LayoutGrid, Plus, Store } from 'lucide-react';
import { useState } from 'react';
import { AddOutletDialog } from '~/components/add-outlet-dialog';
import { footerNavLinks } from '~/components/app-shared';
import { AccountMenuItems } from '~/components/nav-user';
import { NotificationsPanel, useNotifications } from '~/components/notifications-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SidebarMenuButton, useSidebar } from '~/components/ui/sidebar';
import { usePermissions } from '~/lib/permissions';
import { cn } from '~/lib/utils';

// Menu rows the same size as the sidebar rows beside them.
const sidebarSized =
  '[&_[role^=menuitem]]:h-[28px] [&_[role^=menuitem]]:gap-[6px] [&_[role^=menuitem]]:rounded-[8px] [&_[role^=menuitem]]:text-[13px] [&_[role^=menuitem]]:font-[500] [&_[role^=menuitem]_svg]:size-[14px]';

export function OutletSwitcher() {
  const outlets = useQuery(api.outlets.myOutlets, {});
  const setActive = useMutation(api.outlets.setActiveOutlet);
  const active = outlets?.find((o) => o.isActive) ?? outlets?.[0];
  const activeName = active?.name ?? 'kodapos';
  const initial = activeName.charAt(0).toUpperCase();
  const { isOwner } = usePermissions();
  const [addOpen, setAddOpen] = useState(false);
  const navigate = useNavigate();
  const { i18n } = useLingui();
  const { isMobile, setOpenMobile } = useSidebar();
  const [open, setOpen] = useState(false);
  const notifications = useNotifications();
  const unread = notifications.total;

  function close(): void {
    setOpen(false);
    if (isMobile) setTimeout(() => setOpenMobile(false), 0);
  }

  async function handleSelect(cafeId: Id<'cafes'>): Promise<void> {
    if (!active || cafeId === active.cafeId) return;
    await setActive({ cafeId });
  }

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton className="h-[28px] w-auto max-w-full gap-[6px] rounded-[8px] bg-[#18181a] py-0 pr-[8px] pl-[4px] data-[state=open]:bg-sidebar-accent">
            <div className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-selected text-[11px] font-semibold text-selected-foreground relative">
              {initial}
              {unread > 0 ? (
                <span className="absolute -top-px -right-px size-[7px] rounded-full bg-destructive ring-2 ring-sidebar" />
              ) : null}
            </div>
            <span className="truncate text-[13px] font-[500] tracking-normal text-heading!">
              {activeName}
            </span>
            <ChevronDown className="size-[12px]! shrink-0 text-muted-foreground" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className={cn('w-64', sidebarSized)}>
          <DropdownMenuLabel className="text-muted-foreground text-xs">
            <Trans>Outlet</Trans>
          </DropdownMenuLabel>
          {outlets?.map((o) => (
            <DropdownMenuItem
              key={o.cafeId}
              className="gap-2"
              onSelect={() => handleSelect(o.cafeId)}
            >
              <Store className="size-4 text-muted-foreground" />
              <span className="truncate">{o.name}</span>
              {o.isActive ? <Check className="ml-auto size-4" /> : null}
            </DropdownMenuItem>
          ))}
          {outlets && outlets.length > 1 ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="gap-2"
                onSelect={() =>
                  navigate({ to: '/all-outlets', search: { preset: 'today' as const } })
                }
              >
                <LayoutGrid className="size-4 text-muted-foreground" />
                <Trans>Semua outlet</Trans>
              </DropdownMenuItem>
            </>
          ) : null}
          {isOwner ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="gap-2"
                onSelect={(e) => {
                  e.preventDefault();
                  setAddOpen(true);
                }}
              >
                <Plus className="size-4" />
                <Trans>Tambah outlet</Trans>
              </DropdownMenuItem>
            </>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="[&>svg:last-child]:ml-0">
              <Bell />
              <Trans>Notifikasi</Trans>
              {unread > 0 ? (
                <span className="ml-auto text-muted-foreground text-xs tabular-nums">{unread}</span>
              ) : null}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-80 overflow-hidden p-0">
              <NotificationsPanel data={notifications} onNavigate={close} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <AccountMenuItems onNavigate={close} hideHelp subClassName={sidebarSized} />
          <DropdownMenuSeparator />
          {footerNavLinks.map((item) => (
            <DropdownMenuItem asChild key={item.path}>
              <Link to={item.path as string} onClick={close}>
                {item.icon}
                {i18n._(item.title)}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="font-normal text-[11px] text-muted-foreground">
            kodapos v{__APP_VERSION__} · <Trans>Akses awal</Trans>
          </DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddOutletDialog open={addOpen} onOpenChange={setAddOpen} />
    </>
  );
}
