import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOCALE_KEY, LOCALE_SCRIPT } from '~/lib/locale';

/** Runs the head script against a pretend browser and reports what it did. */
function run({
  stored,
  cookie = '',
  lang = 'id',
  cookiesWork = true,
  framed = false,
}: {
  stored: string | null;
  cookie?: string;
  lang?: string;
  cookiesWork?: boolean;
  framed?: boolean;
}) {
  let jar = cookie;
  const reload = vi.fn();
  const window: { parent?: unknown } = {};
  window.parent = framed ? {} : window;
  const document = {
    documentElement: { lang },
    get cookie() {
      return jar;
    },
    set cookie(value: string) {
      if (cookiesWork) jar = value.split(';')[0] ?? '';
    },
  };
  new Function('window', 'document', 'localStorage', 'location', LOCALE_SCRIPT)(
    window,
    document,
    { getItem: () => stored },
    { reload }
  );
  return { jar, reloads: reload.mock.calls.length };
}

describe('the language cookie', () => {
  it('asks for the page once more in the language chosen before', () => {
    expect(run({ stored: 'en' })).toEqual({ jar: `${LOCALE_KEY}=en`, reloads: 1 });
  });
  it('does nothing once the cookie agrees', () => {
    const cookie = `other=1; ${LOCALE_KEY}=en`;
    expect(run({ stored: 'en', cookie, lang: 'en' })).toEqual({ jar: cookie, reloads: 0 });
  });
  it('never reloads with cookies off, for a new visitor, or in the sample app', () => {
    expect(run({ stored: 'en', cookiesWork: false }).reloads).toBe(0);
    expect(run({ stored: null })).toEqual({ jar: '', reloads: 0 });
    expect(run({ stored: 'en', framed: true })).toEqual({ jar: '', reloads: 0 });
  });
  it('does not reload when the page already came in the right language', () => {
    expect(run({ stored: 'id' })).toEqual({ jar: `${LOCALE_KEY}=id`, reloads: 0 });
  });
});

describe('where the sample app may go', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('stays on its path, or below one that ends in a slash', async () => {
    const { DEMO_FRAME, demoAllows } = await import('~/lib/demo/frame');
    const frame = (only?: string) =>
      vi.stubGlobal('window', {
        name: DEMO_FRAME,
        parent: {},
        frameElement: { dataset: { only }, name: DEMO_FRAME },
      });
    frame('/kitchen');
    expect([demoAllows('/kitchen'), demoAllows('/sale')]).toEqual([true, false]);
    frame('/reports/');
    expect(['/reports', '/reports/sales', '/reportsx', '/sale'].map(demoAllows)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    frame();
    expect(demoAllows('/sale')).toBe(true);
  });
});
