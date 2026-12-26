# Marketing Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Executed natively in one session.

**Goal:** Rebuild the public home page to the measured reference layout with our own coded scenes.
**Architecture:** Shared layout pieces in `layout.tsx`, one file per section, one `scene-*.tsx` file per group of illustrations, fades in `src/styles/marketing.css`. All files stay flat in `src/components/marketing/` because `tests/lib/auth-pages.test.ts` reads that folder non-recursively.
**Tech Stack:** React 19, Tailwind 4, Lingui, lucide-react, qrcode.react.
**Spec:** docs/superpowers/specs/2026-12-26-marketing-home-linear-design.md

## Global Constraints

- Geist only; no lime; no numbered palette colours; no `—` in source; `<Trans>` on all visible copy, Indonesian source, English filled.
- QR codes: `<QRCodeSVG marginSize={4}>` on a `bg-white` plate.
- Links with `start_free` go to `/signup`. Keep anchors `#features`, `#how-it-works`, `#pricing`, `#faq` and every `CtaLocation` value.

## Review Focus

- 360px phone: nothing scrolls sideways.
- English copy is longer or shorter: captions stay inside panels.
- Reduced motion: popup shows the paid state at once.
- Keyboard: every link and FAQ row shows a focus line on the dark and the light cards.
- Changelog, legal and feature pages still render with the new header and footer.

## Tasks

- [ ] **1. Test:** `tests/lib/marketing-home.test.ts` asserts no testimonials, no `href="#"`, all four anchors present, scenes `aria-hidden`, page order. Run, see it fail.
- [ ] **2. Shared pieces:** `src/styles/marketing.css`, `layout.tsx` (`PillLink`, `Section`, `SectionTitle`, `PanelGrid`, `Panel`), header, footer, `cta-band.tsx`.
- [ ] **3. Hero:** `hero.tsx`, `scene-register.tsx`.
- [ ] **4. Panels:** `foundation.tsx`, `ai-spotlight.tsx`, `service.tsx`, `automation.tsx` and their scenes.
- [ ] **5. Rest:** `platform.tsx`, `pricing.tsx`, `faq.tsx`; compose the route; delete replaced files.
- [ ] **6. Translations:** extract, fill English, compile.
- [ ] **7. Verify:** typecheck, lint, tests, build; measure at 1440 and 390 against the reference; view every section.
