import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('stock summary cards', () => {
  it('leave a gap before the table under them', () => {
    expect(readFileSync('src/components/inventory/stock-summary.tsx', 'utf8')).toContain(
      'mb-4 grid grid-cols-1 gap-4'
    );
  });
});
