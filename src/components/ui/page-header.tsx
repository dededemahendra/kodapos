import { type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '~/hooks/use-mobile';

export function PageHeader({
  title,
  description,
  meta,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  // On desktop the actions belong in the app panel's title bar. Screens without
  // that bar (register side, phones) keep them beside the heading.
  const isMobile = useIsMobile();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById('app-header-actions')), []);
  const inBar = Boolean(actions) && slot !== null && !isMobile;

  return (
    <header className="flex flex-wrap items-start justify-between gap-4 mb-4 md:in-data-app-panel:mb-[8px]">
      <div className="min-w-0">
        <h1 className="text-base font-semibold in-data-app-panel:sr-only">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground mt-0.5">{description}</p> : null}
        {meta ? <p className="text-xs text-muted-foreground mt-1">{meta}</p> : null}
      </div>
      {inBar && slot ? createPortal(actions, slot) : null}
      {actions && !inBar ? (
        <div className="flex max-w-full flex-wrap items-center gap-2 *:flex-wrap">{actions}</div>
      ) : null}
    </header>
  );
}
