/**
 * Takes the pictures that stand in for the app at the top of the home page
 * and the feature pages. Run it after re-recording the sample cafe or changing one
 * of these screens, with the dev server up:
 * node scripts/demo-poster.mjs [http://localhost:5173] [screen]
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const SITE = process.argv[2] ?? 'http://localhost:5173';
/** The screen each page opens on. */
const SCREENS = {
  dashboard: '/',
  register: '/features/register',
  kitchen: '/features/orders',
  stock: '/features/stock',
  reports: '/features/reports',
  customers: '/features/customers',
  schedule: '/features/team',
  assistant: '/features/ai',
};
const ONLY = process.argv[3];
const SIZES = { small: 390, medium: 900, wide: 1440, full: 1920 };

async function shoot(screen, locale, size, width) {
  // A browser of its own for each picture, so one that quits costs only that one.
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const context = await browser.newContext({
      viewport: { width, height: 1400 },
      deviceScaleFactor: 2,
    });
    await context.addInitScript((l) => localStorage.setItem('kodapos.locale', l), locale);
    const page = await context.newPage();
    await page.goto(SITE + SCREENS[screen]);
    await page.waitForTimeout(1500);
    // The page lays its own shade over the picture, and shrinks the window at first.
    await page.addStyleTag({
      content: `.mk-dusk::before, .mk-dusk::after { display: none !important }
        .mk-dusk, [data-hero-app] { animation: none !important }`,
    });
    // Pointing at the picture loads the app.
    await page.locator('[data-hero-app] button').hover();
    await page.locator('iframe:not(.invisible)').waitFor({ timeout: 30_000 });
    await page.mouse.move(0, 0);
    await page.waitForTimeout(800);
    const shot = await page.locator('iframe').screenshot();
    const { size: bytes } = await sharp(shot)
      .webp({ quality: 72 })
      .toFile(`public/demo/${screen}-${locale}-${size}.webp`);
    console.log(screen, locale, size, `${Math.round(bytes / 1024)} KB`);
  } finally {
    await browser.close();
  }
}

mkdirSync('public/demo', { recursive: true });
for (const screen of ONLY ? [ONLY] : Object.keys(SCREENS)) {
  for (const locale of ['id', 'en']) {
    for (const [size, width] of Object.entries(SIZES)) {
      const take = () => shoot(screen, locale, size, width);
      await take().catch(take);
    }
  }
}
