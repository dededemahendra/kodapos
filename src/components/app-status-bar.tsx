import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { footerNavLinks } from '~/components/app-shared';
import { NavUser } from '~/components/nav-user';
import { NotificationsMenu } from '~/components/notifications-menu';
import { Button } from '~/components/ui/button';

/** The 40px strip under the panel, desktop only. */
export function AppStatusBar() {
  const { i18n } = useLingui();

  return (
    <div className="fixed right-[8px] bottom-0 hidden h-[40px] items-center gap-1 md:flex">
      <span className="mr-2 text-[12px] text-muted-foreground">
        <Trans>Akses awal</Trans>
      </span>
      {footerNavLinks.map((item) => (
        <Button asChild key={item.path} size="icon-sm" variant="ghost">
          <Link
            to={item.path as string}
            aria-label={i18n._(item.title)}
            title={i18n._(item.title)}
            className="text-muted-foreground [&>svg]:size-[14px]"
          >
            {item.icon}
          </Link>
        </Button>
      ))}
      <NotificationsMenu />
      <NavUser />
    </div>
  );
}
