import { useLingui } from '@lingui/react';
import { Trans, useLingui as useMacro } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { HelpCircle } from 'lucide-react';
import { footerNavLinks } from '~/components/app-shared';
import { NavUser } from '~/components/nav-user';
import { NotificationsMenu } from '~/components/notifications-menu';
import { Button } from '~/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';

/** The 40px strip under the panel, desktop only: help, notifications, account. */
export function AppStatusBar() {
  const { i18n } = useLingui();
  const { t } = useMacro();

  return (
    <div className="fixed right-[8px] bottom-0 hidden h-[40px] items-center gap-[8px] md:flex">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t`Bantuan`}
            className="text-muted-foreground"
          >
            <HelpCircle />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="w-52">
          {footerNavLinks.map((item) => (
            <DropdownMenuItem asChild key={item.path}>
              <Link to={item.path as string}>
                {item.icon}
                {i18n._(item.title)}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="font-normal text-muted-foreground text-xs">
            <Trans>Akses awal</Trans>
          </DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>
      <NotificationsMenu />
      <NavUser />
    </div>
  );
}
