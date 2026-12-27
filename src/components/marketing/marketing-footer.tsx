import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Heart } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandMark } from '~/components/brand-mark';
import { LanguageToggle } from '~/components/language-toggle';
import { useLocale } from '~/components/locale-provider';
import { FEATURES } from '~/content/marketing/features';
import { track } from '~/lib/analytics/track';
import { localized } from '~/lib/localized';

const LINK =
  'flex h-[28px] w-fit items-center text-[13px] text-muted-foreground transition-colors duration-150 hover:text-heading';

function Column({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-[12px] text-[13px]/[22px] font-medium">{title}</h3>
      <ul className="space-y-[4px]">{children}</ul>
    </div>
  );
}

export function MarketingFooter() {
  const { locale } = useLocale();
  return (
    <footer data-marketing className="border-t">
      <div className="mx-auto max-w-[1440px] px-[24px] pt-[64px] pb-[48px] md:px-[60px]">
        <div className="grid grid-cols-2 gap-x-[32px] gap-y-[40px] md:grid-cols-4 lg:grid-cols-5 lg:gap-x-[64px]">
          <a
            href="/#top"
            aria-label="kodapos"
            className="col-span-2 h-fit w-fit md:col-span-4 lg:col-span-1"
          >
            <BrandMark className="h-[22px] w-auto text-heading" />
          </a>
          <Column title={<Trans>Fitur</Trans>}>
            {FEATURES.map((page) => (
              <li key={page.slug}>
                <Link to="/fitur/$slug" params={{ slug: page.slug }} className={LINK}>
                  {localized(page.navLabel, locale)}
                </Link>
              </li>
            ))}
          </Column>
          <Column title={<Trans>Produk</Trans>}>
            <li>
              <Link to="/fitur" className={LINK}>
                <Trans>Semua fitur</Trans>
              </Link>
            </li>
            <li>
              <Link to="/harga" className={LINK}>
                <Trans>Harga</Trans>
              </Link>
            </li>
            <li>
              <a href="/#faq" className={LINK}>
                FAQ
              </a>
            </li>
            <li>
              <Link to="/changelog" className={LINK}>
                <Trans>Pembaruan</Trans>
              </Link>
            </li>
            <li>
              <Link to="/kontak" className={LINK}>
                <Trans>Kontak</Trans>
              </Link>
            </li>
          </Column>
          <Column title={<Trans>Akun</Trans>}>
            <li>
              <Link
                to="/signin"
                className={LINK}
                onClick={() =>
                  track('marketing_cta_clicked', { location: 'footer', label: 'sign_in' })
                }
              >
                <Trans>Masuk</Trans>
              </Link>
            </li>
            <li>
              <Link
                to="/signup"
                className={LINK}
                onClick={() =>
                  track('marketing_cta_clicked', { location: 'footer', label: 'start_free' })
                }
              >
                <Trans>Daftar</Trans>
              </Link>
            </li>
          </Column>
          <Column title={<Trans>Legal</Trans>}>
            <li>
              <Link to="/privacy" className={LINK}>
                <Trans>Privasi</Trans>
              </Link>
            </li>
            <li>
              <Link to="/terms" className={LINK}>
                <Trans>Ketentuan</Trans>
              </Link>
            </li>
          </Column>
        </div>

        <div className="mt-[72px] flex flex-col gap-[16px] text-[13px] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© 2026 kodapos. All rights reserved.</span>
          <div className="flex items-center gap-[16px]">
            <span className="inline-flex items-center gap-[6px]">
              Made with
              <Heart className="size-[14px] fill-destructive text-destructive" aria-hidden="true" />
              by Dede Mahendra
            </span>
            <LanguageToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
