/**
 * The public pages had Indonesian addresses until December 2026. Links to them are
 * out in the world, so each one leads to its page's new address for good.
 */
const MOVED_FEATURES: Record<string, string> = {
  kasir: 'register',
  pesanan: 'orders',
  stok: 'stock',
  laporan: 'reports',
  pelanggan: 'customers',
  tim: 'team',
};

/** Where an old feature page lives now. A name that never existed is kept, and is not found there. */
export function movedFeaturePath(slug: string): string {
  const name = Object.hasOwn(MOVED_FEATURES, slug) ? MOVED_FEATURES[slug] : slug;
  return `/features/${encodeURIComponent(name ?? slug)}`;
}
