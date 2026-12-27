import type { HeroScene } from '~/content/marketing/types';
import { DEMO_ORDER } from '~/lib/demo/data';

type Screen = {
  /** Where the app opens. */
  src: string;
  /** Keeps the app on this path. Ending in a slash, on this path and those below it. */
  only?: string;
  /** Opens with a suggested question already answered. */
  ask?: boolean;
};

/** The screens the app opens on at the top of a page, each named like its picture in public/demo. */
export const SCREENS: Record<'dashboard' | HeroScene, Screen> = {
  dashboard: { src: '/dashboard' },
  register: { src: `/sale?recall=${DEMO_ORDER}`, only: '/sale' },
  kitchen: { src: '/kitchen', only: '/kitchen' },
  stock: { src: '/inventory', only: '/inventory' },
  reports: { src: '/reports/sales?preset=last30', only: '/reports/' },
  customers: { src: '/customers', only: '/customers' },
  schedule: { src: '/schedule', only: '/schedule' },
  assistant: { src: '/ai', only: '/ai', ask: true },
};
