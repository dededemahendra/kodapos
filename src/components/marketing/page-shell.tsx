import type { ReactNode } from 'react';
import { MarketingFooter } from './marketing-footer';
import { MarketingHeader } from './marketing-header';
import { timing } from './motion';

/** Header, page title, content, footer: the frame of every inner public page. */
export function PageShell({
  title,
  lede,
  children,
}: {
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div id="top" data-marketing className="min-h-screen">
      <MarketingHeader />
      <main>
        <div
          data-seen
          style={timing(0, 90)}
          className="mk-list mx-auto max-w-[1440px] px-[23px] pt-[96px] pb-[48px] md:px-[60px] md:pt-[128px] md:pb-[88px]"
        >
          <h1 className="max-w-[320px] text-[24px]/[32px] font-semibold tracking-[-0.012em] text-balance md:max-w-[700px] md:text-[44px]/[44px] md:tracking-[-0.01em]">
            {title}
          </h1>
          {lede ? (
            <p className="mt-[16px] max-w-[520px] text-[15px]/[24px] text-muted-foreground md:mt-[24px] md:text-[18px]/[28px]">
              {lede}
            </p>
          ) : null}
        </div>
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
