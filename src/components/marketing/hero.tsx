'use client';

import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import type { Variants } from 'motion/react';
import { Button } from '~/components/ui/button';
import { track } from '~/lib/analytics/track';
import { AnimatedGroup } from './animated-group';
import { RegisterPreview } from './register-preview';

const transitionVariants: { item: Variants } = {
  item: {
    hidden: { opacity: 0, filter: 'blur(12px)', y: 12 },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: { type: 'spring', bounce: 0.3, duration: 1.5 },
    },
  },
};

const delayedGroup: { container: Variants; item: Variants } = {
  container: {
    visible: { transition: { staggerChildren: 0.05, delayChildren: 0.75 } },
  },
  ...transitionVariants,
};

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative z-10 mx-auto max-w-6xl px-6 pt-20 text-center md:pt-28">
        <AnimatedGroup variants={transitionVariants}>
          <a
            href="#features"
            className="group mx-auto flex w-fit items-center gap-3 rounded-full border border-border bg-muted/60 p-1 pl-4 text-sm transition-colors hover:bg-muted"
          >
            <span className="text-foreground">
              <Trans>Asisten AI kini hadir di kodapos</Trans>
            </span>
            <span className="block h-4 w-px bg-border" />
            <span className="flex size-6 items-center justify-center rounded-full bg-background">
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>

          <h1 className="mx-auto mt-8 max-w-3xl text-balance text-5xl font-extrabold tracking-tight md:text-6xl xl:text-7xl">
            <Trans>Jalankan kafe Anda, bukan kasirnya.</Trans>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
            <Trans>
              Satu aplikasi untuk kasir, stok, dan laporan. Jual lebih cepat, jaga margin, dan ambil
              keputusan dengan bantuan AI.
            </Trans>
          </p>
        </AnimatedGroup>

        <AnimatedGroup
          variants={delayedGroup}
          className="mt-10 flex flex-col items-center justify-center gap-2 sm:flex-row"
        >
          <Button asChild size="lg">
            <Link
              to="/signin"
              onClick={() =>
                track('marketing_cta_clicked', { location: 'hero', label: 'start_free' })
              }
            >
              <Trans>Mulai gratis</Trans>
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <a href="#features">
              <Trans>Lihat fitur</Trans>
            </a>
          </Button>
        </AnimatedGroup>

        <AnimatedGroup variants={delayedGroup} className="mt-5">
          <p className="text-sm text-muted-foreground">
            <Trans>Gratis selama akses awal. Tanpa kartu kredit.</Trans>
          </p>
        </AnimatedGroup>
      </div>

      <AnimatedGroup variants={delayedGroup}>
        <div className="relative z-10 mx-auto mt-12 max-w-5xl px-6 sm:mt-16">
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-transparent from-55% to-background" />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-background p-2">
            <RegisterPreview />
          </div>
        </div>
      </AnimatedGroup>
    </section>
  );
}
