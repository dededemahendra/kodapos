import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { MotionConfig, motion, type Variants } from 'motion/react';
import { Button } from '~/components/ui/button';
import { DotPattern } from '~/components/ui/dot-pattern';
import { track } from '~/lib/analytics/track';

/** Trigger once when 80px inside viewport */
const VP = { once: true, margin: '-80px' } as const;

const band: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};
const content: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

/**
 * `heading`/`body` are optional, already-localized overrides for feature-page
 * usage (see FeaturePage's `cta` case). Left unset — as the home page does —
 * they fall back to the band's own copy via <Trans>, unchanged from before
 * these props existed.
 */
export function CtaBand({ heading, body }: { heading?: string; body?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="px-6 py-20">
        <motion.div
          className="relative mx-auto max-w-5xl overflow-hidden rounded-lg border bg-card px-6 py-14 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={VP}
          variants={band}
        >
          <DotPattern
            cr={1.1}
            className="fill-foreground/10 [mask-image:radial-gradient(420px_circle_at_center,white,transparent)]"
          />
          <motion.div className="relative z-10" variants={content}>
            <motion.h2
              className="text-3xl text-heading font-extrabold tracking-tight sm:text-4xl"
              variants={item}
            >
              {heading ?? <Trans>Siap mempercepat kafe Anda?</Trans>}
            </motion.h2>
            <motion.p className="mx-auto mt-3.5 max-w-md text-muted-foreground" variants={item}>
              {body ?? <Trans>Coba kodapos gratis hari ini. Tanpa kartu kredit.</Trans>}
            </motion.p>
            <motion.div className="mt-6 flex flex-wrap justify-center gap-3" variants={item}>
              <Button asChild size="lg" variant="outline">
                <a href="#features">
                  <Trans>Lihat fitur</Trans>
                </a>
              </Button>
              <Button asChild size="lg">
                <Link
                  to="/signin"
                  onClick={() =>
                    track('marketing_cta_clicked', { location: 'cta_band', label: 'start_free' })
                  }
                >
                  <Trans>Mulai gratis</Trans>
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
