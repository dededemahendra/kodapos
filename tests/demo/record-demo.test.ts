// @vitest-environment node
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { type FunctionReference, getFunctionName } from 'convex/server';
import { convexTest } from 'convex-test';
import { QRCodeSVG } from 'qrcode.react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { api, internal } from '../../convex/_generated/api';
import schema from '../../convex/schema';
import { DEMO_ORDER, demoKey } from '../../src/lib/demo/data';

/**
 * Records what the real backend answers for a sample cafe, for the app that
 * runs inside the marketing pages. After changing a query, record again with:
 * RECORD_DEMO=1 pnpm vitest run tests/demo
 */
const FILE = 'public/demo/data.json';
/** 14.35 in Jakarta. The frame's clock starts at the same time of day. */
const NOW = Date.UTC(2026, 11, 16, 7, 35);
const TZ = 'Asia/Jakarta';

const modules = import.meta.glob('../../convex/**/*.*s');
type Row = Record<string, unknown> & { _id: string };

async function record() {
  let recalled = '';
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  const t = convexTest(schema, modules);
  const userId = await t.run((ctx) =>
    ctx.db.insert('users', { name: 'Kirana', email: 'kirana@example.com' })
  );
  const owner = t.withIdentity({ subject: `${userId}|demo` });
  await owner.mutation(api.cafes.createForOwner, { name: 'Rona Sore' });
  await owner.mutation(api.cafes.updateProfile, {
    name: 'Rona Sore',
    timezone: TZ,
    taxRatePct: 11,
    taxEnabled: true,
  });
  await owner.mutation(api.cafes.markSetupComplete, {});
  const cafe = await owner.query(api.cafes.myCafe, {});
  if (!cafe) throw new Error('no cafe');
  await owner.mutation(api.settings.updatePayment, {
    payment: {
      methods: {
        cash: true,
        qrisStatic: true,
        qrisDynamic: false,
        card: false,
        ewallet: false,
        transfer: false,
      },
      defaultMethod: 'cash',
      cashRounding: 'none',
      quickCashButtons: [50_000, 100_000],
      serviceChargeEnabled: false,
      serviceChargePct: 0,
      serviceChargeName: 'Biaya Layanan',
      qrisMerchantName: 'Rona Sore',
    },
  });
  await t.mutation(internal.seed.run, { cafeId: cafe._id, days: 30, seed: 12345 });

  await t.run(async (ctx) => {
    // The shift opened this morning, whatever the seeder drew.
    const shift = await ctx.db
      .query('shifts')
      .filter((q) => q.eq(q.field('status'), 'open'))
      .unique();
    if (shift) await ctx.db.patch(shift._id, { openedAt: NOW - 7.5 * 3_600_000 });

    // The order on the register when the page opens: /sale?recall=<this order>.
    const items = await ctx.db.query('menuItems').collect();
    const line = (name: string, qty: number) => {
      const item = items.find((i) => i.name === name && !i.archived);
      if (!item) throw new Error(`no ${name}`);
      return {
        menuItemId: item._id,
        nameSnapshot: name,
        qty,
        unitPriceIDR: item.priceIDR,
        modifierOptionIds: [],
        modifierLabels: [],
      };
    };
    const held = await ctx.db.query('heldOrders').collect();
    if (!held[0]) throw new Error('no held order');
    await ctx.db.patch(held[0]._id, {
      lines: [line('Americano', 2), line('Almond Croissant', 1), line('Es Matcha', 1)],
    });
    recalled = held[0]._id;

    const settings = await ctx.db.query('cafeSettings').first();
    if (!settings) throw new Error('no settings');
    await ctx.db.patch(settings._id, {
      integrations: [
        { key: 'ai', connected: true, connectedAt: NOW, config: { provider: 'anthropic' } },
      ],
    });
  });

  const answers: Record<string, unknown> = {};
  const failed: string[] = [];
  const ask = async (fn: FunctionReference<'query'>, args: Record<string, unknown> = {}) => {
    const name = getFunctionName(fn);
    try {
      const answer = await owner.query(fn, args);
      answers[demoKey(name, args)] = answer;
      return answer;
    } catch (error) {
      failed.push(`${name} ${JSON.stringify(args)}: ${String(error).slice(0, 160)}`);
      return null;
    }
  };

  for (const fn of [
    api.accessTokens.list,
    api.admin.me,
    api.cafes.myCafe,
    api.customers.list,
    api.dashboard.kpis,
    api.dashboard.lowStock,
    api.dashboard.paymentMethods,
    api.dashboard.recentActivity,
    api.dashboard.recentOrders,
    api.dashboard.revenueDaily,
    api.forecast.demand,
    api.ingredients.list,
    api.ingredients.recentAdjustments,
    api.invites.listMembers,
    api.invites.listPendingInvites,
    api.kitchen.tickets,
    api.loyalty.getConfig,
    api.loyalty.stats,
    api.loyaltyRewards.list,
    api.menu.categories.list,
    api.menu.items.list,
    api.menu.items.listForSale,
    api.menu.modifierGroups.list,
    api.menu.priceCategories.list,
    api.offline.registerSnapshot,
    api.outlets.myOutlets,
    api.promotions.list,
    api.purchaseOrders.list,
    api.purchases.recent,
    api.recipes.listForCatalog,
    api.reconciliation.listOpen,
    api.reservations.todayByTable,
    api.restock.suggestion,
    api.selfOrders.queue,
    api.settings.get,
    api.shifts.current,
    api.staff.list,
    api.suppliers.list,
    api.tables.floor,
    api.tables.list,
    api.timeClock.currentlyIn,
    api.users.myName,
    api.waste.recent,
  ]) {
    await ask(fn as FunctionReference<'query'>);
  }
  for (const days of [7, 30, 90]) {
    await ask(api.dashboard.kpis, { days });
    await ask(api.dashboard.paymentMethods, { days });
    await ask(api.dashboard.revenueDaily, { days });
  }
  for (const preset of ['today', 'yesterday', 'last7', 'last30']) {
    for (const fn of [
      api.accounting.ledger,
      api.expenses.list,
      api.otherIncome.list,
      api.reports.businessOverview,
      api.reports.cashiers,
      api.reports.margin,
      api.reports.overview,
      api.reports.payments,
      api.reports.products,
      api.reports.profitLoss,
      api.reports.salesDaily,
      api.timeClock.payroll,
      api.timeClock.report,
    ]) {
      await ask(fn as FunctionReference<'query'>, { range: { preset } });
    }
  }
  const archived = { includeArchived: true };
  await ask(api.customers.list, archived);
  await ask(api.giftCards.list, archived);
  await ask(api.ingredients.list, archived);
  await ask(api.menu.categories.list, archived);
  await ask(api.menu.items.list, { includeArchived: true, includeInactive: true });
  await ask(api.menu.modifierGroups.list, archived);
  await ask(api.promotions.list, archived);
  await ask(api.staff.list, archived);
  await ask(api.staff.list, { includeArchived: false });
  await ask(api.suppliers.list, archived);

  // Everything a list can open. The client narrows the wide ones down itself.
  const page = { numItems: 150, cursor: null };
  const get = (name: string, args = {}) => (answers[demoKey(name, args)] ?? []) as Row[];
  const orders = (await ask(api.orders.search, {
    range: { preset: 'last30' },
    paginationOpts: page,
  })) as { page: Row[] } | null;
  const shifts = (await ask(api.shifts.listClosed, { paginationOpts: page })) as {
    page: Row[];
  } | null;
  await ask(api.schedule.list, { from: '2026-10-01', to: '2027-03-01' });
  await ask(api.reservations.list, { from: 0, to: NOW * 2 });
  const shiftId = (answers[demoKey('shifts:current', {})] as Row)._id;
  await ask(api.shifts.closeoutSummary, { shiftId });
  await ask(api.heldOrders.listForShift, { shiftId });
  for (const id of [shiftId, ...(shifts?.page ?? []).map((s) => String(s._id ?? s.id))]) {
    await ask(api.cashMovements.listForShift, { shiftId: id });
    await ask(api.cashierSessions.listForShift, { shiftId: id });
  }
  const current = (await ask(api.orders.listForShift, { shiftId })) as Row[];
  const recent = get('dashboard:recentOrders').map((o) => o._id ?? o.id);
  const ids = [...(orders?.page ?? []).map((o) => o._id), ...current.map((o) => o._id), ...recent];
  for (const id of new Set(ids)) {
    await ask(api.orders.getById, { id });
    await ask(api.orders.refundInfo, { orderId: id });
  }
  for (const { id } of get('selfOrders:queue')) await ask(api.selfOrders.getForCart, { id });
  for (const { _id: id } of get('customers:list', archived)) {
    await ask(api.customers.getDetail, { id });
    await ask(api.loyaltyRewards.listForCustomer, { customerId: id, afterPromoIDR: 1_000_000 });
  }
  for (const { _id: id } of get('ingredients:list', archived)) {
    await ask(api.ingredients.get, { id });
    await ask(api.ingredients.listMovements, { ingredientId: id });
  }
  for (const { _id: id } of get('menu/items:list', {
    includeArchived: true,
    includeInactive: true,
  })) {
    await ask(api.menu.items.getById, { id });
    await ask(api.recipes.getForItem, { menuItemId: id });
  }
  for (const { _id: id } of get('menu/modifierGroups:list', archived)) {
    await ask(api.menu.modifierGroups.getById, { id });
  }
  for (const p of get('purchases:recent')) await ask(api.purchases.get, { id: p._id ?? p.id });
  for (const p of get('purchaseOrders:list')) {
    await ask(api.purchaseOrders.get, { id: p._id ?? p.id });
  }
  for (const { _id: cashierId } of get('staff:list')) {
    await ask(api.staff.permissionsFor, { cashierId });
  }
  vi.useRealTimers();

  // Files the backend would keep in storage.
  (answers[demoKey('settings:get', {})] as Row).qrisImageUrl = '/demo/qris.svg';
  const picture = (value: unknown): void => {
    if (Array.isArray(value)) for (const v of value) picture(v);
    if (typeof value !== 'object' || value === null) return;
    const row = value as Record<string, unknown> & { item?: { name?: string } };
    if (row.imageUrl === null) {
      const file = String(row.name ?? row.item?.name)
        .toLowerCase()
        .replaceAll(' ', '-');
      const url = `/marketing/menu/${file}.svg`;
      if (existsSync(`public${url}`)) row.imageUrl = url;
    }
    Object.values(row).forEach(picture);
  };
  picture(answers);

  // The test database numbers its rows; the app shows the end of an id as a code.
  const short = new Map([[recalled, DEMO_ORDER]]);
  const text = JSON.stringify({ now: NOW, answers }).replace(
    /\b0{4,}\d+([A-Za-z]+)\b/g,
    (id, table) => {
      if (!short.has(id)) {
        let hash = 7;
        for (const c of id) hash = (hash * 31 + c.charCodeAt(0)) % 0x7fffffff;
        const code = (hash * 7919 + short.size).toString(36).slice(-6).padStart(6, 'k');
        short.set(id, `demo${table.toLowerCase()}${short.size.toString(36)}${code}`);
      }
      return short.get(id) ?? id;
    }
  );
  return { text, failed };
}

describe('the sample cafe', () => {
  it.runIf(process.env.RECORD_DEMO)(
    'is recorded from the real backend',
    async () => {
      const { text, failed } = await record();
      expect(failed).toEqual([]);
      writeFileSync(FILE, text);
      writeFileSync(
        'public/demo/qris.svg',
        renderToStaticMarkup(
          createElement(QRCodeSVG, {
            value: 'https://kodapos.app',
            size: 240,
            marginSize: 4,
            xmlns: 'http://www.w3.org/2000/svg',
          })
        )
      );
    },
    600_000
  );

  it('answers every query the signed-in app asks', () => {
    expect(existsSync(FILE)).toBe(true);
    const { answers } = JSON.parse(readFileSync(FILE, 'utf8'));
    expect(JSON.stringify(answers)).toContain(DEMO_ORDER);
    const known = new Set(Object.keys(answers).map((key) => key.split(' ')[0]));
    const client = readFileSync('src/lib/demo/client.ts', 'utf8');
    const files = ['src/routes/_pos', 'src/components', 'src/lib'].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
        .map((file) => readFileSync(`${dir}/${file}`, 'utf8'))
    );
    const asked = files.flatMap((source) =>
      [...source.matchAll(/use(?:Paginated)?Query\(\s*api\.([\w.]+)/g)].map((m) => {
        const parts = (m[1] ?? '').split('.');
        return `${parts.slice(0, -1).join('/')}:${parts.at(-1)}`;
      })
    );
    const ignored = /^(admin:(?!me)|public:|users:analyticsIdentity)/;
    const missing = [...new Set(asked)].filter(
      (name) => !known.has(name) && !client.includes(`'${name}'`) && !ignored.test(name)
    );
    expect(missing).toEqual([]);
  });
});
