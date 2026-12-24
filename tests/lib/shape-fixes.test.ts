import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('shapes', () => {
  it('gives the reservation date picker the corners of the field beside it', () => {
    const page = read('routes/_pos/reservations.tsx');
    expect(page).toContain('className="rounded-[8px] compact:rounded-[8px]"');
  });

  it('draws the cart quantity buttons as circles', () => {
    const row = read('components/sale/cart-line-row.tsx');
    expect(row).not.toContain('size="sm"');
    expect(row.match(/size="icon-sm"/g)).toHaveLength(3);
    expect(row.match(/rounded-full/g)).toHaveLength(3);
  });
});
