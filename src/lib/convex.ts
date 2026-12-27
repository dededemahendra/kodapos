import { ConvexReactClient } from 'convex/react';
import { DemoClient } from './demo/client';
import { isDemoFrame } from './demo/frame';

const url = import.meta.env.VITE_CONVEX_URL;
if (!url) {
  throw new Error('VITE_CONVEX_URL is not set. Run `pnpm convex:dev` once to generate .env.local.');
}

export const convex = isDemoFrame() ? new DemoClient(url) : new ConvexReactClient(url);
