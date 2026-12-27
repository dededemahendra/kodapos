import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '~/components/locale-provider';
import { CHANGELOG, localized } from '~/lib/changelog';
import { cn } from '~/lib/utils';
import { CARD, Section, SectionTitle } from './layout';
import { reveal, timing } from './motion';

/** The newest entries of the changelog. */
export function Updates() {
  const { locale } = useLocale();
  // Dates have no time, so a fixed zone keeps the server and the browser agreed.
  const date = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'id-ID', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });
  return (
    <Section>
      <SectionTitle>
        <Trans>Yang baru</Trans>
      </SectionTitle>
      <ul
        ref={reveal}
        style={timing(0, 70)}
        className="mk-list grid gap-[8px] px-[8px] sm:grid-cols-2 md:px-0 lg:grid-cols-4"
      >
        {CHANGELOG.slice(0, 4).map((entry) => (
          <li key={entry.version}>
            <Link
              to="/changelog"
              className={cn(
                CARD,
                'block h-full p-[16px] text-[15px]/[22px] transition-colors duration-150 hover:bg-secondary/60 md:min-h-[104px]'
              )}
            >
              <time dateTime={entry.date} className="block text-muted-foreground">
                {date.format(new Date(entry.date))}
              </time>
              <span className="mt-[4px] block font-medium text-foreground">
                {localized(entry.title, locale)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        to="/changelog"
        className="group mt-[20px] ml-[24px] inline-flex items-center gap-[6px] text-[15px]/[24px] font-medium text-foreground transition-colors duration-150 hover:text-heading md:ml-[12px]"
      >
        <Trans>Lihat semua pembaruan</Trans>
        <ArrowRight
          aria-hidden="true"
          className="size-[14px] transition-transform duration-150 group-hover:translate-x-[2px] motion-reduce:transition-none"
          strokeWidth={1.75}
        />
      </Link>
    </Section>
  );
}
