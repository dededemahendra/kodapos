'use client';

import { Trans } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import type { Id } from 'convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { Check, ChevronDown, LayoutGrid, Plus, Store } from 'lucide-react';
import { useState } from 'react';
import { AddOutletDialog } from '~/components/add-outlet-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SidebarMenuButton } from '~/components/ui/sidebar';
import { usePermissions } from '~/lib/permissions';

export function OutletSwitcher() {
  const outlets = useQuery(api.outlets.myOutlets, {});
  const setActive = useMutation(api.outlets.setActiveOutlet);
  const active = outlets?.find((o) => o.isActive) ?? outlets?.[0];
  const activeName = active?.name ?? 'kodapos';
  const initial = activeName.charAt(0).toUpperCase();
  const { isOwner } = usePermissions();
  const [addOpen, setAddOpen] = useState(false);
  const navigate = useNavigate();

  async function handleSelect(cafeId: Id<'cafes'>): Promise<void> {
    if (!active || cafeId === active.cafeId) return;
    await setActive({ cafeId });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton className="h-[28px] w-auto max-w-full gap-[6px] rounded-[8px] bg-[#18181a] py-0 pr-[8px] pl-[4px] data-[state=open]:bg-sidebar-accent">
            <div className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-selected text-[11px] font-semibold text-selected-foreground">
              {initial}
            </div>
            <span className="truncate text-[13px] font-[500] tracking-normal text-heading!">
              {activeName}
            </span>
            <ChevronDown className="size-[12px]! shrink-0 text-muted-foreground" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
        >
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
          {outlets && outlets.length > 0 ? <DropdownMenuSeparator /> : null}
          <DropdownMenuLabel className="font-normal text-[10px] text-muted-foreground">
            kodapos v{__APP_VERSION__}
          </DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddOutletDialog open={addOpen} onOpenChange={setAddOpen} />
    </>
  );
}
