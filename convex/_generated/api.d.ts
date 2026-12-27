/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accessTokens from "../accessTokens.js";
import type * as accounting from "../accounting.js";
import type * as admin from "../admin.js";
import type * as ai from "../ai.js";
import type * as alerts from "../alerts.js";
import type * as auth from "../auth.js";
import type * as auth_rate from "../auth_rate.js";
import type * as cafes from "../cafes.js";
import type * as cashMovements from "../cashMovements.js";
import type * as cashierSessions from "../cashierSessions.js";
import type * as crons from "../crons.js";
import type * as customers from "../customers.js";
import type * as dashboard from "../dashboard.js";
import type * as email from "../email.js";
import type * as expenses from "../expenses.js";
import type * as forecast from "../forecast.js";
import type * as giftCards from "../giftCards.js";
import type * as heldOrders from "../heldOrders.js";
import type * as http from "../http.js";
import type * as ingredients from "../ingredients.js";
import type * as invites from "../invites.js";
import type * as kitchen from "../kitchen.js";
import type * as lib_ai from "../lib/ai.js";
import type * as lib_aiSse from "../lib/aiSse.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_cors from "../lib/cors.js";
import type * as lib_demand from "../lib/demand.js";
import type * as lib_discount from "../lib/discount.js";
import type * as lib_emailLayout from "../lib/emailLayout.js";
import type * as lib_expense from "../lib/expense.js";
import type * as lib_forecast from "../lib/forecast.js";
import type * as lib_giftcard from "../lib/giftcard.js";
import type * as lib_heldOrder from "../lib/heldOrder.js";
import type * as lib_inventory from "../lib/inventory.js";
import type * as lib_inviteEmail from "../lib/inviteEmail.js";
import type * as lib_lowStockEmail from "../lib/lowStockEmail.js";
import type * as lib_loyalty from "../lib/loyalty.js";
import type * as lib_mcpTools from "../lib/mcpTools.js";
import type * as lib_orderType from "../lib/orderType.js";
import type * as lib_payment from "../lib/payment.js";
import type * as lib_phone from "../lib/phone.js";
import type * as lib_pin from "../lib/pin.js";
import type * as lib_pricing from "../lib/pricing.js";
import type * as lib_rateLimit from "../lib/rateLimit.js";
import type * as lib_receipt from "../lib/receipt.js";
import type * as lib_refund from "../lib/refund.js";
import type * as lib_replay from "../lib/replay.js";
import type * as lib_resend from "../lib/resend.js";
import type * as lib_restock from "../lib/restock.js";
import type * as lib_restockCompute from "../lib/restockCompute.js";
import type * as lib_sale from "../lib/sale.js";
import type * as lib_settings from "../lib/settings.js";
import type * as lib_shiftSummary from "../lib/shiftSummary.js";
import type * as lib_staff from "../lib/staff.js";
import type * as lib_time from "../lib/time.js";
import type * as lib_token from "../lib/token.js";
import type * as lib_weather from "../lib/weather.js";
import type * as lib_whatsapp from "../lib/whatsapp.js";
import type * as loyalty from "../loyalty.js";
import type * as loyaltyRewards from "../loyaltyRewards.js";
import type * as mcp from "../mcp.js";
import type * as mcpRead from "../mcpRead.js";
import type * as menu_board from "../menu/board.js";
import type * as menu_categories from "../menu/categories.js";
import type * as menu_itemGroups from "../menu/itemGroups.js";
import type * as menu_itemStock from "../menu/itemStock.js";
import type * as menu_items from "../menu/items.js";
import type * as menu_modifierGroups from "../menu/modifierGroups.js";
import type * as menu_priceCategories from "../menu/priceCategories.js";
import type * as menu_priceOverrides from "../menu/priceOverrides.js";
import type * as menu_variants from "../menu/variants.js";
import type * as multiOutlet from "../multiOutlet.js";
import type * as newsletter from "../newsletter.js";
import type * as offline from "../offline.js";
import type * as orders from "../orders.js";
import type * as otherIncome from "../otherIncome.js";
import type * as otp_ResendOTP from "../otp/ResendOTP.js";
import type * as otp_ResendOTPReset from "../otp/ResendOTPReset.js";
import type * as outlets from "../outlets.js";
import type * as payments_providers_index from "../payments/providers/index.js";
import type * as payments_providers_mock from "../payments/providers/mock.js";
import type * as payments_providers_types from "../payments/providers/types.js";
import type * as payments_providers_util from "../payments/providers/util.js";
import type * as payments_providers_xendit from "../payments/providers/xendit.js";
import type * as payments_qrisDynamic from "../payments/qrisDynamic.js";
import type * as promotions from "../promotions.js";
import type * as public_ from "../public.js";
import type * as purchaseOrders from "../purchaseOrders.js";
import type * as purchases from "../purchases.js";
import type * as recipes from "../recipes.js";
import type * as reconciliation from "../reconciliation.js";
import type * as refunds from "../refunds.js";
import type * as reports from "../reports.js";
import type * as reservations from "../reservations.js";
import type * as restock from "../restock.js";
import type * as schedule from "../schedule.js";
import type * as search from "../search.js";
import type * as seed from "../seed.js";
import type * as selfOrders from "../selfOrders.js";
import type * as settings from "../settings.js";
import type * as shifts from "../shifts.js";
import type * as staff from "../staff.js";
import type * as suppliers from "../suppliers.js";
import type * as tables from "../tables.js";
import type * as timeClock from "../timeClock.js";
import type * as users from "../users.js";
import type * as waste from "../waste.js";
import type * as whatsapp from "../whatsapp.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accessTokens: typeof accessTokens;
  accounting: typeof accounting;
  admin: typeof admin;
  ai: typeof ai;
  alerts: typeof alerts;
  auth: typeof auth;
  auth_rate: typeof auth_rate;
  cafes: typeof cafes;
  cashMovements: typeof cashMovements;
  cashierSessions: typeof cashierSessions;
  crons: typeof crons;
  customers: typeof customers;
  dashboard: typeof dashboard;
  email: typeof email;
  expenses: typeof expenses;
  forecast: typeof forecast;
  giftCards: typeof giftCards;
  heldOrders: typeof heldOrders;
  http: typeof http;
  ingredients: typeof ingredients;
  invites: typeof invites;
  kitchen: typeof kitchen;
  "lib/ai": typeof lib_ai;
  "lib/aiSse": typeof lib_aiSse;
  "lib/auth": typeof lib_auth;
  "lib/cors": typeof lib_cors;
  "lib/demand": typeof lib_demand;
  "lib/discount": typeof lib_discount;
  "lib/emailLayout": typeof lib_emailLayout;
  "lib/expense": typeof lib_expense;
  "lib/forecast": typeof lib_forecast;
  "lib/giftcard": typeof lib_giftcard;
  "lib/heldOrder": typeof lib_heldOrder;
  "lib/inventory": typeof lib_inventory;
  "lib/inviteEmail": typeof lib_inviteEmail;
  "lib/lowStockEmail": typeof lib_lowStockEmail;
  "lib/loyalty": typeof lib_loyalty;
  "lib/mcpTools": typeof lib_mcpTools;
  "lib/orderType": typeof lib_orderType;
  "lib/payment": typeof lib_payment;
  "lib/phone": typeof lib_phone;
  "lib/pin": typeof lib_pin;
  "lib/pricing": typeof lib_pricing;
  "lib/rateLimit": typeof lib_rateLimit;
  "lib/receipt": typeof lib_receipt;
  "lib/refund": typeof lib_refund;
  "lib/replay": typeof lib_replay;
  "lib/resend": typeof lib_resend;
  "lib/restock": typeof lib_restock;
  "lib/restockCompute": typeof lib_restockCompute;
  "lib/sale": typeof lib_sale;
  "lib/settings": typeof lib_settings;
  "lib/shiftSummary": typeof lib_shiftSummary;
  "lib/staff": typeof lib_staff;
  "lib/time": typeof lib_time;
  "lib/token": typeof lib_token;
  "lib/weather": typeof lib_weather;
  "lib/whatsapp": typeof lib_whatsapp;
  loyalty: typeof loyalty;
  loyaltyRewards: typeof loyaltyRewards;
  mcp: typeof mcp;
  mcpRead: typeof mcpRead;
  "menu/board": typeof menu_board;
  "menu/categories": typeof menu_categories;
  "menu/itemGroups": typeof menu_itemGroups;
  "menu/itemStock": typeof menu_itemStock;
  "menu/items": typeof menu_items;
  "menu/modifierGroups": typeof menu_modifierGroups;
  "menu/priceCategories": typeof menu_priceCategories;
  "menu/priceOverrides": typeof menu_priceOverrides;
  "menu/variants": typeof menu_variants;
  multiOutlet: typeof multiOutlet;
  newsletter: typeof newsletter;
  offline: typeof offline;
  orders: typeof orders;
  otherIncome: typeof otherIncome;
  "otp/ResendOTP": typeof otp_ResendOTP;
  "otp/ResendOTPReset": typeof otp_ResendOTPReset;
  outlets: typeof outlets;
  "payments/providers/index": typeof payments_providers_index;
  "payments/providers/mock": typeof payments_providers_mock;
  "payments/providers/types": typeof payments_providers_types;
  "payments/providers/util": typeof payments_providers_util;
  "payments/providers/xendit": typeof payments_providers_xendit;
  "payments/qrisDynamic": typeof payments_qrisDynamic;
  promotions: typeof promotions;
  public: typeof public_;
  purchaseOrders: typeof purchaseOrders;
  purchases: typeof purchases;
  recipes: typeof recipes;
  reconciliation: typeof reconciliation;
  refunds: typeof refunds;
  reports: typeof reports;
  reservations: typeof reservations;
  restock: typeof restock;
  schedule: typeof schedule;
  search: typeof search;
  seed: typeof seed;
  selfOrders: typeof selfOrders;
  settings: typeof settings;
  shifts: typeof shifts;
  staff: typeof staff;
  suppliers: typeof suppliers;
  tables: typeof tables;
  timeClock: typeof timeClock;
  users: typeof users;
  waste: typeof waste;
  whatsapp: typeof whatsapp;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
