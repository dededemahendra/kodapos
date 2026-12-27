import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowUp, Heart } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandMark } from '~/components/brand-mark';
import { LanguageToggle } from '~/components/language-toggle';
import { useLocale } from '~/components/locale-provider';
import { FEATURES } from '~/content/marketing/features';
import { track } from '~/lib/analytics/track';
import { localized } from '~/lib/localized';
import { SubscribeForm } from './subscribe-form';
import { Wordmark } from './wordmark';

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
    <footer data-marketing className="overflow-hidden border-t">
      <div className="mx-auto max-w-[1440px] px-[24px] pt-[64px] md:px-[60px] md:pt-[80px]">
        <div className="grid gap-[48px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-[64px]">
          <div>
            <a
              href="/#top"
              className="inline-flex items-center gap-[10px] text-[17px]/[24px] font-semibold tracking-[-0.02em] text-heading"
            >
              <BrandMark className="h-[24px] w-auto" />
              kodapos
            </a>
            <p className="mt-[16px] max-w-[34ch] text-[14px]/[22px] text-pretty text-muted-foreground">
              <Trans>Kasir, dapur, dan stok kafe dalam satu aplikasi.</Trans>
            </p>
            <SubscribeForm />
          </div>
          <div className="grid grid-cols-2 gap-x-[24px] gap-y-[40px] sm:grid-cols-4">
            <Column title={<Trans>Fitur</Trans>}>
              {FEATURES.map((page) => (
                <li key={page.slug}>
                  <Link to="/features/$slug" params={{ slug: page.slug }} className={LINK}>
                    {localized(page.navLabel, locale)}
                  </Link>
                </li>
              ))}
            </Column>
            <Column title={<Trans>Produk</Trans>}>
              <li>
                <Link to="/features" className={LINK}>
                  <Trans>Semua fitur</Trans>
                </Link>
              </li>
              <li>
                <Link to="/pricing" className={LINK}>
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
                <Link to="/contact" className={LINK}>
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
        </div>

        <div className="mt-[64px] flex flex-col gap-[16px] border-t py-[20px] text-[13px] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© 2026 kodapos. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[12px]">
            <span className="inline-flex items-center gap-[6px]">
              Made with
              <Heart className="size-[14px] fill-destructive text-destructive" aria-hidden="true" />
              by Dede Mahendra
            </span>
            <LanguageToggle />
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0 })}
              className="group inline-flex h-[28px] cursor-pointer items-center gap-[6px] transition-colors duration-150 hover:text-heading"
            >
              <Trans>Kembali ke atas</Trans>
              <ArrowUp
                aria-hidden="true"
                className="size-[14px] transition-transform duration-150 group-hover:-translate-y-[2px] motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] px-[24px] md:px-[60px]">
        <Wordmark />
      </div>
    </footer>
  );
}
