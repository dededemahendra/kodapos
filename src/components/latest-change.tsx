'use client';

import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { XIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import { LATEST_CHANGE, localized } from '~/lib/changelog';
import type { Locale } from '~/lib/locale';
import { getDismissedChangelog, storeDismissedChangelog } from '~/lib/preferences';

export function LatestChange() {
  const { i18n } = useLingui();
  const latest = LATEST_CHANGE;
  // Start visible so SSR and the first client render agree; hide after mount if
  // this version was already dismissed (avoids a hydration mismatch).
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (getDismissedChangelog() === latest.version) setHidden(true);
  }, [latest.version]);

  if (hidden) return null;

  const locale: Locale = i18n.locale === 'en' ? 'en' : 'id';

  function dismiss() {
    storeDismissedChangelog(latest.version);
    setHidden(true);
  }

  return (
    <div className="group/latest-change relative m-[10px] rounded-[10px] border bg-card transition-colors hover:bg-accent">
      <Link to="/changelog" className="flex flex-col gap-[4px] px-[12px] py-[10px]">
        <span className="text-[11px] leading-[14px] text-muted-foreground">
          <Trans>Yang baru</Trans>
        </span>
        <span className="line-clamp-2 text-[12px] font-[500] leading-[16px] text-heading">
          {localized(latest.title, locale)}
        </span>
      </Link>
      <Button
        className="absolute top-[5px] right-[5px] z-10 size-6 rounded-full opacity-0 transition-opacity group-hover/latest-change:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
        onClick={dismiss}
        size="icon-sm"
        variant="ghost"
        aria-label="dismiss"
      >
        <XIcon className="size-3.5 text-muted-foreground" />
      </Button>
    </div>
  );
}
