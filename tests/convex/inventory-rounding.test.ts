import { describe, expect, it } from 'vitest';
import { roundQty } from '../../convex/lib/inventory';

describe('stock quantities', () => {
  it('drops the noise that adding decimals leaves behind', () => {
    expect(roundQty(-4938.700000000001)).toBe(-4938.7);
    expect(roundQty(0.1 + 0.2)).toBe(0.3);
    expect(roundQty(12.3456)).toBe(12.346);
  });
});
