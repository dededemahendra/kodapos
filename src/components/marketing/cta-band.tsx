import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { track } from '~/lib/analytics/track';
import { pill } from './layout';
import { reveal, timing } from './motion';

/**
 * The closing line above the footer. Feature pages pass their own, already
 * localized `heading` and `body`; the home page uses the default line alone.
 */
export function CtaBand({ heading, body }: { heading?: string; body?: string }) {
  return (
    <section
      data-marketing
      className="px-[16px] pt-[100px] pb-[96px] text-center md:pt-[176px] md:pb-[176px]"
    >
      <div ref={reveal} className="mk-list" style={timing(0, 90)}>
        <h2 className="mx-auto max-w-[760px] text-[38px]/[42px] font-medium tracking-[-0.022em] text-balance md:text-[72px]/[72px] md:tracking-[-0.02em]">
          {heading ?? <Trans>Buka kasir hari ini.</Trans>}
        </h2>
        {body ? (
          <p className="mx-auto mt-[20px] max-w-[480px] text-[15px]/[24px] text-muted-foreground">
            {body}
          </p>
        ) : null}
        <div className="mt-[40px] flex justify-center gap-[12px]">
          <Link
            to="/signup"
            className={pill('light')}
            onClick={() =>
              track('marketing_cta_clicked', { location: 'cta_band', label: 'start_free' })
            }
          >
            <Trans>Mulai gratis</Trans>
          </Link>
          <Link
            to="/signin"
            className={pill('dark')}
            onClick={() =>
              track('marketing_cta_clicked', { location: 'cta_band', label: 'sign_in' })
            }
          >
            <Trans>Masuk</Trans>
          </Link>
        </div>
      </div>
    </section>
  );
}
