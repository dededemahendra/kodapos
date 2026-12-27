import { expect, test } from '@playwright/test';
import { gotoHydrated, waitForUrlHydrated } from './_helpers';

test('public home renders and links to sign-in / sign-up', async ({ page }) => {
  await gotoHydrated(page, '/');
  // The brand is a link in the header, not a heading — assert the hero's h1,
  // the way the feature-page tests do.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Both CTAs also appear in the footer, so scope to the header to keep the
  // locators unambiguous.
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: /Masuk/ })).toBeVisible();
  await expect(header.getByRole('link', { name: /Daftar/ })).toBeVisible();
});

test('sign-in and sign-up each offer a method and link to the other', async ({ page }) => {
  await gotoHydrated(page, '/signup');
  await expect(page.getByRole('button', { name: /Lanjutkan dengan email/ })).toBeVisible();
  await expect(page.getByLabel('Password')).toHaveCount(0);
  await page.getByRole('link', { name: 'Masuk', exact: true }).click();
  await waitForUrlHydrated(page, /\/signin$/);
  await page.getByRole('button', { name: /Lanjutkan dengan email/ }).click();
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('feature page renders and offers a sign-up path', async ({ page }) => {
  await gotoHydrated(page, '/features/orders');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // DEFAULT_LOCALE is 'id' (src/lib/locale.ts), so a fresh browser context
  // renders Indonesian; match both locales rather than assume one.
  await expect(
    page.getByRole('link', { name: /Mulai gratis|Daftar|Start free|Sign up/ }).first()
  ).toBeVisible();
});

test('feature hub links to the pesanan page', async ({ page }) => {
  await gotoHydrated(page, '/features');
  await page
    .getByRole('link', { name: /Pesanan/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/features\/orders$/);
});
