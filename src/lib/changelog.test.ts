import { describe, expect, it } from 'vitest';
import { CHANGELOG } from './changelog';

const parse = (v: string) => v.split('.').map(Number);

/** Compares dotted versions numerically: 1.10 is newer than 1.9. */
function compareVersions(a: string, b: string): number {
  const [aa, bb] = [parse(a), parse(b)];
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
    const diff = (aa[i] ?? 0) - (bb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

describe('CHANGELOG', () => {
  it('is not stale: the newest entry is no older than the last shipped release', () => {
    // The home page and /changelog open on the first entry. If this fails, a
    // user-facing release shipped without an entry here.
    expect((CHANGELOG[0]?.date ?? '') >= '2026-08-22').toBe(true);
  });

  it('stays ordered newest-first, so /changelog renders a correct timeline', () => {
    const dates = CHANGELOG.map((e) => e.date);
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
  });

  it('has a unique, descending version per entry', () => {
    const versions = CHANGELOG.map((e) => e.version);
    expect(new Set(versions).size).toBe(versions.length);
    expect(versions).toEqual([...versions].sort((a, b) => compareVersions(b, a)));
  });

  it('carries both locales for every entry', () => {
    for (const entry of CHANGELOG) {
      expect(entry.title.id, `title.id for v${entry.version}`).toBeTruthy();
      expect(entry.title.en, `title.en for v${entry.version}`).toBeTruthy();
      expect(entry.summary.id, `summary.id for v${entry.version}`).toBeTruthy();
      expect(entry.summary.en, `summary.en for v${entry.version}`).toBeTruthy();
    }
  });
});
