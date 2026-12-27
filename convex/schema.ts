import { authTables } from '@convex-dev/auth/server';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { manualDiscountValidator } from './lib/discount';
import { expenseCategoryValidator } from './lib/expense';
import { heldLineValidator, heldPromoValidator } from './lib/heldOrder';
import { orderTypeValidator } from './lib/orderType';
import { weatherConditionV, weatherSignalV } from './lib/weather';

export default defineSchema({
  ...authTables,

  // Override the Convex Auth `users` table to add platform-admin + deactivation
  // flags (operator-only /admin surface). Mirrors the default authTables.users
  // shape + indexes verbatim (email/phone are required by @convex-dev/auth) so
  // auth flows keep working; only the last two fields are new. Must come AFTER
  // `...authTables` to override it.
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    isPlatformAdmin: v.optional(v.boolean()),
    deactivatedAt: v.optional(v.number()),
  })
    .index('email', ['email'])
    .index('phone', ['phone']),

  // Server-side issuance rate limit for emailed OTP / password-reset codes.
  // Keyed by a per-provider identifier (e.g. `otp:email` / `reset:email`) so the
  // two flows don't share a bucket. A fixed 10-minute window caps issuance and
  // blunts the client-cooldown bypass (the client gate is trivially evaded).
  otpRateLimit: defineTable({
    identifier: v.string(),
    windowStart: v.number(),
    count: v.number(),
  })
    .index('by_identifier', ['identifier'])
    .index('by_window', ['windowStart']),

  // Product news sign-ups from the public pages. Not tied to any cafe or user.
  newsletterSubscribers: defineTable({
    email: v.string(),
    locale: v.union(v.literal('id'), v.literal('en')),
  }).index('by_email', ['email']),

  cafes: defineTable({
    name: v.string(),
    ownerUserId: v.id('users'),
    businessId: v.optional(v.id('businesses')),
    createdAt: v.number(),
    // Profile (added in Phase 1 · Slice 1). Optional in schema for
    // backward compatibility with existing rows; required when written
    // via cafes.updateProfile.
    phone: v.optional(v.string()),
    addressLine: v.optional(v.string()),
    timezone: v.optional(v.string()),
    taxRatePct: v.optional(v.number()),
    taxEnabled: v.optional(v.boolean()),
    setupCompletedAt: v.optional(v.number()),
    // When the owner accepted Terms & Privacy during onboarding (passwordless
    // flow). Optional for backward compatibility with pre-existing cafes.
    ownerTermsAcceptedAt: v.optional(v.number()),
    businessType: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    email: v.optional(v.string()),
    instagram: v.optional(v.string()),
    city: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    logoStorageId: v.optional(v.id('_storage')),
    // Renames the built-in "Standard" tier in the register picker. An owner who
    // thinks of their menu prices as the local prices sets this to "Lokal".
    standardPriceLabel: v.optional(v.string()),
    operatingHours: v.optional(
      v.array(
        v.object({
          day: v.number(), // 0=Mon .. 6=Sun
          open: v.boolean(),
          openTime: v.string(), // 'HH:MM'
          closeTime: v.string(),
        })
      )
    ),
  })
    .index('by_owner', ['ownerUserId'])
    .index('by_business', ['businessId']),

  // Multi-outlet v1 (Phase 1). A "business" groups one or more cafes
  // (outlets) under a single owner. Membership + active-outlet tables
  // back the active-outlet resolution introduced in later phases.
  businesses: defineTable({
    name: v.string(),
    ownerUserId: v.id('users'),
    createdAt: v.number(),
    // Set by a platform operator (admin.setBusinessSuspended) to lock the whole
    // tenant out of every outlet. Enforced by default in resolveOutletAccess
    // (so every authenticated access path honors it) and, for the unauthenticated
    // QR self-order surface, in convex/public.ts. Admin inspection queries pass
    // { includeSuspended: true } to keep reporting true access health.
    suspendedAt: v.optional(v.number()),
  }).index('by_owner', ['ownerUserId']),

  businessMembers: defineTable({
    businessId: v.id('businesses'),
    userId: v.id('users'),
    role: v.union(v.literal('owner'), v.literal('manager')),
    createdAt: v.number(),
  })
    .index('by_business', ['businessId'])
    .index('by_user', ['userId']),

  businessInvites: defineTable({
    businessId: v.id('businesses'),
    email: v.string(),
    role: v.literal('manager'),
    cafeIds: v.array(v.id('cafes')),
    createdAt: v.number(),
  })
    .index('by_email', ['email'])
    .index('by_business', ['businessId']),

  memberOutletAccess: defineTable({
    businessMemberId: v.id('businessMembers'),
    cafeId: v.id('cafes'),
    createdAt: v.number(),
  })
    .index('by_member', ['businessMemberId'])
    .index('by_cafe', ['cafeId']),

  activeOutlet: defineTable({
    userId: v.id('users'),
    cafeId: v.id('cafes'),
    updatedAt: v.number(),
  }).index('by_user', ['userId']),

  // Append-only trail of platform-operator actions (deactivate/reactivate a
  // user, grant/revoke admin, repair outlet access, suspend/reactivate a
  // business). Written by the admin.* mutations, read by admin.listAuditLog.
  // `action` is an open string (e.g. 'user.deactivate') kept append-friendly;
  // `summary` is the English human-readable line rendered in the UI.
  adminAuditLog: defineTable({
    actorUserId: v.id('users'),
    action: v.string(),
    targetUserId: v.optional(v.id('users')),
    targetBusinessId: v.optional(v.id('businesses')),
    summary: v.string(),
    createdAt: v.number(),
  }).index('by_created', ['createdAt']),

  categories: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    position: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_cafe_active', ['cafeId', 'archived', 'position']),

  menuItems: defineTable({
    cafeId: v.id('cafes'),
    categoryId: v.id('categories'),
    name: v.string(),
    priceIDR: v.number(),
    isActive: v.boolean(),
    archived: v.boolean(),
    soldOut: v.optional(v.boolean()),
    position: v.number(),
    createdAt: v.number(),
    imageStorageId: v.optional(v.id('_storage')),
    barcode: v.optional(v.string()),
  })
    .index('by_cafe_category', ['cafeId', 'categoryId', 'archived', 'position'])
    .index('by_cafe_active', ['cafeId', 'archived', 'isActive'])
    .index('by_cafe_barcode', ['cafeId', 'barcode']),

  modifierGroups: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    required: v.boolean(),
    minSelect: v.number(),
    maxSelect: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_cafe_active', ['cafeId', 'archived']),

  modifierOptions: defineTable({
    cafeId: v.id('cafes'),
    groupId: v.id('modifierGroups'),
    name: v.string(),
    priceAdjustmentIDR: v.number(),
    position: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_group_active', ['groupId', 'archived', 'position']),

  menuItemModifierGroups: defineTable({
    cafeId: v.id('cafes'),
    menuItemId: v.id('menuItems'),
    modifierGroupId: v.id('modifierGroups'),
    position: v.number(),
  })
    .index('by_item', ['menuItemId', 'position'])
    .index('by_group', ['modifierGroupId']),

  // Item variants (e.g. Size S/M/L) — each carries an absolute price that
  // REPLACES the item's base price for the line (modifiers still stack on top).
  // Variants share the item's recipe. Mirrors the modifier-option child pattern.
  menuItemVariants: defineTable({
    cafeId: v.id('cafes'),
    menuItemId: v.id('menuItems'),
    name: v.string(), // "S" / "M" / "L"
    priceIDR: v.number(), // absolute price for this variant
    position: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
    barcode: v.optional(v.string()),
  })
    .index('by_item_active', ['menuItemId', 'archived', 'position'])
    .index('by_cafe_item', ['cafeId', 'menuItemId'])
    .index('by_cafe_barcode', ['cafeId', 'barcode']),

  // Owner-named price tiers, e.g. "Turis" or "Member". Deliberately NOT seeded
  // with a default row: "Standard" is the ABSENCE of a category, meaning the
  // prices already on menuItems / menuItemVariants / modifierOptions. A default
  // row would carry an invariant nothing can enforce, that it must never own
  // override rows, because its prices live on the parent records instead.
  priceCategories: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    position: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_cafe_and_active', ['cafeId', 'archived', 'position']),

  // Sparse: one row per thing a category actually reprices. No row means the
  // target's own price applies, so adding a category never leaves a menu
  // half-priced and a missing override charges the standard price rather than
  // zero. priceIDR is ABSOLUTE and replaces the target's price, including for
  // modifiers, where it replaces priceAdjustmentIDR.
  priceOverrides: defineTable({
    cafeId: v.id('cafes'),
    priceCategoryId: v.id('priceCategories'),
    targetKind: v.union(v.literal('item'), v.literal('variant'), v.literal('modifier')),
    targetId: v.union(v.id('menuItems'), v.id('menuItemVariants'), v.id('modifierOptions')),
    priceIDR: v.number(),
    createdAt: v.number(),
  })
    .index('by_cafe_and_category', ['cafeId', 'priceCategoryId'])
    .index('by_category_and_kind_and_target', ['priceCategoryId', 'targetKind', 'targetId']),

  cafeStaff: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    pinHash: v.optional(v.string()),
    role: v.union(v.literal('owner'), v.literal('cashier')),
    archived: v.boolean(),
    createdAt: v.number(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    permissions: v.optional(
      v.object({
        canVoid: v.boolean(),
        canDiscount: v.boolean(),
        canManageShift: v.boolean(),
        canViewReports: v.boolean(),
        canEditMenu: v.boolean(),
      })
    ),
    hourlyRateIDR: v.optional(v.number()),
  }).index('by_cafe_active', ['cafeId', 'archived']),

  scheduledShifts: defineTable({
    cafeId: v.id('cafes'),
    staffId: v.id('cafeStaff'),
    date: v.string(), // 'YYYY-MM-DD'
    startTime: v.string(), // 'HH:MM'
    endTime: v.string(), // 'HH:MM'
    note: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_cafe_date', ['cafeId', 'date']),

  cafeSettings: defineTable({
    cafeId: v.id('cafes'),

    payment: v.optional(
      v.object({
        methods: v.object({
          cash: v.boolean(),
          qrisStatic: v.boolean(),
          qrisDynamic: v.boolean(),
          card: v.boolean(),
          ewallet: v.boolean(),
          transfer: v.boolean(),
        }),
        defaultMethod: v.union(
          v.literal('cash'),
          v.literal('qris_static'),
          v.literal('qris_dynamic'),
          v.literal('card'),
          v.literal('ewallet'),
          v.literal('transfer')
        ),
        cashRounding: v.union(
          v.literal('none'),
          v.literal('nearest_100'),
          v.literal('nearest_500'),
          v.literal('nearest_1000')
        ),
        quickCashButtons: v.array(v.number()),
        serviceChargeEnabled: v.boolean(),
        serviceChargePct: v.number(),
        serviceChargeName: v.string(),
        qrisMerchantName: v.optional(v.string()),
        qrisNmid: v.optional(v.string()),
        qrisImageStorageId: v.optional(v.id('_storage')),
      })
    ),

    receipt: v.optional(
      v.object({
        headerText: v.optional(v.string()),
        footerText: v.optional(v.string()),
        orderNumberPrefix: v.optional(v.string()),
        showLogo: v.boolean(),
        showAddress: v.boolean(),
        showPhone: v.boolean(),
        showCashier: v.boolean(),
        showOrderNumber: v.boolean(),
        showItemModifiers: v.boolean(),
        showTaxBreakdown: v.boolean(),
        paperSize: v.union(v.literal('58mm'), v.literal('80mm')),
        fontSize: v.union(v.literal('small'), v.literal('normal'), v.literal('large')),
        autoPrint: v.boolean(),
        printCopies: v.number(),
        printerType: v.union(v.literal('bluetooth'), v.literal('usb'), v.literal('network')),
        openDrawer: v.boolean(),
      })
    ),

    integrations: v.optional(
      v.array(
        v.object({
          key: v.string(),
          connected: v.boolean(),
          connectedAt: v.optional(v.number()),
          config: v.optional(v.any()),
        })
      )
    ),

    loyalty: v.optional(
      v.object({
        enabled: v.boolean(),
        earnRatePerIDR: v.number(),
        redeemBlockPoints: v.number(),
        redeemBlockIDR: v.number(),
        tiers: v.optional(
          v.array(
            v.object({
              name: v.string(),
              minSpendIDR: v.number(),
              earnMultiplier: v.number(),
            })
          )
        ),
      })
    ),

    notifications: v.optional(
      v.object({
        summaryEmail: v.optional(v.string()),
        emailSummaryOnClose: v.boolean(),
        emailLowStockDaily: v.optional(v.boolean()),
      })
    ),

    taxName: v.optional(v.string()),
    taxInclusive: v.optional(v.boolean()),
    npwp: v.optional(v.string()),

    updatedAt: v.number(),
  }).index('by_cafe', ['cafeId']),

  shifts: defineTable({
    cafeId: v.id('cafes'),
    cashierId: v.id('cafeStaff'),
    openedAt: v.number(),
    // Close-time fields. Optional because they are populated by
    // shifts.close (and Slice 5 will fill expectedCash/variance when
    // payments land); null/undefined while status === 'open'.
    closedAt: v.optional(v.number()),
    openingFloatIDR: v.number(),
    expectedCashIDR: v.optional(v.number()),
    countedCashIDR: v.optional(v.number()),
    varianceIDR: v.optional(v.number()),
    /**
     * Cash the till took for sales still sitting in the device outbox when the
     * shift was closed, in IDR. Declared by the closing client (only the device
     * can see its own outbox) and folded into `expectedCashIDR` above, so the
     * drawer count reconciles to zero at close instead of reading as an
     * overage. Read paths subtract whatever has since replayed — see
     * `shiftCashBreakdown` in convex/shifts.ts.
     */
    queuedCashIDR: v.optional(v.number()),
    status: v.union(v.literal('open'), v.literal('closed')),
  })
    .index('by_cafe_status', ['cafeId', 'status'])
    .index('by_cafe_opened', ['cafeId', 'openedAt']),

  cashierSessions: defineTable({
    cafeId: v.id('cafes'),
    cashierId: v.id('cafeStaff'),
    shiftId: v.optional(v.id('shifts')),
    type: v.union(v.literal('login'), v.literal('switch'), v.literal('logout')),
    at: v.number(),
  }).index('by_shift', ['shiftId']),

  timeClock: defineTable({
    cafeId: v.id('cafes'),
    cashierId: v.id('cafeStaff'),
    clockInAt: v.number(),
    clockOutAt: v.optional(v.number()), // unset == currently clocked in
  })
    .index('by_cafe_clockin', ['cafeId', 'clockInAt'])
    .index('by_cafe_cashier', ['cafeId', 'cashierId']),

  cashMovements: defineTable({
    cafeId: v.id('cafes'),
    shiftId: v.id('shifts'),
    cashierId: v.id('cafeStaff'),
    direction: v.union(v.literal('in'), v.literal('out')),
    amountIDR: v.number(),
    note: v.optional(v.string()),
    at: v.number(),
  }).index('by_shift', ['shiftId']),

  tables: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    sortOrder: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
    // Unguessable per-table capability token for the public QR self-order URL
    // (`/order/{qrToken}`). Assigned lazily on first QR view (tables.ensureQrToken).
    qrToken: v.optional(v.string()),
  })
    .index('by_cafe', ['cafeId'])
    .index('by_qr_token', ['qrToken']),

  // Public QR self-order intake. A customer scans a table QR → submits a cart on
  // the unauthenticated `/order/{qrToken}` page → a row lands here `status:'new'`
  // for staff to Accept (into the register) or Reject. All money/stock/kitchen
  // stay on the authenticated path; this table only holds the request + its
  // server-computed price snapshot (the client never sends amounts).
  selfOrders: defineTable({
    cafeId: v.id('cafes'),
    tableId: v.optional(v.id('tables')),
    tableName: v.optional(v.string()), // snapshot for the staff queue
    status: v.union(v.literal('new'), v.literal('accepted'), v.literal('rejected')),
    clientId: v.string(), // idempotency (browser UUID)
    customerNote: v.optional(v.string()),
    lines: v.array(
      v.object({
        menuItemId: v.id('menuItems'),
        nameSnapshot: v.string(),
        qty: v.number(),
        unitPriceIDR: v.number(), // base + modifier adjustments, SERVER-computed
        variantId: v.optional(v.id('menuItemVariants')),
        variantName: v.optional(v.string()),
        modifierOptionIds: v.array(v.id('modifierOptions')),
        modifierLabels: v.array(v.string()),
      })
    ),
    subtotalIDR: v.number(), // server-computed snapshot
    createdAt: v.number(),
    acceptedAt: v.optional(v.number()),
    // Pay-now (QRIS-dynamic on the public surface). All optional so pay-at-counter
    // self-orders carry none of these. The charge amount + status are SERVER-owned;
    // the client never sends a price. providerRef round-trips through the webhook.
    paymentMode: v.optional(v.union(v.literal('counter'), v.literal('qris'))),
    paymentStatus: v.optional(
      v.union(v.literal('unpaid'), v.literal('awaiting'), v.literal('paid'))
    ),
    totalIDR: v.optional(v.number()), // true total (subtotal + SC + tax), server-computed
    providerRef: v.optional(v.string()),
    qrString: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    paidAmountIDR: v.optional(v.number()),
    acceptedOrderId: v.optional(v.id('orders')),
  })
    .index('by_cafe_clientId', ['cafeId', 'clientId'])
    .index('by_cafe_status', ['cafeId', 'status'])
    .index('by_cafe_created', ['cafeId', 'createdAt'])
    .index('by_provider_ref', ['providerRef']),

  heldOrders: defineTable({
    cafeId: v.id('cafes'),
    shiftId: v.id('shifts'),
    cashierId: v.id('cafeStaff'),
    tableId: v.optional(v.id('tables')),
    label: v.string(),
    orderType: orderTypeValidator,
    lines: v.array(heldLineValidator),
    promo: v.optional(heldPromoValidator),
    createdAt: v.number(),
  })
    .index('by_shift', ['shiftId'])
    .index('by_cafe', ['cafeId'])
    .index('by_table', ['tableId']),

  orders: defineTable({
    cafeId: v.id('cafes'),
    shiftId: v.id('shifts'),
    cashierId: v.id('cafeStaff'),
    clientId: v.string(),
    lines: v.array(
      v.object({
        menuItemId: v.id('menuItems'),
        nameSnapshot: v.string(),
        qty: v.number(),
        unitPriceIDR: v.number(),
        modifiersSnapshot: v.array(
          v.object({
            groupName: v.string(),
            optionName: v.string(),
            priceAdjustmentIDR: v.number(),
          })
        ),
        lineTotalIDR: v.number(),
        // Variant snapshot frozen at sale time. Optional: omitted for variant-less
        // lines (back-compat with orders rung before variants existed).
        variantId: v.optional(v.id('menuItemVariants')),
        variantName: v.optional(v.string()),
        // Recipe frozen at sale time so retroactive recipe edits don't rewrite
        // history. Optional for backward compat with Slice 3 orders inserted
        // before this field existed. Going forward, every createCashSale writes
        // it — [] for items without a recipe.
        recipeSnapshot: v.optional(
          v.array(
            v.object({
              ingredientId: v.id('ingredients'),
              qty: v.number(),
              wastageFactor: v.number(),
            })
          )
        ),
      })
    ),
    subtotalIDR: v.number(),
    taxRatePct: v.number(),
    taxIDR: v.number(),
    discountIDR: v.number(),
    // Promo snapshot frozen at sale time (5b). Optional: omitted when no promo
    // applied, and absent on pre-5b orders. Mirrors the lines/service-charge
    // snapshots so history + receipts survive later promo edits/archival.
    appliedPromo: v.optional(
      v.object({
        promoId: v.id('promotions'),
        name: v.string(),
        type: v.union(v.literal('percent'), v.literal('fixed')),
        value: v.number(),
        // Discount scope snapshot. Optional for back-compat with pre-scope
        // orders; buildOrder always writes it going forward ('order' default).
        scope: v.optional(v.union(v.literal('order'), v.literal('item'), v.literal('category'))),
        // Target snapshot so audit/refund can reconstruct the scoped subtotal.
        // Optional: present only for item/category-scoped promos.
        targetItemIds: v.optional(v.array(v.id('menuItems'))),
        targetCategoryIds: v.optional(v.array(v.id('categories'))),
      })
    ),
    // Service charge (added in the service-charge slice). Optional for
    // backward-compat with orders created before it existed; createCashSale
    // always writes them going forward (serviceChargeIDR 0 when disabled).
    serviceChargeIDR: v.optional(v.number()),
    serviceChargePct: v.optional(v.number()),
    serviceChargeName: v.optional(v.string()),
    // Ad-hoc manager order-level discount (manual-discount slice). Applied to the
    // post-promo base and folded into discountIDR; manualDiscountIDR stored
    // separately so the receipt can attribute each source. Both optional for
    // back-compat with orders created before this slice.
    manualDiscountIDR: v.optional(v.number()),
    manualDiscount: v.optional(manualDiscountValidator),
    customerId: v.optional(v.id('customers')),
    pointsRedeemed: v.optional(v.number()),
    pointsRedeemedIDR: v.optional(v.number()),
    pointsEarned: v.optional(v.number()),
    totalIDR: v.number(),
    paymentMethod: v.union(
      v.literal('cash'),
      v.literal('qris_static'),
      v.literal('qris_dynamic'),
      v.literal('giftcard'),
      v.literal('split')
    ),
    // Per-method amounts collected for the order (split + accounting source of
    // truth). buildOrder writes it for every new order: single-method = one entry
    // [{ method, totalIDR }]; split = N entries. Optional for back-compat with
    // pre-breakdown orders (helper falls back to the headline paymentMethod).
    paymentBreakdown: v.optional(
      v.array(
        v.object({
          method: v.union(
            v.literal('cash'),
            v.literal('qris_static'),
            v.literal('qris_dynamic'),
            v.literal('giftcard')
          ),
          amountIDR: v.number(),
        })
      )
    ),
    orderType: v.optional(orderTypeValidator),
    // The table this order was rung for (dine-in). Optional: only set when paying
    // a table order (threaded via saleArgs/buildOrder); legacy/non-table orders omit it.
    tableId: v.optional(v.id('tables')),
    // Kitchen ticket lifecycle. Set to 'new' when the order settles to paid (in
    // settleSale); the kitchen advances it 'ready' → 'done'. Optional: legacy/
    // already-paid orders have no kitchenStatus and never appear on the board.
    kitchenStatus: v.optional(v.union(v.literal('new'), v.literal('ready'), v.literal('done'))),
    // 'pending' + 'void' reserved for Slice 5 (QRIS + voids); cash always inserts 'paid'.
    paymentStatus: v.union(v.literal('pending'), v.literal('paid'), v.literal('void')),
    voidedAt: v.optional(v.number()),
    voidReason: v.optional(v.string()),
    voidedByCashierId: v.optional(v.id('cafeStaff')),
    // Materialized cumulative refunded total (refunds slice). Optional for
    // back-compat with orders created before refunds existed; the per-line
    // refunded qty is derived by scanning refunds.by_order. paymentStatus stays
    // 'paid' on a refunded order — refunds live in their own ledger.
    refundedIDR: v.optional(v.number()),
    createdAtClient: v.number(),
    // Set by server at insert time today; optional reserved for Phase 2 offline-first when the client may persist an order before the backend confirms sync.
    syncedAt: v.optional(v.number()),
    // Snapshot, not just a reference: renaming "Turis" to "Tourist" next month
    // must not change what last month's receipts say. Absent means the standard
    // price was used. The id is kept alongside for reporting joins.
    priceCategoryId: v.optional(v.id('priceCategories')),
    priceCategoryName: v.optional(v.string()),
  })
    .index('by_cafe_clientId', ['cafeId', 'clientId'])
    .index('by_shift', ['shiftId'])
    .index('by_cafe_created', ['cafeId', 'createdAtClient'])
    .index('by_cafe_kitchen', ['cafeId', 'kitchenStatus']),

  payments: defineTable({
    cafeId: v.id('cafes'),
    orderId: v.id('orders'),
    method: v.union(
      v.literal('cash'),
      v.literal('qris_static'),
      v.literal('qris_dynamic'),
      v.literal('giftcard')
    ),
    amountIDR: v.number(),
    // Set on a giftcard payment row so a void can refund the right card.
    giftCardId: v.optional(v.id('giftCards')),
    cashTenderedIDR: v.optional(v.number()),
    changeIDR: v.optional(v.number()),
    providerRef: v.optional(v.string()),
    providerStatus: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    // Set on insert for cash; optional reserved for Slice 5 QRIS dynamic where the row exists in 'pending' state until the provider webhook fires.
    confirmedAt: v.optional(v.number()),
  })
    .index('by_order', ['orderId'])
    .index('by_cafe_method_confirmed', ['cafeId', 'method', 'confirmedAt'])
    .index('by_provider_ref', ['providerRef'])
    .index('by_method_provider_status', ['method', 'providerStatus']),

  // One row per replayed offline sale whose recorded values differ from what
  // current server state would have produced. The sale still posts — the cash
  // is in the drawer — so this is the owner's record of what drifted.
  saleReconciliations: defineTable({
    cafeId: v.id('cafes'),
    orderId: v.id('orders'),
    clientId: v.string(),
    kind: v.union(
      v.literal('price_drift'),
      v.literal('item_unavailable'),
      v.literal('promo_archived'),
      v.literal('negative_stock'),
      // A modifier group's min/max selection rule moved during the outage, so
      // the rung line no longer satisfies it.
      v.literal('modifier_rule_changed'),
      // The payment method the sale was rung with was switched off during the
      // outage. The cash is still in the drawer, so the sale posts anyway.
      v.literal('payment_method_disabled'),
      // Posted into a shift that had already closed — the ordinary replay case,
      // and the one whose cash impact is otherwise invisible: the shift's
      // counted/expected cash was reconciled before this sale arrived.
      v.literal('shift_closed'),
      // The cashier who rang the sale was archived during the outage.
      v.literal('cashier_archived'),
      // The price tier the sale was rung under was archived during the outage.
      v.literal('price_category_archived')
    ),
    /** The line total the till charged, in IDR. Set for price_drift only. */
    rungIDR: v.optional(v.number()),
    /** Current unit price x rung qty, in IDR. price_drift only. */
    currentIDR: v.optional(v.number()),
    /** Human-readable detail, e.g. the item name that was unavailable. */
    detail: v.optional(v.string()),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
  })
    .index('by_cafe', ['cafeId'])
    // Reading only the `shift_closed` rows keeps shifts.lateOrderIdsFor off the
    // rest of the table. These rows are flagged resolved, never deleted, so an
    // unindexed by_cafe scan grew monotonically for the life of the outlet and
    // would eventually trip the per-query read limit — taking the shift-history
    // page down with it.
    .index('by_cafe_kind', ['cafeId', 'kind']),

  ingredients: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    canonicalUnit: v.union(v.literal('g'), v.literal('ml'), v.literal('piece')),
    reorderThreshold: v.number(),
    lastCostPerUnitIDR: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
    barcode: v.optional(v.string()),
  })
    .index('by_cafe_active', ['cafeId', 'archived'])
    .index('by_cafe_name', ['cafeId', 'name'])
    .index('by_cafe_barcode', ['cafeId', 'barcode']),

  recipes: defineTable({
    cafeId: v.id('cafes'),
    menuItemId: v.id('menuItems'),
    lines: v.array(
      v.object({
        ingredientId: v.id('ingredients'),
        qty: v.number(),
        wastageFactor: v.number(),
      })
    ),
    updatedAt: v.number(),
  }).index('by_cafe_item', ['cafeId', 'menuItemId']),

  promotions: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    type: v.union(v.literal('percent'), v.literal('fixed')),
    value: v.number(),
    // Optional coupon code (stored UPPERCASE, unique per cafe). Absent = no code.
    code: v.optional(v.string()),
    // Discount scope. Absent = 'order' (whole-order, back-compat with pre-scope
    // promos). 'item'/'category' discount only the matching lines' subtotal.
    scope: v.optional(v.union(v.literal('order'), v.literal('item'), v.literal('category'))),
    targetItemIds: v.optional(v.array(v.id('menuItems'))),
    targetCategoryIds: v.optional(v.array(v.id('categories'))),
    archived: v.boolean(),
    createdAt: v.number(),
  })
    .index('by_cafe_active', ['cafeId', 'archived'])
    .index('by_cafe_code', ['cafeId', 'code']),

  suppliers: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    phone: v.string(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_cafe_active', ['cafeId', 'archived']),

  customers: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    phone: v.string(),
    note: v.optional(v.string()),
    pointsBalance: v.number(),
    visitCount: v.number(),
    totalSpentIDR: v.number(),
    lastVisitAt: v.optional(v.number()),
    archived: v.boolean(),
    createdAt: v.number(),
  })
    .index('by_cafe_phone', ['cafeId', 'phone'])
    .index('by_cafe_active', ['cafeId', 'archived']),

  reservations: defineTable({
    cafeId: v.id('cafes'),
    tableId: v.optional(v.id('tables')), // optional — book without assigning a table
    customerId: v.optional(v.id('customers')), // optional link to the customer book
    customerName: v.string(), // snapshot / freeform name
    phone: v.optional(v.string()),
    partySize: v.number(),
    at: v.number(), // reservation datetime (ms, in the café tz)
    durationMin: v.number(), // default 90
    status: v.union(
      v.literal('booked'),
      v.literal('seated'),
      v.literal('completed'),
      v.literal('cancelled'),
      v.literal('no_show')
    ),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index('by_cafe_at', ['cafeId', 'at'])
    .index('by_cafe_status', ['cafeId', 'status']),

  loyaltyRewards: defineTable({
    cafeId: v.id('cafes'),
    name: v.string(),
    pointsCost: v.number(),
    discountIDR: v.number(),
    archived: v.boolean(),
    createdAt: v.number(),
  }).index('by_cafe_active', ['cafeId', 'archived']),

  loyaltyTransactions: defineTable({
    cafeId: v.id('cafes'),
    customerId: v.id('customers'),
    orderId: v.optional(v.id('orders')),
    type: v.union(v.literal('earn'), v.literal('redeem'), v.literal('adjust')),
    points: v.number(),
    note: v.optional(v.string()),
    at: v.number(),
  }).index('by_customer_at', ['customerId', 'at']),

  giftCards: defineTable({
    cafeId: v.id('cafes'),
    code: v.string(), // unique per cafe, stored UPPERCASED
    balanceIDR: v.number(), // current redeemable balance (mutable, like customer.pointsBalance)
    status: v.union(v.literal('active'), v.literal('archived')),
    createdAt: v.number(),
  })
    .index('by_cafe_code', ['cafeId', 'code'])
    .index('by_cafe_status', ['cafeId', 'status']),

  giftCardTransactions: defineTable({
    // audit ledger; the stored balanceIDR is the source of truth, this is the audit trail
    cafeId: v.id('cafes'),
    giftCardId: v.id('giftCards'),
    type: v.union(v.literal('issue'), v.literal('topup'), v.literal('redeem'), v.literal('refund')),
    amountIDR: v.number(), // signed delta (+issue/+topup/+refund, −redeem)
    orderId: v.optional(v.id('orders')),
    at: v.number(),
  }).index('by_card_at', ['giftCardId', 'at']),

  // Full + partial refunds against a paid order — a dated ledger event that
  // restocks returned items, pro-rates loyalty, reverses gift-card/cash, and
  // nets out of the money-truth reports. paymentStatus on the order is unchanged.
  refunds: defineTable({
    cafeId: v.id('cafes'),
    orderId: v.id('orders'),
    shiftId: v.id('shifts'), // the shift the refund is processed in
    cashierId: v.id('cafeStaff'), // who processed it
    clientId: v.string(), // idempotency key
    method: v.union(
      v.literal('cash'),
      v.literal('qris_static'),
      v.literal('qris_dynamic'),
      v.literal('giftcard')
    ), // tender refunded to
    amountIDR: v.number(), // total refunded this transaction
    lines: v.array(
      v.object({
        lineIndex: v.number(), // index into order.lines
        nameSnapshot: v.string(),
        qty: v.number(), // qty refunded in this transaction
        lineRefundIDR: v.number(),
      })
    ),
    reason: v.optional(v.string()),
    at: v.number(),
  })
    .index('by_cafe_clientId', ['cafeId', 'clientId'])
    .index('by_order', ['orderId'])
    .index('by_cafe_at', ['cafeId', 'at'])
    .index('by_shift', ['shiftId']),

  purchases: defineTable({
    cafeId: v.id('cafes'),
    supplierName: v.optional(v.string()),
    at: v.number(),
    lines: v.array(
      v.object({
        ingredientId: v.id('ingredients'),
        qty: v.number(),
        unitCostIDR: v.number(),
      })
    ),
    totalIDR: v.number(),
    createdAt: v.number(),
  }).index('by_cafe_at', ['cafeId', 'at']),

  purchaseOrders: defineTable({
    cafeId: v.id('cafes'),
    supplierId: v.optional(v.id('suppliers')),
    supplierName: v.optional(v.string()), // snapshot for display
    status: v.union(
      v.literal('open'),
      v.literal('partial'),
      v.literal('received'),
      v.literal('cancelled')
    ),
    lines: v.array(
      v.object({
        ingredientId: v.id('ingredients'),
        orderedQty: v.number(),
        receivedQty: v.number(), // accumulates on receive (starts 0)
        unitCostIDR: v.number(),
      })
    ),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index('by_cafe_status', ['cafeId', 'status'])
    .index('by_cafe_created', ['cafeId', 'createdAt']),

  forecasts: defineTable({
    cafeId: v.id('cafes'),
    generatedAt: v.number(),
    method: v.literal('rule_v1'),
    status: v.union(v.literal('learning'), v.literal('ready')),
    daysCollected: v.optional(v.number()),
    etaDateKey: v.optional(v.string()),
    forDateKey: v.optional(v.string()),
    lines: v.optional(
      v.array(
        v.object({
          menuItemId: v.id('menuItems'),
          name: v.string(),
          tomorrowQty: v.number(),
          sevenDayQty: v.number(),
          confidence: v.union(v.literal('low'), v.literal('med'), v.literal('high')),
          drivers: v.array(
            v.union(
              v.object({
                code: v.union(v.literal('dow_busy'), v.literal('dow_quiet')),
                pct: v.number(),
                dow: v.number(),
              }),
              v.object({ code: v.literal('holiday'), pct: v.number(), key: v.string() }),
              v.object({
                code: v.literal('weather'),
                pct: v.number(),
                condition: weatherConditionV,
              })
            )
          ),
        })
      )
    ),
    weatherSignal: v.optional(weatherSignalV),
  }).index('by_cafe_generated', ['cafeId', 'generatedAt']),

  restockSuggestions: defineTable({
    cafeId: v.id('cafes'),
    forecastId: v.id('forecasts'),
    generatedAt: v.number(),
    status: v.union(v.literal('draft'), v.literal('sent'), v.literal('dismissed')),
    lines: v.array(
      v.object({
        ingredientId: v.id('ingredients'),
        name: v.string(),
        unit: v.union(v.literal('g'), v.literal('ml'), v.literal('piece')),
        suggestedQty: v.number(),
        currentStockQty: v.number(),
      })
    ),
    supplierId: v.optional(v.id('suppliers')),
    sentLines: v.optional(
      v.array(v.object({ name: v.string(), qty: v.number(), unit: v.string() }))
    ),
    exportedAt: v.optional(v.number()),
  }).index('by_cafe_generated', ['cafeId', 'generatedAt']),

  expenses: defineTable({
    cafeId: v.id('cafes'),
    category: expenseCategoryValidator,
    amountIDR: v.number(),
    note: v.optional(v.string()),
    at: v.number(),
  }).index('by_cafe_at', ['cafeId', 'at']),

  otherIncome: defineTable({
    cafeId: v.id('cafes'),
    source: v.string(),
    amountIDR: v.number(),
    note: v.optional(v.string()),
    at: v.number(),
  }).index('by_cafe_at', ['cafeId', 'at']),

  inventoryMovements: defineTable({
    cafeId: v.id('cafes'),
    ingredientId: v.id('ingredients'),
    delta: v.number(),
    reason: v.union(
      v.literal('sale'),
      v.literal('adjustment'),
      // 'waste' is written by waste.record (dedicated Catat Limbah flow).
      v.literal('waste'),
      // 'purchase' is written by purchases.record (Pembelian flow).
      v.literal('purchase')
    ),
    refType: v.optional(v.string()),
    refId: v.optional(v.string()),
    note: v.optional(v.string()),
    // Adjustment reason (e.g. "Pengiriman masuk"); set by adjustStock. Optional
    // so legacy rows (reason folded into note) still validate.
    reasonLabel: v.optional(v.string()),
    // Waste-only fields (undefined for sale/adjustment rows). Set by waste.record.
    wasteReason: v.optional(
      v.union(
        v.literal('rusak'),
        v.literal('basi'),
        v.literal('tumpah'),
        v.literal('salah_masak'),
        v.literal('lainnya')
      )
    ),
    // Snapshot of ingredient.lastCostPerUnitIDR at waste time, for immutable COGS.
    costPerUnitIDR: v.optional(v.number()),
    at: v.number(),
  })
    .index('by_cafe_ingredient', ['cafeId', 'ingredientId'])
    .index('by_cafe_ingredient_at', ['cafeId', 'ingredientId', 'at'])
    .index('by_cafe_reason_at', ['cafeId', 'reason', 'at']),

  // Read-only MCP server: opaque personal access tokens scoped to one cafe.
  // Only the sha-256 hash is stored; the raw `kpat_...` value is shown once
  // at creation and never persisted.
  accessTokens: defineTable({
    userId: v.id('users'),
    cafeId: v.id('cafes'),
    tokenHash: v.string(), // sha-256 hex of the raw token; raw is never stored
    name: v.string(),
    createdAt: v.number(),
    lastUsedAt: v.optional(v.number()),
    revokedAt: v.optional(v.number()),
  })
    .index('by_hash', ['tokenHash'])
    .index('by_user', ['userId']),
});
