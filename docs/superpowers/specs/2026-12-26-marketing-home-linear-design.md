# Marketing home page, matched to the Linear layout

**Status:** approved in conversation (2026-12-26); structure, copy and layout delegated to the builder
**Reference:** linear.app home page, measured at 1440px and 390px on 2026-12-26
**Branch:** `style/marketing-home`

## Intent

The dark theme landed, but the home page kept its old layout: nine centred
sections of cards. The owner wants the reference's page matched pixel for pixel,
with illustrations of the same kind, clean and minimal.

## Goals

- Same page width, spacing, type sizes, colours, borders, buttons and panel sizes as the reference.
- Every panel carries a detailed illustration of our product, drawn in code.
- Copy an Indonesian cafe owner understands on first read, in both languages.

## Non-goals

- `/fitur` pages (next step; they inherit the new header, footer and closing line).
- The signed-in app, its colours and its indigo button.

**This fails if** it copies the reference's logo, image files or wording, claims
something the product does not do, or is hard to read on a phone.

## Approaches considered

1. **Match the measurements, draw our own scenes in code. Chosen.** Sharp at any
   size, translated, small, and editable when the product changes.
2. **Screenshots of our app inside the same frames.** Truthful but heavy, single
   language, and the capture pipeline has never been run.
3. **Reuse the reference's artwork.** Not ours to use, and shows the wrong product.

## Structure

| # | Section | Reference slot |
|---|---|---|
| 1 | Header | header |
| 2 | Hero, register window, QRIS popup | hero, app window, composer popup |
| 3 | Capability row | customer logo row |
| 4 | One shared data: flow diagram, 3 panels | shared foundation |
| 5 | AI assistant: wide + narrow panel | AI section |
| 6 | Kitchen and profit: 2 panels | review section |
| 7 | Low stock and forecast: 2 panels | automation section |
| 8 | Three text columns | platform section |
| 9 | Free: wide + narrow light card | customer quote cards |
| 10 | FAQ | ours, no equivalent |
| 11 | Closing line, footer | same |

Testimonials go: the quotes were invented. Dead `#` social links go too.

## Copy

| Place | Indonesian | English |
|---|---|---|
| Hero | Kasir, dapur, dan stok kafe dalam satu aplikasi | Your cafe's register, kitchen, and stock in one app |
| 4 | Semua berangkat dari satu data. / Menu, resep, dan stok selalu sejalan. | Everything runs on the same data. / Menu, recipes, and stock stay in step. |
| 5 | Tanya apa saja tentang kafe Anda. / Jawabannya dari data Anda sendiri. | Ask anything about your cafe. / Answers come from your own data. |
| 6 | Dapur tahu apa yang dibuat. / Anda tahu berapa untungnya. | The kitchen knows what to make. / You know what you earned. |
| 7 | Siap sebelum toko buka. / Stok dan permintaan besok, sudah dihitung. | Ready before you open. / Stock and tomorrow's demand, worked out. |
| 8 | Dibuat untuk cara kerja kafe di Indonesia | Made for how cafes in Indonesia work |
| 9 | Gratis. Semua fitur, tanpa kartu kredit. | Free. Every feature, no credit card. |
| 11 | Buka kasir hari ini. | Open your register today. |

Claims are limited to what the code does: the kitchen board shows paid orders
only (`convex/kitchen.ts`), the low-stock email is opt-in at 08:00 WIB
(`convex/crons.ts`), the forecast needs 14 days of sales (`convex/lib/demand.ts`),
and the assistant uses the owner's own API key (`convex/ai.ts`).

## Measurements

- Page `#08090a`; text `#f7f8f8`, `#d0d6e0`, `#8a8f98`; hairline `rgb(255 255 255 / .08)`.
- Container 1344 at 1440 (48px gutters); text inset 30px. Sections pad 128px; phone 96px top.
- Hero 44/44, section titles 32/40, panel captions 18/28, small columns 15/24, closing 72/72.
  Phone: 24/32, 20/28, 15/24, 15/24, 38/42.
- Window 1320x720, radius 20, inner pane 1024x704 radius 12; popup 702x228, overhanging 40px. Phone scale .672.
- Panels: one hairline grid, radius 8. Heights 440, 640, 560, 640. Phone: full bleed, 440 then 560.
- Light cards 880 and 432 by 480, radius 8, gap 8.

## Our calls

- **Geist stays.** The reference uses Inter; the theme rules allow one typeface. Line breaks and text widths differ slightly.
- **Off-white main button** on marketing pages, as on the reference. No lime anywhere.
- **No announcement bar,** so everything sits 64px higher than the reference.
- **One automatic motion:** the QRIS popup turns from waiting to paid, once. Reduced motion shows it paid.
- Scenes are hidden from screen readers; the caption beside each says the same thing.

## Checks

Type check, lint, translations, tests and build pass. Measured positions compared
with the reference at 1440 and 390. No sideways scrolling from 360 to 1920.
