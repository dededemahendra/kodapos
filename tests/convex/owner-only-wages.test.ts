import { convexTest } from 'convex-test';
import { describe, expect, it } from 'vitest';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import schema from '../../convex/schema';

const modules = import.meta.glob('../../convex/**/*.*s');
const RANGE = { preset: 'last7' as const };

async function setup() {
  const t = convexTest(schema, modules);
  const ownerId = await t.run((ctx) => ctx.db.insert('users', { name: 'O', email: 'o@x.com' }));
  const owner = t.withIdentity({ subject: `${ownerId}|s` });
  await owner.mutation(api.cafes.createForOwner, { name: 'Kopi' });
  const cafe = await owner.query(api.cafes.myCafe, {});
  const cafeId = cafe!._id as Id<'cafes'>;
  const businessId = (await t.run((ctx) => ctx.db.get(cafeId)))!.businessId as Id<'businesses'>;
  const cashierId = await owner.mutation(api.staff.create, { name: 'Andi', pin: '1234' });
  await owner.mutation(api.staff.setHourlyRate, { id: cashierId, hourlyRateIDR: 20000 });
  const managerId = await t.run((ctx) => ctx.db.insert('users', { name: 'M', email: 'm@x.com' }));
  await t.run(async (ctx) => {
    const memberId = await ctx.db.insert('businessMembers', {
      businessId,
      userId: managerId,
      role: 'manager',
      createdAt: 5,
    });
    await ctx.db.insert('memberOutletAccess', { businessMemberId: memberId, cafeId, createdAt: 5 });
  });
  return { owner, manager: t.withIdentity({ subject: `${managerId}|s` }), cashierId };
}

describe('hours and pay are for owners', () => {
  it('refuses a manager the hours report, payroll and pay rates', async () => {
    const { manager, cashierId } = await setup();
    await expect(manager.query(api.timeClock.report, { range: RANGE })).rejects.toThrow(/owner/);
    await expect(manager.query(api.timeClock.payroll, { range: RANGE })).rejects.toThrow(/owner/);
    await expect(
      manager.mutation(api.staff.setHourlyRate, { id: cashierId, hourlyRateIDR: 1 })
    ).rejects.toThrow(/owner/);
  });

  it('leaves the pay rate off the staff list for a manager, not for the owner', async () => {
    const { owner, manager } = await setup();
    const seen = await manager.query(api.staff.list, {});
    expect(seen.some((s) => 'hourlyRateIDR' in s)).toBe(false);
    const own = await owner.query(api.staff.list, {});
    expect(own.some((s) => JSON.stringify(s).includes('"hourlyRateIDR":20000'))).toBe(true);
  });
});

describe('PIN hashes', () => {
  it('never leave the server, only whether a PIN is set', async () => {
    const { owner, manager } = await setup();
    for (const who of [owner, manager]) {
      const staff = await who.query(api.staff.list, {});
      // Screens left open across a release still test `pinHash` for truthiness,
      // so it stays as a fixed marker that carries nothing about the PIN.
      for (const row of staff) expect(row.pinHash).toBe(row.hasPin ? 'set' : undefined);
      expect(staff.find((s) => s.name === 'Andi')?.hasPin).toBe(true);
    }
  });
});
