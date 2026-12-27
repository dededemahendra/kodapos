import { describe, expect, it } from 'vitest';
import { FEATURES } from '~/content/marketing/features';
import { movedFeaturePath } from '~/lib/moved-pages';

describe('moved pages', () => {
  it('sends every old feature address to a page that exists', () => {
    const now = FEATURES.map((page) => `/features/${page.slug}`);
    const old = ['kasir', 'pesanan', 'stok', 'laporan', 'ai', 'pelanggan', 'tim'];
    expect(old.map(movedFeaturePath).sort()).toEqual([...now].sort());
  });

  it('leaves a name it does not know alone, and inside /features', () => {
    expect(movedFeaturePath('toString')).toBe('/features/toString');
    expect(movedFeaturePath('../dashboard')).toBe('/features/..%2Fdashboard');
  });
});
