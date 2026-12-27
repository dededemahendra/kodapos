import { v } from 'convex/values';
import { mutation } from './_generated/server';
import { enforceRateLimit } from './lib/rateLimit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** The longest address mail servers accept. */
const MAX_EMAIL_LENGTH = 254;

/**
 * Adds an address to the product news list, from the foot of the public pages.
 * Anyone can call this, so it answers the same whether or not the address was
 * already there. One limit per address stops a repeated address from using up
 * the shared limit, which bounds how fast the list can grow.
 */
export const subscribe = mutation({
  args: { email: v.string(), locale: v.union(v.literal('id'), v.literal('en')) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
      throw new Error('Format email tidak valid.');
    }
    await enforceRateLimit(ctx, {
      identifier: `newsletter:${email}`,
      windowMs: 10 * 60_000,
      max: 5,
      message: 'Terlalu banyak pendaftaran. Coba lagi nanti.',
    });
    await enforceRateLimit(ctx, {
      identifier: 'newsletter',
      windowMs: 10 * 60_000,
      max: 100,
      message: 'Terlalu banyak pendaftaran. Coba lagi nanti.',
    });
    const existing = await ctx.db
      .query('newsletterSubscribers')
      .withIndex('by_email', (q) => q.eq('email', email))
      .first();
    if (existing === null) {
      await ctx.db.insert('newsletterSubscribers', { email, locale: args.locale });
    }
    return null;
  },
});
