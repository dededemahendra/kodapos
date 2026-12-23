'use client';

import { useLingui } from '@lingui/react';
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
    <div className="group/latest-change relative m-[10px] mr-[35px] rounded-[12px] border bg-card">
      <Link to="/changelog" className="flex flex-col gap-[6px] p-[13px]">
        <span className="pr-5 text-[13px] leading-[16px] font-[500] tracking-normal text-heading">
          {localized(latest.title, locale)}
        </span>
        <span className="line-clamp-2 text-[12px] leading-[15px] tracking-normal text-sidebar-foreground">
          {localized(latest.summary, locale)}
        </span>
      </Link>
      <Button
        className="absolute top-2 right-2 z-10 size-6 rounded-full opacity-0 transition-opacity group-hover/latest-change:opacity-100 focus-visible:opacity-100"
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
