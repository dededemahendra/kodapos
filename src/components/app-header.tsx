import { Trans, useLingui } from '@lingui/react/macro';
import { useRouterState } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppBreadcrumbs } from '~/components/app-breadcrumbs';
import { navLinks } from '~/components/app-shared';
import { CustomSidebarTrigger } from '~/components/custom-sidebar-trigger';
import { DecorIcon } from '~/components/decor-icon';
import { NavUser } from '~/components/nav-user';
import { NotificationsMenu } from '~/components/notifications-menu';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Kbd } from '~/components/ui/kbd';
import { Separator } from '~/components/ui/separator';
import { cn } from '~/lib/utils';

export function AppHeader() {
  const { t } = useLingui();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const activeItem = navLinks.find(
    (item) => item.path && (path === item.path || path.startsWith(`${item.path}/`))
  );

  // The palette opens on either Cmd+K or Ctrl+K; show the modifier that matches
  // the user's platform instead of a hardcoded ⌘. Resolved on mount to keep SSR
  // output stable.
  const [isMac, setIsMac] = useState(false);
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  function openCommandPalette() {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
    );
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4 md:px-6',
        'bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/50'
      )}
    >
      <DecorIcon className="hidden md:block" position="bottom-left" />
      <div className="flex items-center gap-3">
        <CustomSidebarTrigger />
        <Separator
          className="mr-2 h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <AppBreadcrumbs page={activeItem ?? null} />
        <Badge variant="secondary" className="hidden font-medium sm:inline-flex">
          <Trans>Akses awal</Trans>
        </Badge>
      </div>
      <div className="flex items-center gap-3">
        <Button
          aria-label={t`Cari`}
          size="sm"
          variant="ghost"
          className="hidden md:flex items-center gap-2 border border-input text-muted-foreground hover:text-foreground"
          onClick={openCommandPalette}
        >
          <Search className="size-4" />
          <span className="text-sm">
            <Trans>Cari</Trans>
          </span>
          <Kbd>{isMac ? '⌘K' : 'Ctrl K'}</Kbd>
        </Button>
        <Button
          aria-label={t`Cari`}
          size="icon-sm"
          variant="ghost"
          className="flex md:hidden border border-input"
          onClick={openCommandPalette}
        >
          <Search />
        </Button>
        <NotificationsMenu />
        <Separator className="h-4 data-[orientation=vertical]:self-center" orientation="vertical" />
        <NavUser />
      </div>
    </header>
  );
}
