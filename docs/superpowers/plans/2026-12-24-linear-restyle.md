# Linear Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans or superpowers:subagent-driven-development.

**Goal:** Give every screen the Linear look, dark only, without changing layouts or checkout behaviour.
**Architecture:** Replace theme tokens first, then restyle shared components, then fix screens that bypass them.
**Tech stack:** React, Tailwind v4, Radix/shadcn, Vitest, Biome.
**Spec:** `docs/superpowers/specs/2026-12-24-linear-restyle-design.md` (holds every colour, size and font value)

## Global constraints
- Work on `style/linear-theme`, one commit per task. Leave the unrelated skill-file changes alone. No push.
- Lime `#e4f222` only on main action buttons. Button heights, wording and layouts stay the same.
- Text and button labels reach 4.5:1 contrast.

## Review focus (most likely to bite someone)
- Printing from the dark app: black text on white paper (Task 1).
- Customer scans a QRIS code off a dark screen: white plate, full margin (Task 4).
- Someone who had saved the light theme: sees dark, with no flash or error (Task 2).
- Selected category or modifier: obvious at a glance without lime (Task 4).
- Titles inside white areas (QR sheet, receipt preview): stay black, not white (Tasks 1 and 4).

## Task 1: Theme tokens, fonts and print
Files: `src/styles/globals.css`, `src/routes/__root.tsx`, new `tests/lib/theme-tokens.test.ts`
- [ ] Write failing tests that read `globals.css`: spec values present, text pairs at 4.5:1 or more, no `.dark {` block, print rule sets `--background: #ffffff` and `--foreground: #000000`.
- [ ] Put the spec's tokens on `:root`; expose `heading`, `selected`, `selected-foreground`, `success` and `warning` as Tailwind colours.
- [ ] Set weights (510/590), tracking, radius (4/6/12px) and shadows. Load Inter and JetBrains Mono, and confirm the served Inter file includes `cv01`, `ss03` and `zero`.
- [ ] Reset all text, surface and border tokens inside `@media print`. Run the tests; commit.

## Task 2: Dark only
Files: `__root.tsx`, `lib/preferences.ts`, `app-header.tsx`, `marketing-header.tsx`, `settings/general.tsx`, `ui/sonner.tsx`; delete `theme-toggle.tsx`
- [ ] Render `<html lang="id" className="dark">`; remove the theme script, system listener, both switches and the settings row.
- [ ] Delete `Theme`, `getTheme`, `storeTheme` and `applyTheme`; keep density. Set toasts to dark.
- [ ] Refresh translation files with `pnpm lingui:extract`. Type check; commit.

## Task 3: Shared components
Files: `src/components/ui/*`, `status-badge-variant.test.ts`
- [ ] Change the badge test to expect `text-success` and `text-warning`; watch it fail, then fix the variants.
- [ ] Flatten buttons: lime, hairline outline, grey, red, ghost, neutral link. Keep the size classes unchanged.
- [ ] Restyle card, dialog, sheet, menus, inputs, badge, table, tooltip and page header. Use `selected` for switch, checkbox, calendar and toolbar. Commit.

## Task 4: App and customer screens
Files: `components/{sale,shift,giftcard,public,inventory,menu,settings}`, `delta.tsx`, `notifications-menu.tsx`, `app-sidebar.tsx`, `routes/_pos`, `routes/_admin`, `routes/_public/order.$token.tsx`
- [ ] Add a failing source scan to `theme-tokens.test.ts`: no `text-primary`, no `bg-primary` outside `ui/button.tsx`, no numbered palette colours. Any exception is listed by file with a reason.
- [ ] Convert accent text to neutral, positive amounts to `success`, chosen items to `selected`, and amber boxes to a faint `warning` tint.
- [ ] Give the dynamic QRIS code a white plate and `marginSize={4}`; do the same for the public QR. Keep paper previews black on white.
- [ ] Remove the sidebar gradient. Tests pass for app folders; commit.

## Task 5: Marketing and legal pages
Files: `components/marketing/*`, `components/legal/legal-page.tsx`, `routes/_public/*`
- [ ] Remove hero meteors and glows; keep the single hero fade. Turn the lime band into a dark hairline card with a lime button.
- [ ] Make the header sign-up a white pill. Show only dark screenshots. The source scan now passes everywhere; commit.

## Task 6: Verify
- [ ] Run `pnpm typecheck`, `pnpm lint`, `pnpm lint:i18n`, `pnpm test` and `pnpm build`; compare any failure with `main`.
- [ ] View marketing, sign-in, dashboard, checkout, payment, shift close, settings and public ordering at 1440px and 390px. Check print previews for a receipt, labels and the QR sheet, and decode an on-screen QR code.
- [ ] Report anything not checked, such as screens that need a login. Old-colour marketing screenshots remain a follow-up.

## How it gets built
Recommended: I do all six tasks in this session, then one fresh reviewer checks the branch. The tasks build on the same tokens, so splitting them up adds cost without much safety.
Alternative: a separate agent per task with a review after each. More thorough, but slower and more expensive.
