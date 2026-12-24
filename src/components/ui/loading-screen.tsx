import { Trans } from '@lingui/react/macro';
import { BrandMark } from '~/components/brand-mark';

/** The full-screen wait: the logo breathing over one word. */
export function LoadingScreen() {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background"
    >
      <BrandMark className="h-10 w-auto animate-pulse text-selected motion-reduce:animate-none" />
      <p className="text-[13px] text-muted-foreground">
        <Trans>Memuat…</Trans>
      </p>
    </div>
  );
}
