import type { ReactNode } from 'react';
import { type ShotId, shotSrc } from '~/lib/shots';

/**
 * The framed-screenshot chrome hero.tsx and ai-spotlight.tsx each hand-copy.
 * `fadeFrom` differs between them (55% vs 60%) so it stays a prop rather than
 * being unified away.
 */
export function ScreenshotFrame({
  children,
  fadeFrom = 60,
}: {
  children: ReactNode;
  fadeFrom?: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card">
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-background"
        style={{
          backgroundImage: `linear-gradient(to bottom, transparent ${fadeFrom}%, var(--background))`,
        }}
      />
    </div>
  );
}

/**
 * A captured app screenshot.
 *
 * `alt` is required and must describe what the screen SHOWS. These images are
 * the evidence for a feature claim, not decoration.
 */
export function Shot({
  id,
  alt,
  priority = false,
}: {
  id: ShotId;
  alt: string;
  priority?: boolean;
}) {
  return (
    <img
      src={shotSrc(id)}
      alt={alt}
      width={1440}
      height={900}
      loading={priority ? 'eager' : 'lazy'}
      className="w-full"
    />
  );
}
