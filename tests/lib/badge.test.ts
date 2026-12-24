import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('badge', () => {
  it('is fully rounded', () => {
    const badge = readFileSync('src/components/ui/badge.tsx', 'utf8');
    expect(badge).toContain('inline-flex items-center rounded-full border px-2');
  });
});
