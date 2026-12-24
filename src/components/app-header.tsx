import { useLingui } from '@lingui/react/macro';
import { useRouterState } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { AppBreadcrumbs } from '~/components/app-breadcrumbs';
import { navLinks } from '~/components/app-shared';
import { NavUser } from '~/components/nav-user';
import { NotificationsMenu } from '~/components/notifications-menu';
import { REPORT_TABS } from '~/components/reports/report-tabs';
import { Button } from '~/components/ui/button';
import { DetailPanelToggle } from '~/components/ui/detail-panel';
import { SidebarTrigger, useSidebar } from '~/components/ui/sidebar';
import { openCommandPalette } from '~/lib/command-palette-open';
import { cn } from '~/lib/utils';

/**
 * The panel's title row. On desktop it holds only the page name: search lives
 * in the sidebar and the account controls in the status bar under the panel.
 */
export function AppHeader() {
  const { t } = useLingui();
  const { state } = useSidebar();
  const path = useRouterState({ select: (s) => s.location.pathname });
  // Longest match, so /reports/sales is not titled after /reports.
  // Reports the sidebar doesn't list would otherwise take the overview's name.
  const pages = [...navLinks, ...REPORT_TABS.map((r) => ({ title: r.label, path: r.to }))];
  const activeItem = pages
    .filter((item): item is typeof item & { path: string } =>
      Boolean(item.path && (path === item.path || path.startsWith(`${item.path}/`)))
    )
    .sort((a, b) => b.path.length - a.path.length)[0];

  return (
    <header className="sticky top-0 z-50 flex h-[44px] shrink-0 items-center justify-between gap-2 border-b bg-background px-3 md:static md:bg-transparent md:pr-[12px] md:pl-[18px]">
      <div className="flex items-center gap-2">
        <SidebarTrigger className={cn(state === 'expanded' && 'md:hidden')} />
        <AppBreadcrumbs page={activeItem ?? null} />
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <div id="app-header-actions" className="flex items-center gap-2" />
        <DetailPanelToggle />
      </div>
      <div className="flex items-center gap-2 md:hidden">
        <Button aria-label={t`Cari`} size="icon-sm" variant="ghost" onClick={openCommandPalette}>
          <Search />
        </Button>
        <NotificationsMenu />
        <NavUser />
      </div>
    </header>
  );
}
