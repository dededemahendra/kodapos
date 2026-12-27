// The file and its `#pricing` anchor keep the "pricing" name even though the
// product is now presented as free: the anchor is linked from the header and
// footer and shared as kodapos.app/#pricing, and `location: 'pricing'` is a
// value in the analytics CtaLocation union collecting funnel data. Renaming
// would split the funnel for no user-visible gain. The name outlived the price.
import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { track } from '~/lib/analytics/track';
import { cn } from '~/lib/utils';
import { pill } from './layout';
import { reveal } from './motion';
import { ImportSheet } from './scene-import';

const LEAD = 'text-[26px]/[32px] tracking-[-0.022em] text-balance md:text-[32px]/[36px]';

/** `lead` when it comes straight after a page title, which brings its own space below. */
export function Pricing({ lead = false }: { lead?: boolean }) {
  return (
    <section
      id="pricing"
      className={cn(
        'mx-auto w-full max-w-[1440px] scroll-mt-[96px] px-[16px] md:px-[48px]',
        !lead && 'pt-[96px] md:pt-[128px]'
      )}
    >
      <div ref={reveal} className="mk-rise relative md:p-[12px]">
        <div
          aria-hidden="true"
          className="mk-fade-corner absolute inset-0 hidden rounded-[20px] border md:block"
        />
        <div className="relative grid gap-[8px] text-selected-foreground lg:grid-cols-[880fr_432fr]">
          <div className="relative flex min-h-[360px] flex-col overflow-hidden rounded-[8px] bg-[#e6eeff] p-[28px] md:min-h-[480px] md:px-[32px] md:py-[28px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[20px] bottom-[16px] text-[80px]/[1] font-medium tracking-[-0.06em] text-white select-none md:right-[36px] md:bottom-[20px] md:text-[230px]/[1]"
            >
              Rp0
            </span>
            <h2 className={`relative max-w-[520px] font-normal !text-selected-foreground ${LEAD}`}>
              <Trans>Gratis. Semua fitur, tanpa kartu kredit.</Trans>
            </h2>
            <p className="relative mt-[16px] max-w-[440px] text-[15px]/[24px] text-selected-foreground/75">
              <Trans>
                Kasir, meja, dapur, stok, laporan, asisten AI, dan banyak outlet sudah termasuk.
              </Trans>
            </p>
            <div className="relative mt-auto pt-[32px]">
              <Link
                to="/signup"
                className={pill('ink')}
                onClick={() =>
                  track('marketing_cta_clicked', { location: 'pricing', label: 'start_free' })
                }
              >
                <Trans>Mulai gratis</Trans>
              </Link>
            </div>
          </div>
          <div className="flex min-h-[280px] flex-col rounded-[8px] bg-white p-[28px] md:px-[32px] md:py-[28px] lg:min-h-[480px]">
            <p className={LEAD}>
              <Trans>Buat akun, isi menu, lalu terima pesanan pertama.</Trans>
            </p>
            <ImportSheet />
            <p className="mt-auto pt-[28px] text-[14px]/[21px]">
              <span className="block font-medium">
                <Trans>Sudah punya daftar menu?</Trans>
              </span>
              <span className="text-selected-foreground/70">
                <Trans>Impor sekaligus dari file CSV</Trans>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
