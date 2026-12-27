import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { track } from '~/lib/analytics/track';
import { pill } from './layout';
import { motionIsReduced, reveal, timing } from './motion';

/**
 * The closing card above the footer, over slowly turning slats of light. Feature pages
 * pass their own, already localized `heading` and `body`; the home page uses the default
 * line alone. Until the slats are ready, or where they cannot run, a still glow stands in.
 */
export function CtaBand({ heading, body }: { heading?: string; body?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas || !('IntersectionObserver' in window)) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const lost = () => card.removeAttribute('data-live');
    canvas.addEventListener('webglcontextlost', lost);

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        import('./blinds-scene')
          .then(({ createBlinds }) => {
            if (gone) return;
            stop = createBlinds(canvas, card, motionIsReduced());
            card.setAttribute('data-live', '');
          })
          .catch(() => {}); // No WebGL, or no network: the still glow stays.
      },
      { rootMargin: '600px' }
    );
    near.observe(card);
    return () => {
      gone = true;
      near.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      lost();
      stop?.();
    };
  }, []);

  return (
    <section
      data-marketing
      className="mx-auto w-full max-w-[1440px] px-[8px] pt-[96px] pb-[64px] md:px-[48px] md:pt-[128px] md:pb-[96px]"
    >
      <div
        ref={cardRef}
        className="mk-glow group/cta relative flex min-h-[440px] items-end overflow-clip rounded-[10px] md:min-h-[520px]"
      >
        <div aria-hidden="true" className="absolute inset-0">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-data-live/cta:opacity-100"
          />
          <div className="mk-glow-shade absolute inset-0" />
        </div>
        <div
          ref={reveal}
          className="mk-list relative w-full px-[24px] py-[32px] md:px-[48px] md:py-[48px]"
          style={timing(0, 90)}
        >
          <h2 className="max-w-[640px] text-[38px]/[42px] font-medium tracking-[-0.022em] text-balance md:text-[64px]/[66px]">
            {heading ?? <Trans>Buka kasir hari ini.</Trans>}
          </h2>
          {body ? (
            <p className="mt-[16px] max-w-[440px] text-[15px]/[24px] text-foreground md:text-[17px]/[26px]">
              {body}
            </p>
          ) : null}
          <div className="mt-[32px] flex gap-[12px]">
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
      </div>
    </section>
  );
}
