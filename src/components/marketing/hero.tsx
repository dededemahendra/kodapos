import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { track } from '~/lib/analytics/track';
import { HeroApp } from './hero-app';
import { pill } from './layout';
import { timing } from './motion';

export function Hero() {
  return (
    <section className="overflow-clip">
      <div className="mx-auto max-w-[1440px] pt-[96px] md:px-[48px] md:pt-[128px]">
        <div data-seen className="mk-list px-[23px] md:px-[12px]" style={timing(0, 90)}>
          <h1 className="max-w-[340px] text-[24px]/[32px] font-semibold tracking-[-0.016em] text-balance md:max-w-[860px] md:text-[44px]/[52px] md:tracking-[-0.02em]">
            <Trans>Kasir, dapur, dan stok kafe dalam satu aplikasi.</Trans>{' '}
            <span className="text-muted-foreground">
              <Trans>Catat pesanan, terima QRIS, dan lihat untungnya hari itu juga.</Trans>
            </span>
          </h1>
          <div className="mt-[24px] flex flex-wrap items-center gap-x-[12px] gap-y-[24px] md:mt-[40px]">
            <Link
              to="/signup"
              className={pill('light', 'hero')}
              onClick={() =>
                track('marketing_cta_clicked', { location: 'hero', label: 'start_free' })
              }
            >
              <Trans>Mulai gratis</Trans>
            </Link>
            <Link to="/features" className={pill('dark', 'hero')}>
              <Trans>Lihat fitur</Trans>
            </Link>
            <p className="w-full text-[14px]/[24px] text-muted-foreground md:ml-auto md:w-auto">
              <Trans>Semua fitur gratis. Tanpa kartu kredit.</Trans>
            </p>
          </div>
        </div>
      </div>

      <HeroApp screen="dashboard" />
      <div className="mx-auto max-w-[1440px] md:px-[48px]">
        <p className="mt-[16px] px-[23px] text-[14px]/[24px] text-muted-foreground md:px-[12px]">
          <Trans>
            Ini aplikasinya langsung, dengan data kafe contoh. Klik menu mana saja, atau buka Kasir
            untuk mencoba mencatat pesanan.
          </Trans>
        </p>
      </div>
    </section>
  );
}
