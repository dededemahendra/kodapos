import { describe, expect, it } from 'vitest';
import { FEATURES } from '../../src/content/marketing/features';

const PAGES = FEATURES;

function localizedStrings(node: unknown, out: { id: string; en: string }[] = []) {
  if (node && typeof node === 'object') {
    const rec = node as Record<string, unknown>;
    if (typeof rec.id === 'string' && typeof rec.en === 'string') {
      out.push({ id: rec.id, en: rec.en });
      return out;
    }
    for (const v of Object.values(rec)) localizedStrings(v, out);
  }
  return out;
}

describe('marketing content', () => {
  for (const page of PAGES) {
    it(`${page.slug}: every localized string has non-empty id and en`, () => {
      const strings = localizedStrings(page);
      expect(strings.length).toBeGreaterThan(0);
      for (const s of strings) {
        expect(s.id.trim()).not.toBe('');
        expect(s.en.trim()).not.toBe('');
      }
    });

    it(`${page.slug}: english is actually translated, not copied from indonesian`, () => {
      // fallbackLocales.default = 'id' makes a forgotten translation render
      // Indonesian silently, so identical strings are the failure to catch.
      const suspicious = localizedStrings(page).filter(
        (s) => s.id === s.en && s.id.split(' ').length > 2
      );
      expect(suspicious).toEqual([]);
    });

    it(`${page.slug}: describes every drawing`, () => {
      for (const section of page.sections) {
        if ('scene' in section) {
          expect(section.sceneAlt.id.trim()).toBeTruthy();
          expect(section.sceneAlt.en.trim()).toBeTruthy();
        }
      }
    });

    it(`${page.slug}: states its limits`, () => {
      expect(page.sections.some((s) => s.kind === 'truth')).toBe(true);
    });
  }

  it('says that unpaid orders stay off the kitchen display', () => {
    // convex/kitchen.ts filters on paymentStatus === 'paid'.
    const page = FEATURES.find((p) => p.slug === 'pesanan');
    const truth = page?.sections.find((s) => s.kind === 'truth');
    expect(JSON.stringify(truth)).toContain('not paid yet do not show on the kitchen display');
  });

  it('gives every page its own address', () => {
    expect(new Set(FEATURES.map((p) => p.slug)).size).toBe(FEATURES.length);
  });
});
