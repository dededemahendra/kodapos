import { convexTest } from 'convex-test';
import { describe, expect, it } from 'vitest';
import { api } from '../../convex/_generated/api';
import schema from '../../convex/schema';

const modules = import.meta.glob('../../convex/**/*.*s');

describe('newsletter.subscribe', () => {
  it('keeps one row per address, however it is typed, and does not say so', async () => {
    const t = convexTest(schema, modules);
    const first = await t.mutation(api.newsletter.subscribe, {
      email: ' Ani@Kafe.id ',
      locale: 'id',
    });
    const again = await t.mutation(api.newsletter.subscribe, {
      email: 'ani@kafe.id',
      locale: 'en',
    });
    expect(again).toEqual(first);
    const rows = await t.run((ctx) => ctx.db.query('newsletterSubscribers').take(10));
    expect(rows).toMatchObject([{ email: 'ani@kafe.id', locale: 'id' }]);
  });

  it('turns away what is not an address', async () => {
    const t = convexTest(schema, modules);
    for (const email of ['', 'ani', 'ani@kafe', `${'a'.repeat(260)}@kafe.id`]) {
      await expect(t.mutation(api.newsletter.subscribe, { email, locale: 'id' })).rejects.toThrow(
        /tidak valid/
      );
    }
  });

  it('does not let one repeated address shut others out', async () => {
    const t = convexTest(schema, modules);
    const send = (email: string) => t.mutation(api.newsletter.subscribe, { email, locale: 'id' });
    for (let i = 0; i < 5; i++) await send('ani@kafe.id');
    for (let i = 0; i < 100; i++) await expect(send('Ani@kafe.id')).rejects.toThrow(/Terlalu/);
    await expect(send('budi@kafe.id')).resolves.toBeNull();
  });

  it('stops a flood', async () => {
    const t = convexTest(schema, modules);
    for (let i = 0; i < 100; i++) {
      await t.mutation(api.newsletter.subscribe, { email: `a${i}@kafe.id`, locale: 'id' });
    }
    await expect(
      t.mutation(api.newsletter.subscribe, { email: 'late@kafe.id', locale: 'id' })
    ).rejects.toThrow(/Terlalu banyak/);
  });
});
