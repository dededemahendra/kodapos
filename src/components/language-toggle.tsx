'use client';

import { useLingui } from '@lingui/react/macro';
import { useLocale } from '~/components/locale-provider';
import { LOCALES } from '~/lib/locale';
import { cn } from '~/lib/utils';

/**
 * EN / ID switch for the public pages. The thumb slides to the chosen language
 * while the page's words fade over; see `language-toggle` in globals.css.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { t } = useLingui();
  const { locale, setLocale } = useLocale();
  const at = LOCALES.findIndex((l) => l.value === locale);
  return (
    <div
      role="group"
      aria-label={t`Bahasa`}
      className={cn(
        'language-toggle relative inline-flex h-[28px] items-center rounded-full border border-input bg-card p-[2px]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-[2px] bottom-[2px] left-[2px] w-[34px] rounded-full bg-secondary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(${at * 100}%)` }}
      />
      {LOCALES.map((l) => (
        <button
          key={l.value}
          type="button"
          lang={l.value}
          aria-label={l.label}
          aria-pressed={locale === l.value}
          onClick={() => setLocale(l.value)}
          className={cn(
            'relative h-full w-[34px] cursor-pointer rounded-full text-[12px] font-medium transition-colors duration-150',
            locale === l.value ? 'text-heading' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {l.value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
