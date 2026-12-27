import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { BrandMark } from '~/components/brand-mark';
import { track } from '~/lib/analytics/track';
import { FeatureMenu } from './feature-menu';
import { pill } from './layout';
import { MobileMenu } from './mobile-menu';

const NAV_LINK =
  'flex h-[32px] items-center px-[12px] text-[13px] text-muted-foreground transition-colors duration-150 hover:text-heading data-[status=active]:text-heading';

export function MarketingHeader() {
  const { t } = useLingui();
  return (
    <header
      data-marketing
      className="sticky top-0 z-50 border-b !bg-background/85 backdrop-blur-[20px]"
    >
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center px-[24px] md:h-[72px] md:px-[60px]">
        <a href="/#top" className="flex items-center gap-[8px]">
          <BrandMark className="h-[22px] w-auto text-heading" />
          <span className="text-[18px] font-semibold tracking-[-0.02em] text-heading">kodapos</span>
        </a>
        <nav aria-label={t`Menu utama`} className="ml-auto hidden items-center md:flex">
          <FeatureMenu className={NAV_LINK} />
          <Link to="/pricing" className={NAV_LINK}>
            <Trans>Harga</Trans>
          </Link>
          <Link to="/changelog" className={NAV_LINK}>
            <Trans>Pembaruan</Trans>
          </Link>
          <Link to="/contact" className={NAV_LINK}>
            <Trans>Kontak</Trans>
          </Link>
          <span aria-hidden="true" className="mx-[17px] h-[16px] w-px bg-border" />
        </nav>
        <div className="ml-auto flex items-center gap-[8px] md:ml-0">
          <Link
            to="/signin"
            className={NAV_LINK}
            onClick={() => track('marketing_cta_clicked', { location: 'header', label: 'sign_in' })}
          >
            <Trans>Masuk</Trans>
          </Link>
          <Link
            to="/signup"
            className={pill('light', 'sm')}
            onClick={() =>
              track('marketing_cta_clicked', { location: 'header', label: 'start_free' })
            }
          >
            <Trans>Daftar</Trans>
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
