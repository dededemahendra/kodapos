import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import {
  requireActiveOutlet,
  requireBusinessOwner,
  requireOwned,
  tryActiveOutlet,
} from './lib/auth';
import { hashPin, verifyPin as verifyPinHash } from './lib/pin';

const permissionsValidator = v.object({
  canVoid: v.boolean(),
  canDiscount: v.boolean(),
  canManageShift: v.boolean(),
  canViewReports: v.boolean(),
  canEditMenu: v.boolean(),
});

const ALL_TRUE = {
  canVoid: true,
  canDiscount: true,
  canManageShift: true,
  canViewReports: true,
  canEditMenu: true,
};
const ALL_FALSE = {
  canVoid: false,
  canDiscount: false,
  canManageShift: false,
  canViewReports: false,
  canEditMenu: false,
};

const cafeStaffDoc = v.object({
  _id: v.id('cafeStaff'),
  _creationTime: v.number(),
  cafeId: v.id('cafes'),
  name: v.string(),
  /** Whether a PIN is set. The hash itself stays on the server. */
  hasPin: v.boolean(),
  /**
   * Only for screens left open across a release, which ask for a PIN when this
   * is truthy. Always the same marker. Safe to remove in a later release.
   */
  pinHash: v.optional(v.literal('set')),
  role: v.union(v.literal('owner'), v.literal('cashier')),
  archived: v.boolean(),
  createdAt: v.number(),
  phone: v.optional(v.string()),
  email: v.optional(v.string()),
  permissions: v.optional(permissionsValidator),
  hourlyRateIDR: v.optional(v.number()),
});

function assertName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length < 1) throw new Error('Nama staf wajib diisi.');
  if (trimmed.length > 60) throw new Error('Nama staf maksimal 60 karakter.');
  return trimmed;
}

function assertPin(pin: string): string {
  if (!/^\d{4}$/.test(pin)) throw new Error('PIN harus 4 digit angka.');
  return pin;
}

export const list = query({
  args: { includeArchived: v.optional(v.boolean()) },
  returns: v.array(cafeStaffDoc),
  handler: async (ctx, { includeArchived = false }) => {
    const { cafeId, role } = await requireActiveOutlet(ctx);
    const rows = await ctx.db
      .query('cafeStaff')
      .withIndex('by_cafe_active', (q) => q.eq('cafeId', cafeId))
      .collect();
    // What someone earns is for the owner's eyes only.
    const visible = rows.map(({ pinHash, hourlyRateIDR, ...rest }) => ({
      ...rest,
      hasPin: pinHash !== undefined,
      ...(pinHash !== undefined ? { pinHash: 'set' as const } : {}),
      ...(role === 'owner' && hourlyRateIDR !== undefined ? { hourlyRateIDR } : {}),
    }));
    return visible
      .filter((s) => includeArchived || !s.archived)
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === 'owner' ? -1 : 1;
        return a.createdAt - b.createdAt;
      });
  },
});

export const create = mutation({
  args: { name: v.string(), pin: v.string() },
  returns: v.id('cafeStaff'),
  handler: async (ctx, { name, pin }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    const cleanName = assertName(name);
    const cleanPin = assertPin(pin);
    const pinHash = await hashPin(cleanPin);
    return await ctx.db.insert('cafeStaff', {
      cafeId,
      name: cleanName,
      pinHash,
      role: 'cashier',
      archived: false,
      createdAt: Date.now(),
    });
  },
});

export const updateName = mutation({
  args: { id: v.id('cafeStaff'), name: v.string() },
  returns: v.null(),
  handler: async (ctx, { id, name }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    await requireOwned(ctx, cafeId, id, 'Staf');
    await ctx.db.patch(id, { name: assertName(name) });
    return null;
  },
});

export const archive = mutation({
  args: { id: v.id('cafeStaff') },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    const row = await requireOwned(ctx, cafeId, id, 'Staf');
    if (row.role === 'owner') {
      const owners = await ctx.db
        .query('cafeStaff')
        .withIndex('by_cafe_active', (q) => q.eq('cafeId', cafeId).eq('archived', false))
        .collect();
      const activeOwners = owners.filter((s) => s.role === 'owner');
      if (activeOwners.length <= 1) {
        throw new Error('Tidak bisa mengarsipkan pemilik terakhir.');
      }
    }
    const openShift = await ctx.db
      .query('shifts')
      .withIndex('by_cafe_status', (q) => q.eq('cafeId', cafeId).eq('status', 'open'))
      .unique();
    if (openShift && openShift.cashierId === id) {
      throw new Error('Tutup shift sebelum mengarsipkan.');
    }
    await ctx.db.patch(id, { archived: true });
    return null;
  },
});

export const verifyPin = query({
  args: { id: v.id('cafeStaff'), pin: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { id, pin }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    const row = await ctx.db.get(id);
    if (!row || row.cafeId !== cafeId || row.archived) return false;
    if (!row.pinHash) return false;
    return await verifyPinHash(pin, row.pinHash);
  },
});

export const resetPin = mutation({
  args: { id: v.id('cafeStaff'), pin: v.string() },
  returns: v.null(),
  handler: async (ctx, { id, pin }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    await requireOwned(ctx, cafeId, id, 'Staf');
    const cleanPin = assertPin(pin);
    const pinHash = await hashPin(cleanPin);
    await ctx.db.patch(id, { pinHash });
    return null;
  },
});

export const updateDetails = mutation({
  args: {
    id: v.id('cafeStaff'),
    name: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { id, name, phone, email }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    await requireOwned(ctx, cafeId, id, 'Staf');
    await ctx.db.patch(id, {
      name: assertName(name),
      phone: phone?.trim() || undefined,
      email: email?.trim() || undefined,
    });
    return null;
  },
});

export const setHourlyRate = mutation({
  args: { id: v.id('cafeStaff'), hourlyRateIDR: v.number() },
  returns: v.null(),
  handler: async (ctx, { id, hourlyRateIDR }) => {
    const { cafeId } = await requireBusinessOwner(ctx);
    await requireOwned(ctx, cafeId, id, 'Kasir');
    if (!Number.isInteger(hourlyRateIDR) || hourlyRateIDR < 0) {
      throw new Error('Tarif tidak valid.');
    }
    await ctx.db.patch(id, { hourlyRateIDR });
    return null;
  },
});

export const setPermissions = mutation({
  args: {
    id: v.id('cafeStaff'),
    permissions: permissionsValidator,
  },
  returns: v.null(),
  handler: async (ctx, { id, permissions }) => {
    const { cafeId } = await requireActiveOutlet(ctx);
    await requireOwned(ctx, cafeId, id, 'Staf');
    await ctx.db.patch(id, { permissions });
    return null;
  },
});

export const permissionsFor = query({
  args: { cashierId: v.id('cafeStaff') },
  // Nullable: a persisted active cashier that doesn't belong to the active
  // outlet (e.g. after switching/creating an outlet) resolves to null rather
  // than throwing. This query feeds an app-wide hook, so a throw would crash
  // the whole app instead of degrading gracefully.
  returns: v.union(
    v.object({
      role: v.union(v.literal('owner'), v.literal('cashier')),
      permissions: permissionsValidator,
    }),
    v.null()
  ),
  handler: async (ctx, { cashierId }) => {
    // Non-throwing: a signed-in user with no outlet yet (e.g. mid-onboarding)
    // resolves to null instead of crashing this app-wide hook.
    const outlet = await tryActiveOutlet(ctx);
    if (!outlet) return null;
    const staff = await ctx.db.get(cashierId);
    if (!staff || staff.cafeId !== outlet.cafeId) return null;
    return {
      role: staff.role,
      permissions:
        staff.role === 'owner' ? ALL_TRUE : { ...ALL_FALSE, ...(staff.permissions ?? {}) },
    };
  },
});
