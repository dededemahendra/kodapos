'use client';

import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Search, SquarePen } from 'lucide-react';
import type { SidebarNavItem } from '~/components/app-shared';
import { footerNavLinks, navGroups } from '~/components/app-shared';
import { LatestChange } from '~/components/latest-change';
import { NavGroup } from '~/components/nav-group';
import { OutletSwitcher } from '~/components/outlet-switcher';
import { Button } from '~/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '~/components/ui/sidebar';
import { openCommandPalette } from '~/lib/command-palette-open';
import { usePermissions } from '~/lib/permissions';
import { cn } from '~/lib/utils';

export function AppSidebar() {
  const { i18n, t } = useLingui();
  const { can, isOwner, isPlatformAdmin, isLoading } = usePermissions();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeMobile = () => {
    if (isMobile) setTimeout(() => setOpenMobile(false), 0);
  };
  const allowed = (req?: SidebarNavItem['requires']) =>
    !req ||
    isLoading ||
    (req === 'owner' ? isOwner : req === 'platformAdmin' ? isPlatformAdmin : can(req));
  const visibleGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items
        .filter((it) => allowed(it.requires))
        .map((it) =>
          it.subItems ? { ...it, subItems: it.subItems.filter((s) => allowed(s.requires)) } : it
        ),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <Sidebar
      className={cn(
        'border-r-0! *:data-[slot=sidebar-inner]:bg-sidebar',
        '**:data-[slot=sidebar-menu-button]:data-[active=true]:[&>span]:text-heading'
      )}
      collapsible="offcanvas"
      variant="sidebar"
    >
      <SidebarHeader className="flex-row items-center gap-[4px] px-[12px] pt-[16px] pb-[17px]">
        <div className="min-w-0 flex-1">
          <OutletSwitcher />
        </div>
        <Button
          aria-label={t`Cari`}
          variant="ghost"
          className="size-[28px] shrink-0 rounded-full p-0 text-sidebar-foreground [&_svg]:size-[14px]"
          onClick={openCommandPalette}
        >
          <Search />
        </Button>
        <Button
          asChild
          variant="ghost"
          className="size-[28px] shrink-0 rounded-full bg-secondary p-0 text-heading [&_svg]:size-[14px]"
        >
          <Link to="/sale" aria-label={t`Penjualan baru`} onClick={closeMobile}>
            <SquarePen />
          </Link>
        </Button>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        {/* The first group has no heading, so it sits directly under the switcher. */}
        {visibleGroups.map((group, index) => (
          <NavGroup
            key={`sidebar-group-${index}`}
            {...(index === 0 ? { items: group.items } : group)}
          />
        ))}
      </SidebarContent>
      <SidebarFooter className="gap-0 p-0">
        <LatestChange />
        <SidebarMenu className="p-2 md:hidden">
          {footerNavLinks.map((item) => (
            <SidebarMenuItem key={item.path ?? item.title.id}>
              <SidebarMenuButton asChild className="text-muted-foreground" size="sm">
                <Link onClick={closeMobile} to={item.path as string}>
                  {item.icon}
                  <span>{i18n._(item.title)}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
