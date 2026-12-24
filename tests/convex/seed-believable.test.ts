import { convexTest } from 'convex-test';
import { describe, expect, it } from 'vitest';
import { internal } from '../../convex/_generated/api';
import schema from '../../convex/schema';

const modules = import.meta.glob('../../convex/**/*.*s');

async function seeded() {
  const t = convexTest(schema, modules);
  const cafeId = await t.run(async (ctx) => {
    const ownerUserId = await ctx.db.insert('users', { name: 'Owner', email: 'o@kodapos.test' });
    return ctx.db.insert('cafes', { name: 'Kopi', ownerUserId, createdAt: Date.now() });
  });
  await t.mutation(internal.seed.run, { cafeId, days: 60, seed: 12345 });
  return t;
}

describe('demo data', () => {
  it('leaves no ingredient below zero, and a few running low', async () => {
    const t = await seeded();
    const stock = await t.run(async (ctx) => {
      const moves = await ctx.db.query('inventoryMovements').collect();
      const ingredients = await ctx.db.query('ingredients').collect();
      return ingredients.map((i) => ({
        qty: moves.filter((m) => m.ingredientId === i._id).reduce((s, m) => s + m.delta, 0),
        threshold: i.reorderThreshold,
      }));
    });
    expect(JSON.stringify(stock.filter((s) => s.qty < 0))).toBe('[]');
    const low = stock.filter((s) => s.qty < s.threshold).length;
    expect(low).toBeGreaterThan(0);
    expect(low).toBeLessThan(stock.length / 2);
  }, 60_000);

  it('never calls a falling forecast busy', async () => {
    const t = await seeded();
    const forecasts = await t.run((ctx) => ctx.db.query('forecasts').collect());
    const drivers = forecasts.flatMap((f) => (f.lines ?? []).flatMap((l) => l.drivers ?? []));
    expect(drivers.length).toBeGreaterThan(0);
    for (const d of drivers) {
      if ('pct' in d) expect(d.code).toBe(d.pct >= 0 ? 'dow_busy' : 'dow_quiet');
    }
  }, 60_000);
});
