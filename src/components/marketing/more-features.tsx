import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '~/components/locale-provider';
import { FEATURES } from '~/content/marketing/features';
import { localized } from '~/lib/localized';
import { Section, SectionTitle } from './layout';
import { reveal, timing } from './motion';

/** Links to the other feature pages. `except` is the page being read. */
export function MoreFeatures({ except }: { except?: string }) {
  const { locale } = useLocale();
  return (
    <Section className="md:pb-0">
      <SectionTitle>
        <Trans>Lihat fitur lainnya</Trans>
      </SectionTitle>
      <ul ref={reveal} style={timing(0, 50)} className="mk-list border-t md:mx-[12px]">
        {FEATURES.filter((page) => page.slug !== except).map((page) => (
          <li key={page.slug} className="border-b">
            <Link
              to="/features/$slug"
              params={{ slug: page.slug }}
              className="group flex min-h-[64px] items-center gap-[24px] px-[24px] py-[16px] text-[15px]/[24px] md:px-0"
            >
              <span className="w-[120px] shrink-0 font-medium text-foreground md:w-[240px]">
                {localized(page.navLabel, locale)}
              </span>
              <span className="hidden text-muted-foreground md:block">
                {localized(page.seoDescription, locale)}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="ml-auto size-[16px] shrink-0 text-muted-foreground transition-[color,translate] duration-150 group-hover:translate-x-[2px] group-hover:text-heading motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
