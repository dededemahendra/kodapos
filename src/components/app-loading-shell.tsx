import { Trans } from '@lingui/react/macro';
import type { CSSProperties } from 'react';
import { BrandMark } from '~/components/brand-mark';
import { cn } from '~/lib/utils';

export const APP_SIDEBAR_STYLE = { '--sidebar-width': '244px' } as CSSProperties;

/** The panel's frame, shared with the app so that nothing moves when it takes over. */
export const APP_PANEL_CLASS =
  'min-w-0 md:peer-data-[state=collapsed]:ml-[8px] md:mt-[8px] md:mr-[8px] md:mb-[8px] md:h-[calc(100svh-16px)] md:overflow-hidden md:rounded-[12px] md:border';

/**
 * The wait before the app: its own frame, still empty. The sidebar area slides
 * open around a dimmed logo, and words join it only if the wait goes on. All of
 * it is CSS (`app-loading-*` in globals.css), so it also runs before hydration.
 * Render it from one place per wait: a second copy would start over.
 */
export function AppLoadingShell({
  sidebar,
  sidebarOpen,
}: {
  sidebar: boolean;
  sidebarOpen: boolean;
}) {
  const mark = (
    <div className="relative text-muted-foreground/65">
      <BrandMark className="app-loading-mark h-[32px] w-auto" />
      <p className="app-loading-text absolute top-full left-1/2 mt-[24px] -translate-x-1/2 whitespace-nowrap text-[13px] leading-[20px]">
        <Trans>Menyiapkan ruang kerja Anda…</Trans>
      </p>
    </div>
  );

  if (!sidebar) {
    return (
      <div role="status" className="flex min-h-svh items-center justify-center bg-background">
        {mark}
      </div>
    );
  }

  return (
    <div role="status" className="flex min-h-svh w-full bg-sidebar" style={APP_SIDEBAR_STYLE}>
      <div
        data-state={sidebarOpen ? 'expanded' : 'collapsed'}
        className={cn(
          'peer hidden shrink-0 md:block',
          sidebarOpen ? 'app-loading-sidebar w-[var(--sidebar-width)]' : 'w-0'
        )}
      />
      <div
        data-app-panel
        className={cn(
          'relative flex w-full flex-1 items-center justify-center bg-background',
          APP_PANEL_CLASS
        )}
      >
        {mark}
      </div>
    </div>
  );
}
