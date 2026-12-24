import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('reports in the sidebar', () => {
  it('are one link, since the page has its own report picker', () => {
    expect(readFileSync('src/components/app-shared.tsx', 'utf8')).toContain("opensAt: '/reports',");
  });
});
