# App loading shell

Approved 2026-12-27. Design and plan in one, as the change is small.

**Why:** the wait after sign-in replaced a full-screen logo with the whole app at
once. It should look like the app already opening, as in the reference recording.

## Design

| From start | What happens |
|---|---|
| 0 s | Panel fills the window, a dimmed 32px logo fades in at its centre |
| 0 to 0.4 s | The empty 244px sidebar area slides open |
| 1.6 s | "Menyiapkan ruang kerja Anda…" fades in 50px below the logo's centre |
| Ready | Sidebar and content take over the same frame, with no jump |

- No minimum wait. The delay is CSS, so it also runs before hydration.
- Screens without a sidebar, and phones, get the logo and the text only.
- A collapsed sidebar stays collapsed. Its cookie was written but never read, so
  the app now reads it too. The sample app on the marketing pages ignores it.
- Reduced motion: nothing slides.
- The hop from a public page to the app is a plain dark cover, so the old pulsing
  logo does not flash before the shell.
- Unchanged: the admin area, the invite check and its retry screen.

## Approaches

1. **One shell rendered from one place (picked).** Auth and outlet checks share it,
   so its timing runs once. It shares the panel's classes with the app.
2. Restyle `LoadingScreen` where it is. The two checks would restart the sequence.
3. Grey placeholder rows. Does not match the reference.

## Plan

1. `src/lib/sidebar-state.ts`: `sidebarOpenFrom(cookie: string | undefined): boolean`
   and `firstSidebarOpen(): boolean`. Test: only `false` closes it.
2. `src/components/app-loading-shell.tsx`: `AppLoadingShell({ sidebar, sidebarOpen })`.
   Test: rendered markup with and without a sidebar.
3. `src/routes/_pos.tsx`: `OnboardingGate` becomes a hook; one waiting branch.
4. Public-page cover, translations, then lint, types, tests and a browser check.
