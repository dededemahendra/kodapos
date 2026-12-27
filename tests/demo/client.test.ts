import { readFileSync } from 'node:fs';
import { i18n } from '@lingui/core';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { api } from '../../convex/_generated/api';
import { DemoClient } from '../../src/lib/demo/client';
import { DEMO_ORDER } from '../../src/lib/demo/data';

// biome-ignore lint/suspicious/noExplicitAny: recorded answers
type Any = any;

describe('the sample cafe in use', () => {
  let client: Any;
  let shiftId: Any;
  let cashierId: Any;

  beforeAll(async () => {
    i18n.loadAndActivate({ locale: 'id', messages: {} });
    const recording = readFileSync('public/demo/data.json', 'utf8');
    const fetch = async () => new Response(recording);
    const localStorage = { getItem: () => null, setItem: () => undefined };
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('window', Object.assign(new EventTarget(), { fetch, localStorage }));
    client = new DemoClient('https://example.convex.cloud');
    shiftId = (await client.query(api.shifts.current, {}))._id;
    cashierId = (await client.query(api.staff.list, {})).find((s: Any) => s.role === 'owner')._id;
  });

  it('takes payment for every order that is waiting', async () => {
    const held = await client.query(api.heldOrders.listForShift, { shiftId });
    expect(held.map((h: Any) => h._id)).toContain(DEMO_ORDER);
    for (const { lines } of held) {
      const { orderId } = await client.mutation(api.orders.createCashSale, {
        shiftId,
        cashierId,
        clientId: 'test',
        lines,
        cashTenderedIDR: 1_000_000,
      });
      const order = await client.query(api.orders.getById, { id: orderId });
      const subtotal = lines.reduce((sum: number, l: Any) => sum + l.qty * l.unitPriceIDR, 0);
      expect(order.subtotalIDR).toBe(subtotal);
      expect(order.totalIDR).toBe(subtotal + order.taxIDR);
      expect(order.payments[0].changeIDR).toBe(1_000_000 - order.totalIDR);
    }
  });

  it('refuses a change it does not keep', async () => {
    await expect(client.mutation(api.tables.create, { name: 'Meja 99' })).rejects.toThrow(
      'tidak disimpan'
    );
  });
});
