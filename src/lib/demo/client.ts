import { i18n } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { computeOrderTotals, promoDiscountIDR, scopedSubtotalIDR } from 'convex/lib/pricing';
import { ConvexReactClient } from 'convex/react';
import { type FunctionReference, getFunctionName } from 'convex/server';
import { CHANGE_EVENT, STORAGE_KEY } from '~/lib/active-cashier';
import { type DemoAnswers, demoKey, moveDays } from './data';
import { demoAllows } from './frame';

// biome-ignore lint/suspicious/noExplicitAny: recorded rows of every shape; the app's own types check their use
type Any = any;
type Args = Record<string, Any>;

const RECORDING = '/demo/data.json';
const DAY = 86_400_000;
const day = (ms: number) => Math.floor((ms + 7 * 3_600_000) / DAY);
const has = (text: string, part: string) => text.toLowerCase().includes(part.toLowerCase());

/** Which end of a list a page starts at. */
function paged(rows: Any[], { paginationOpts }: Args) {
  const from = Number(paginationOpts.cursor ?? 0);
  const to = from + paginationOpts.numItems;
  return { page: rows.slice(from, to), isDone: to >= rows.length, continueCursor: String(to) };
}

/**
 * Stands in for the backend: answers from a recording, keeps the visitor's own
 * orders in memory until the page closes, and says so when something cannot be
 * saved here. It never opens a connection.
 */
export class DemoClient extends ConvexReactClient {
  private answers: DemoAnswers | undefined;
  private readonly watchers = new Set<() => void>();
  private readonly loading: Promise<void>;
  private made = 0;

  constructor(address: string) {
    super(address);
    // Any session will do: nothing here checks it.
    const space = address.replace(/[^a-zA-Z0-9]/g, '');
    window.localStorage.setItem(`__convexAuthJWT_${space}`, 'demo');
    this.answerAssistant();
    this.loading = this.load();
  }

  private async load() {
    const recording = await (await fetch(RECORDING)).json();
    const days = day(Date.now()) - day(recording.now);
    // Keys hold dates too, but only ones that `derive` handles below.
    this.answers = moveDays(recording.answers, days) as DemoAnswers;
    // The owner, whom every screen opens for.
    const owner = this.get('staff:list').find((s: Any) => s.role === 'owner');
    window.localStorage.setItem(STORAGE_KEY, owner._id);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    this.changed();
  }

  private changed() {
    for (const tell of this.watchers) tell();
  }

  private get(name: string, args: Args = {}): Any {
    return this.answers?.[demoKey(name, args)];
  }

  private set(name: string, args: Args, value: unknown) {
    if (this.answers) this.answers = { ...this.answers, [demoKey(name, args)]: value };
  }

  /** Answers that depend on what is typed, filtered or paged. */
  private derive(name: string, args: Args): Any {
    const everyone = () => this.get('customers:list', { includeArchived: true }) as Any[];
    switch (name) {
      case 'customers:list': {
        const rows = args.includeArchived ? everyone() : (this.get('customers:list') as Any[]);
        const q = args.search?.trim();
        return q ? rows.filter((c) => has(c.name, q) || c.phone.includes(q)) : rows;
      }
      case 'customers:findByPhone':
        return everyone().find((c) => c.phone === args.phone) ?? null;
      case 'giftCards:getByCode': {
        const cards = this.get('giftCards:list', { includeArchived: true }) as Any[];
        return cards.find((c) => c.code === args.code.toUpperCase()) ?? null;
      }
      case 'loyaltyRewards:listForCustomer':
        return this.get(name, { customerId: args.customerId, afterPromoIDR: 1_000_000 });
      case 'menu/items:listForSale':
        return this.get(name);
      case 'menu/priceOverrides:grid':
        return [];
      case 'search:global': {
        const items = (this.get('menu/items:listForSale') as Any[]).map((row) => row.item);
        const kinds = this.get('menu/categories:list') as Any[];
        return {
          menuItems: items
            .filter((i) => has(i.name, args.term))
            .slice(0, 5)
            .map((i) => ({
              _id: i._id,
              name: i.name,
              priceIDR: i.priceIDR,
              categoryName: kinds.find((k) => k._id === i.categoryId)?.name ?? '',
            })),
          customers: (this.get('customers:list') as Any[])
            .filter((c) => has(c.name, args.term) || c.phone.includes(args.term))
            .slice(0, 5),
        };
      }
      case 'orders:search': {
        const all = this.wide('orders:search').page as Any[];
        const cashier = (this.get('staff:list') as Any[]).find((s) => s._id === args.cashierId);
        const today = day(Date.now());
        const back = { today: [0, 0], yesterday: [1, 1], last7: [6, 0], last30: [29, 0] }[
          args.range.preset as string
        ];
        const inRange = (at: number) =>
          back
            ? day(at) >= today - (back[0] ?? 0) && day(at) <= today - (back[1] ?? 0)
            : day(at) >= Date.parse(args.range.from) / DAY &&
              day(at) <= Date.parse(args.range.to) / DAY;
        const code = args.q?.trim();
        return paged(
          all.filter(
            (o) =>
              inRange(o.createdAtClient) &&
              (!cashier || o.cashierName === cashier.name) &&
              (!args.paymentMethod || o.paymentMethod === args.paymentMethod) &&
              (!args.orderType || o.orderType === args.orderType) &&
              (!args.status || o.paymentStatus === args.status) &&
              (!code || has(o._id.slice(-4), code))
          ),
          args
        );
      }
      case 'shifts:listClosed':
        return paged(this.wide(name).page, args);
      case 'schedule:list': {
        const { rows } = this.wide(name);
        return { rows: rows.filter((r: Any) => r.date >= args.from && r.date <= args.to) };
      }
      case 'reservations:list': {
        const { rows } = this.wide(name);
        const from = args.from ?? 0;
        const to = args.to ?? Number.MAX_SAFE_INTEGER;
        return {
          rows: rows.filter(
            (r: Any) => r.at >= from && r.at <= to && (!args.status || r.status === args.status)
          ),
        };
      }
      case 'staff:verifyPin':
        return true;
      case 'menu/items:getByBarcode':
        return null;
      case 'tables:floor': {
        const shiftId = this.get('shifts:current')._id;
        const held = this.get('heldOrders:listForShift', { shiftId }) as Any[];
        return (this.get(name) as Any[]).map(({ _id, name: label }) => {
          const order = held.find((h) => h.tableId === _id);
          const lines = (order?.lines ?? []) as Any[];
          return {
            _id,
            name: label,
            ...(order ? { heldOrderId: order._id } : {}),
            occupied: Boolean(order),
            totalIDR: lines.reduce((sum, l) => sum + l.qty * l.unitPriceIDR, 0),
            itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
          };
        });
      }
      default:
        // A range picked by hand gets the widest one that was recorded.
        return args.range ? this.get(name, { range: { preset: 'last30' } }) : undefined;
    }
  }

  /** The one recorded answer of a query that `derive` narrows down. */
  private wide(name: string): Any {
    const key = Object.keys(this.answers ?? {}).find((k) => k.startsWith(`${name} `));
    return key ? this.answers?.[key] : { page: [], rows: [] };
  }

  private readonly seen = new Map<string, { from: DemoAnswers; value: Any }>();

  /** The same object until something changes, as the app's hooks expect. */
  private answer(name: string, args: Args): Any {
    if (!this.answers) return undefined;
    const key = demoKey(name, args);
    const seen = this.seen.get(key);
    if (seen && seen.from === this.answers) return seen.value;
    const derived = name === 'tables:floor' ? undefined : this.answers[key];
    const value = derived === undefined ? this.derive(name, args) : derived;
    if (value === undefined && import.meta.env.DEV) console.warn('[demo] not recorded', key);
    this.seen.set(key, { from: this.answers, value });
    return value;
  }

  private newId(kind: string) {
    this.made += 1;
    return `demo${kind}${Date.now().toString(36)}${this.made}`;
  }

  /** Rings up a sale with the backend's own arithmetic. */
  private sell(args: Args, method: string): Any {
    const menu = this.get('menu/items:listForSale') as Any[];
    const lines = args.lines.map((line: Any) => {
      const row = menu.find((r) => r.item._id === line.menuItemId);
      const variant = row.variants.find((v: Any) => v._id === line.variantId);
      const modifiersSnapshot = row.attachedGroups.flatMap((group: Any) =>
        group.options
          .filter((o: Any) => line.modifierOptionIds.includes(o._id))
          .map((o: Any) => ({
            groupName: group.group.name,
            optionName: o.name,
            priceAdjustmentIDR: o.priceAdjustmentIDR,
          }))
      );
      const unitPriceIDR = modifiersSnapshot.reduce(
        (sum: number, m: Any) => sum + m.priceAdjustmentIDR,
        (variant ?? row.item).priceIDR
      );
      return {
        menuItemId: row.item._id,
        categoryId: row.item.categoryId,
        nameSnapshot: row.item.name,
        ...(variant ? { variantId: variant._id, variantName: variant.name } : {}),
        qty: line.qty,
        unitPriceIDR,
        modifiersSnapshot,
        lineTotalIDR: line.qty * unitPriceIDR,
      };
    });
    const cafe = this.get('cafes:myCafe');
    const subtotalIDR = lines.reduce((sum: number, l: Any) => sum + l.lineTotalIDR, 0);
    const promo = (this.get('promotions:list') as Any[]).find((p) => p._id === args.promoId);
    const promoIDR = promo
      ? promoDiscountIDR(
          promo.type,
          promo.value,
          scopedSubtotalIDR(lines, promo.scope, promo.targetItemIds, promo.targetCategoryIds)
        )
      : 0;
    const manual = args.manualDiscount;
    const manualIDR = manual
      ? promoDiscountIDR(manual.type, manual.value, subtotalIDR - promoIDR)
      : 0;
    const taxRatePct = cafe.taxEnabled ? cafe.taxRatePct : 0;
    const totals = computeOrderTotals({
      subtotalIDR,
      discountIDR: promoIDR + manualIDR,
      serviceChargeEnabled: false,
      serviceChargePct: 0,
      taxEnabled: cafe.taxEnabled,
      taxRatePct,
    });
    const now = Date.now();
    const _id = this.newId('orders');
    const tenders = (args.tenders ?? [
      { method, amountIDR: totals.totalIDR, tenderedIDR: args.cashTenderedIDR },
    ]) as Any[];
    const payments = tenders.map((p) => ({
      method: p.method,
      amountIDR: p.amountIDR,
      ...(p.tenderedIDR === undefined
        ? {}
        : { cashTenderedIDR: p.tenderedIDR, changeIDR: p.tenderedIDR - p.amountIDR }),
      confirmedAt: now,
    }));
    const staff = this.get('staff:list') as Any[];
    const order = {
      _id,
      _creationTime: now,
      cafeId: cafe._id,
      shiftId: args.shiftId,
      cashierId: args.cashierId,
      cashierName: staff.find((s) => s._id === args.cashierId)?.name ?? '-',
      clientId: args.clientId ?? _id,
      lines,
      subtotalIDR,
      taxRatePct,
      taxIDR: totals.taxIDR,
      discountIDR: promoIDR + manualIDR,
      ...(promo
        ? {
            appliedPromo: {
              promoId: promo._id,
              name: promo.name,
              type: promo.type,
              value: promo.value,
            },
          }
        : {}),
      ...(manual ? { manualDiscount: manual, manualDiscountIDR: manualIDR } : {}),
      serviceChargeIDR: 0,
      serviceChargePct: 0,
      ...(args.customerId ? { customerId: args.customerId } : {}),
      totalIDR: totals.totalIDR,
      paymentMethod: method,
      paymentBreakdown: payments.map(({ method: m, amountIDR }) => ({ method: m, amountIDR })),
      paymentStatus: 'paid',
      kitchenStatus: 'new',
      ...(args.orderType ? { orderType: args.orderType } : {}),
      ...(args.tableId ? { tableId: args.tableId } : {}),
      createdAtClient: now,
      payments,
    };
    this.set('orders:getById', { id: _id }, order);
    this.set(
      'orders:refundInfo',
      { orderId: _id },
      {
        refundedIDR: 0,
        fullyRefunded: false,
        methods: payments.map((p) => p.method),
        lines: lines.map((l: Any, lineIndex: number) => ({
          lineIndex,
          nameSnapshot: l.nameSnapshot,
          qty: l.qty,
          refundedQty: 0,
          remainingQty: l.qty,
          unitRefundIDR: l.unitPriceIDR,
        })),
      }
    );
    const shift = { shiftId: args.shiftId };
    this.set('orders:listForShift', shift, [order, ...this.get('orders:listForShift', shift)]);
    const table = (this.get('tables:list') as Any[]).find((t) => t._id === args.tableId);
    this.set('kitchen:tickets', {}, [
      ...this.get('kitchen:tickets'),
      {
        _id,
        ...(args.orderType ? { orderType: args.orderType } : {}),
        kitchenStatus: 'new',
        createdAtClient: now,
        ...(table ? { tableName: table.name } : {}),
        lines: lines.map((l: Any) => ({
          nameSnapshot: l.nameSnapshot,
          qty: l.qty,
          modifiers: l.modifiersSnapshot.map((m: Any) => `${m.groupName}: ${m.optionName}`),
        })),
      },
    ]);
    const changeIDR = payments.reduce((sum, p) => sum + (p.changeIDR ?? 0), 0);
    return { orderId: _id, totalIDR: totals.totalIDR, changeIDR };
  }

  private change(name: string, args: Args): Any {
    const shiftId = this.get('shifts:current')._id;
    const held = () => this.get('heldOrders:listForShift', { shiftId }) as Any[];
    const queue = () => this.get('selfOrders:queue') as Any[];
    switch (name) {
      case 'invites:acceptPendingInvites':
        return { accepted: 0 };
      case 'cashierSessions:record':
        return this.newId('sessions');
      case 'orders:createCashSale':
        return this.sell(args, 'cash');
      case 'orders:createQrisStaticSale':
        return this.sell(args, 'qris_static');
      case 'orders:createGiftCardSale':
        return this.sell(args, 'giftcard');
      case 'orders:createSplitSale':
        return this.sell(args, 'split');
      case 'kitchen:advance':
        this.set(
          'kitchen:tickets',
          {},
          (this.get('kitchen:tickets') as Any[]).flatMap((ticket) => {
            if (ticket._id !== args.orderId) return [ticket];
            return args.status === 'done' ? [] : [{ ...ticket, kitchenStatus: args.status }];
          })
        );
        return null;
      case 'heldOrders:hold': {
        const _id = this.newId('held');
        this.set('heldOrders:listForShift', { shiftId }, [
          { ...args, _id, createdAt: Date.now() },
          ...held(),
        ]);
        return _id;
      }
      case 'heldOrders:remove':
        this.set(
          'heldOrders:listForShift',
          { shiftId },
          held().filter((h) => h._id !== args.id)
        );
        return null;
      case 'selfOrders:accept':
      case 'selfOrders:reject':
      case 'selfOrders:acceptPaid': {
        let result: Any = null;
        if (name === 'selfOrders:acceptPaid') {
          const cart = this.get('selfOrders:getForCart', { id: args.id });
          const { orderId } = this.sell(
            { ...cart, shiftId, cashierId: args.cashierId, orderType: 'dine_in' },
            'qris_dynamic'
          );
          result = { orderId };
        }
        this.set(
          'selfOrders:queue',
          {},
          queue().filter((o) => o.id !== args.id)
        );
        return result;
      }
      default:
        throw new Error(
          i18n._(
            msg`Ini kafe contoh, jadi perubahan ini tidak disimpan. Daftar gratis untuk mulai.`
          )
        );
    }
  }

  /** The assistant answers over plain HTTP, so it is met there. */
  private answerAssistant() {
    const send = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      if (!url.endsWith('/ai/stream')) return send(input, init);
      const sales = this.get('reports:overview', { range: { preset: 'last30' } });
      const best = (this.get('reports:products', { range: { preset: 'last30' } })?.items ??
        []) as Any[];
      const low = (this.get('dashboard:lowStock')?.items ?? []) as Any[];
      const money = `Rp ${Math.round(sales?.revenueIDR ?? 0).toLocaleString('id-ID')}`;
      const names = (rows: Any[]) =>
        rows
          .slice(0, 3)
          .map((r) => r.name)
          .join(', ');
      const text = i18n._(
        msg`Penjualan 30 hari terakhir ${money}. Yang paling laku: ${names(best)}. Bahan yang perlu segera diisi ulang: ${names(low)}. Jawaban ini contoh, dari data kafe contoh.`
      );
      const lines = [...text.split(/(?<= )/).map((v) => ({ t: 'delta', v })), { t: 'done' }].map(
        (event) => `${JSON.stringify(event)}\n`
      );
      return new Response(lines.join(''));
    };
  }

  override watchQuery(query: FunctionReference<'query'>, ...rest: Any[]): Any {
    const name = getFunctionName(query);
    const args = rest[0] ?? {};
    return {
      onUpdate: (tell: () => void) => {
        this.watchers.add(tell);
        return () => this.watchers.delete(tell);
      },
      localQueryResult: () => this.answer(name, args),
      journal: () => undefined,
    };
  }

  override async query(query: FunctionReference<'query'>, ...rest: Any[]): Promise<Any> {
    await this.loading;
    return this.answer(getFunctionName(query), rest[0] ?? {});
  }

  override async mutation(fn: FunctionReference<'mutation'>, ...rest: Any[]): Promise<Any> {
    await this.loading;
    const result = this.change(getFunctionName(fn), rest[0] ?? {});
    this.changed();
    return result;
  }

  override async action(fn: Any, ..._rest: Any[]): Promise<Any> {
    // Signing out starts the sample over. The page is about to go.
    if (fn === 'auth:signOut') {
      window.location.replace(demoAllows('/sale') ? '/sale' : window.location.href);
      return new Promise(() => {});
    }
    return this.change(getFunctionName(fn), {});
  }

  override setAuth(_fetch: unknown, onChange?: (isAuthenticated: boolean) => void) {
    onChange?.(true);
  }

  override clearAuth() {}

  override prewarmQuery() {}

  override connectionState(): Any {
    return {
      hasInflightRequests: false,
      isWebSocketConnected: true,
      timeOfOldestInflightRequest: null,
      hasEverConnected: true,
      connectionCount: 1,
      connectionRetries: 0,
      inflightMutations: 0,
      inflightActions: 0,
    };
  }

  override subscribeToConnectionState() {
    return () => {};
  }
}
