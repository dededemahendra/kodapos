import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '~/lib/utils';
import { reveal, timing } from './motion';

/**
 * Shared pieces of the public pages. Sizes are in px on purpose: they are
 * measured from the reference, and must not move with the density setting.
 */

const TONES = {
  light: 'bg-selected text-selected-foreground hover:bg-white',
  dark: 'mk-pill-dark text-heading',
  ink: 'bg-selected-foreground text-white hover:bg-secondary',
};
const SIZES = {
  sm: 'h-[32px] px-[12px] text-[13px]',
  md: 'h-[40px] px-[16px] text-[15px]',
  /** Small on phones, regular from tablets up. */
  hero: 'h-[32px] px-[12px] text-[13px] md:h-[40px] md:px-[16px] md:text-[15px]',
};

/** Classes for a pill-shaped link. */
export function pill(tone: keyof typeof TONES, size: keyof typeof SIZES = 'md') {
  return cn(
    'inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-normal whitespace-nowrap transition-[color,background-color,scale] duration-150 active:scale-[0.97] focus-visible:outline-1 focus-visible:outline-offset-2',
    TONES[tone],
    SIZES[size]
  );
}

/** Page column: 1344px of content at 1440px wide. Panels touch the edges on phones. */
export function Section({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        'mx-auto w-full max-w-[1440px] scroll-mt-[64px] pt-[96px] md:px-[48px] md:pt-[128px]',
        className
      )}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <h2
      ref={reveal}
      className="mk-rise mb-[32px] max-w-[760px] px-[23px] text-[20px]/[28px] font-semibold tracking-[-0.012em] text-balance md:mb-[48px] md:px-[12px] md:text-[32px]/[40px]"
    >
      {children}
      {sub ? <span className="text-muted-foreground"> {sub}</span> : null}
    </h2>
  );
}

const COLUMNS = {
  thirds: 'lg:grid-cols-3',
  wide: 'lg:grid-cols-[3fr_2fr]',
  wideRight: 'lg:grid-cols-[2fr_3fr]',
  halves: 'lg:grid-cols-2',
};

/** Separate cards in a row. */
export function PanelGrid({
  columns,
  children,
}: {
  columns: keyof typeof COLUMNS;
  children: ReactNode;
}) {
  return (
    <div className={cn('mk-panels grid gap-[8px] px-[8px] md:px-0', COLUMNS[columns])}>
      {children}
    </div>
  );
}

export const CARD = 'rounded-[10px] bg-card';

const HEIGHTS = {
  short: 'h-[460px]',
  medium: 'h-[540px]',
  tall: 'h-[540px] lg:h-[600px]',
};

/** The arrow in the corner of a card that links somewhere. */
export function RoundArrow({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute flex size-[36px] items-center justify-center rounded-full border text-muted-foreground transition-colors duration-150 group-hover:text-heading',
        className
      )}
    >
      <ArrowRight
        className="size-[16px] transition-transform duration-150 group-hover:translate-x-[2px] motion-reduce:transition-none"
        strokeWidth={1.75}
      />
    </span>
  );
}

/** A card with its name on top and the screen below. With `feature`, all of it links to that page. */
export function Panel({
  name,
  caption,
  height,
  scene,
  feature,
}: {
  name: ReactNode;
  caption: ReactNode;
  height: keyof typeof HEIGHTS;
  scene: ReactNode;
  feature?: string;
}) {
  return (
    <div className={cn('group relative min-w-0 overflow-clip', CARD, HEIGHTS[height])}>
      <p className="absolute top-[24px] right-[72px] left-[24px] max-w-[420px] text-[17px]/[24px] tracking-[-0.01em] text-muted-foreground">
        {feature ? (
          <Link
            to="/fitur/$slug"
            params={{ slug: feature }}
            className="font-medium text-foreground after:absolute after:-inset-[600px] after:z-10"
          >
            {name}
          </Link>
        ) : (
          <span className="font-medium text-foreground">{name}</span>
        )}{' '}
        {caption}
      </p>
      {feature ? <RoundArrow className="top-[20px] right-[20px]" /> : null}
      <div
        aria-hidden="true"
        data-scene
        inert
        ref={reveal}
        className="mk-lit pointer-events-none absolute inset-x-0 top-[88px] bottom-0 overflow-clip select-none"
      >
        {scene}
      </div>
    </div>
  );
}

/** A lit surface for one picture that can be used. `alt` names it for screen readers. */
export function Stage({
  alt,
  className,
  children,
  inset,
}: {
  alt?: string;
  className: string;
  children: ReactNode;
  /** For screens that fill their frame: a margin on the left and top, and the bottom fades into the page. */
  inset?: boolean;
}) {
  return (
    <div
      {...(alt ? { role: 'group', 'aria-label': alt } : {})}
      className={cn('relative min-w-0 overflow-clip rounded-[8px] select-none', className)}
    >
      <div data-stage ref={reveal} className="mk-counter absolute inset-0">
        <div
          className={cn(
            'mk-layer absolute',
            inset
              ? 'mk-runs-off top-[24px] right-0 bottom-[-24px] left-[24px] md:top-[56px] md:left-[56px]'
              : 'inset-0'
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** One wide card: words on one side, a framed screen on the other. */
export function FeatureRow({
  id,
  title,
  body,
  children,
  feature,
  side,
  stage,
}: {
  id?: string;
  title: ReactNode;
  body: ReactNode;
  /** Shown under the text. */
  children?: ReactNode;
  feature?: string;
  /** Where the screen goes on wide windows. */
  side: 'left' | 'right';
  stage: ReactNode;
}) {
  return (
    <section
      id={id}
      className="mx-auto w-full max-w-[1440px] scroll-mt-[64px] px-[8px] pt-[8px] md:px-[48px] md:pt-[48px]"
    >
      <div
        className={cn(
          CARD,
          'grid gap-[8px] p-[8px] md:p-[12px]',
          side === 'left' ? 'lg:grid-cols-[2fr_1fr]' : 'lg:grid-cols-[1fr_2fr]'
        )}
      >
        <div
          ref={reveal}
          style={timing(0, 80)}
          className={cn(
            'mk-list flex flex-col justify-center px-[16px] py-[28px] md:px-[24px]',
            side === 'left' && 'lg:order-2'
          )}
        >
          <h2 className="text-[20px]/[28px] font-semibold tracking-[-0.012em] text-balance md:text-[24px]/[32px]">
            {title}
          </h2>
          <p className="mt-[4px] text-[17px]/[26px] tracking-[-0.01em] text-pretty text-muted-foreground md:text-[20px]/[30px]">
            {body}
          </p>
          {children}
          {feature ? (
            <Link
              to="/fitur/$slug"
              params={{ slug: feature }}
              className="group mt-[20px] inline-flex items-center gap-[6px] self-start text-[15px]/[24px] font-medium text-foreground transition-colors duration-150 hover:text-heading"
            >
              <Trans>Pelajari lebih lanjut</Trans>
              <ArrowRight
                aria-hidden="true"
                className="size-[14px] transition-transform duration-150 group-hover:translate-x-[2px] motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </Link>
          ) : null}
        </div>
        {stage}
      </div>
    </section>
  );
}
