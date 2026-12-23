# Linear restyle

**Status:** awaiting approval (2026-12-24)
**Reference:** https://styles.refero.design/style/90ce5883-bb24-4466-93f7-801cd617b0d1
**Branch:** `style/linear-theme`, from `main`

## Intent

Make the whole product (POS, admin, public ordering, marketing) look like the
Linear reference: near-black layered surfaces, hairline borders, Inter at light
weights, and one acid-lime accent reserved for the main action.

The owner asked to "follow whole like linear first". We read that as dark only
now, with a light version possible later.

## Goals

- Every screen takes its colours from theme tokens. No screen looks half old, half new.
- Lime appears on main action buttons and nowhere else.
- Success, warning and danger stay recognisable at a glance.
- Receipts, labels and QR codes print and scan as they do today.

## Non-goals

- No layout, navigation, copy or behaviour changes, apart from removing the theme switch.
- No light theme in this change.
- No new logo, favicon or social image.

**This fails if** checkout gets harder to tap or read, a receipt prints pale, or
a customer's phone cannot scan a QR code.

## Approaches considered

1. **Theme, shared components, then a sweep. Chosen by the owner.** Complete
   look, unchanged layouts, about 60 files.
2. **Theme and shared components only.** Smaller, but lime would leak into
   links, totals and selected items, and pale warning boxes would remain.
3. **Rebuild screen by screen.** Closest to the reference, but slowest, riskiest
   for checkout, and leaves the app mixed until it is finished.

## 1. Theme (`src/styles/globals.css`, `src/routes/__root.tsx`)

One set of tokens on `:root`; the separate `.dark` block goes away. `<html>` is
rendered with `class="dark"`, so existing `dark:` styles keep applying.

| Token | Value | Notes |
|---|---|---|
| background, sidebar | `#08090a` | page |
| card | `#0f1011` | |
| popover, muted | `#161718` | menus, dialogs, quiet panels |
| secondary, accent, border | `#23252a` | hover, neutral fills, hairlines |
| input | `#383b3f` | field borders need to be findable |
| foreground | `#d0d6e0` | body text |
| heading (new) | `#ffffff` | page, card and dialog titles |
| muted-foreground | `#8a8f98` | `#62666d` is too dim for text we need read |
| primary | `#e4f222` | label `#08090a` |
| selected (new) | `#e5e5e6` | label `#08090a`; chosen items, switches, checkboxes |
| ring | `#d0d6e0` | focus |
| destructive | `#eb5757` | label `#08090a` |
| success (new) | `#27a644` | |
| warning (new) | `#f2994a` | our addition; orange so it is not confused with lime |
| chart 1 to 5 | `#6366f1` `#0a9fb0` `#c98500` `#8b5cf6` `#27a644` | see below |

- **Charts:** the raw reference accents failed the colour-blind check (red and
  green were nearly identical). This set passes every check on `#0f1011`.
- **Type:** Inter with `cv01`, `ss03` and `zero`; JetBrains Mono replaces the
  paid Berkeley Mono. Medium is 510; semibold and anything heavier is 590.
  Tracking tightens with size, to -0.022em at 48px and up.
- **Radius:** badges 4px, buttons and inputs 6px, cards and larger panels 12px, pills round.
- **Shadows:** none on cards. Menus and dialogs keep one soft dark shadow.

**Dark only:** remove the switch from the app header, marketing header and
general settings, along with the theme preference code and the pre-paint script.
Toasts use the dark theme. Saved preferences are ignored.

## 2. Shared components (`src/components/ui/`)

- **Button:** flat, no embossing or press-lip. Lime main, hairline outline,
  grey secondary, red destructive, and neutral link. Heights stay the same.
- **Card, dialog, sheet, menu:** hairline border, new surfaces and radius.
- **Input, select, textarea:** faint fill, hairline border, border brightens on focus.
- **Badge:** 4px corners, grey by default. Status badges use success, warning and danger.
- **Switch, checkbox, calendar, toolbar:** off-white when selected, not lime.

## 3. Sweep (screens and marketing)

- Accent-coloured text becomes white or grey; positive amounts use success.
- Selected categories, modifiers and options use `selected`.
- Hardcoded greens, reds and ambers become success, destructive and warning.
  Pale amber boxes become a faint orange tint with orange text.
- Decorative gradients go, except the reference's hero fade. Hero meteors go too.
- Marketing: the lime call-to-action band becomes a dark hairline card with a
  lime button, and the header sign-up becomes a white pill.
- Screenshots show the existing dark captures. They keep the old colours until
  recaptured, which needs a running app with demo data.

## 4. Paper and QR codes

- A print rule resets the tokens to black on white, covering receipts, offline
  receipts, labels and QR sheets.
- On-screen QR codes sit on a white plate with a full quiet zone. The dynamic
  QRIS dialog has none today and relied on a light background.
- The receipt settings preview stays black on white.

## Checks

- Type check, lint, unit tests and production build pass. The status badge test
  changes to expect success instead of the accent.
- Searches find no leftover accent text, hardcoded palette colours or theme
  switch, apart from listed exceptions (paper, QR plates, overlays, brand logos).
- Text and button labels meet 4.5:1 contrast.
- Screens viewed in a browser at desktop and phone widths, plus print previews.
  Signed-in screens need a login; any that cannot be reached will be reported.

The signed-in browser tests are already known to be broken, so they are not
evidence for this change.

## Left to the builder

Exact hover shades, icon tints, and small marketing spacing, within the rules above.
