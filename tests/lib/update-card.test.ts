import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const card = readFileSync('src/components/latest-change.tsx', 'utf8');

describe('sidebar update card', () => {
  it('shows a label and the title, not a cut-off description', () => {
    expect(card).toContain('<Trans>Yang baru</Trans>');
    expect(card).not.toContain('latest.summary');
  });

  it('has even margins and a close button reachable on touch', () => {
    expect(card).not.toContain('mr-[35px]');
    expect(card).toContain('max-md:opacity-100');
  });
});
