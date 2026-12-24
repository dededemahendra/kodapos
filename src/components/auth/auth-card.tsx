import type { ReactNode } from 'react';
import { BrandMark } from '~/components/brand-mark';

export interface AuthCardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** Shared look for the sign-in column: tall fields and pill buttons. */
export const authFieldClass = 'h-11 rounded-[10px] px-3.5 text-[13px]';
export const authButtonClass = 'h-11 w-full rounded-full text-[13px]';
export const authLinkClass = 'h-auto p-0 text-[13px] font-normal no-underline hover:underline';
export const authNoteClass = 'text-center text-[13px] leading-[19px] text-muted-foreground';
export const authInlineLinkClass = 'text-foreground hover:underline';

/**
 * The sign-in shell: brand mark, title and one narrow column straight on the
 * page, with no card around it. Used by the owner and operator sign-in pages.
 */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-b from-card to-background px-4 py-10">
      <div className="w-full max-w-[288px]">
        <BrandMark className="mx-auto h-12 w-auto text-selected" />
        {(title || subtitle) && (
          <div className="mt-8 space-y-2 text-center">
            {title && <h1 className="text-lg font-medium text-heading">{title}</h1>}
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
