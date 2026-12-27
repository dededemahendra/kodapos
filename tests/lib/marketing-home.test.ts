import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCREENS } from '~/components/marketing/live-screens';
import { FEATURES } from '~/content/marketing/features';

const DIR = 'src/components/marketing';
const read = (path: string) => readFileSync(path, 'utf8');
const all = readdirSync(DIR).map((file) => ({ file, source: read(`${DIR}/${file}`) }));
const home = read('src/routes/_public/index.tsx');

describe('marketing home page', () => {
  it('shows no invented customer quotes', () => {
    expect(home).not.toContain('Testimonials');
    expect(all.map((f) => f.file)).not.toContain('testimonials.tsx');
  });

  it('has no links that go nowhere', () => {
    expect(all.filter((f) => f.source.includes('href="#"')).map((f) => f.file)).toEqual([]);
  });

  it('keeps the anchors that have been shared', () => {
    for (const id of ['features', 'how-it-works', 'pricing', 'faq']) {
      expect(
        all.some((f) => f.source.includes(`id="${id}"`)),
        id
      ).toBe(true);
    }
  });

  it('hides the drawings inside cards, since the whole card is one link', () => {
    const drawings = all.filter((f) => f.source.includes('data-scene\n'));
    expect(drawings.map((f) => f.file)).toContain('layout.tsx');
    for (const { file, source } of drawings) {
      expect(source.match(/data-scene\n/g)?.length, file).toBe(
        source.match(/aria-hidden="true"\s+data-scene\n/g)?.length
      );
    }
  });

  it('gives every button in a picture something to do', () => {
    for (const { file, source } of all.filter((f) => f.file.startsWith('scene-'))) {
      const buttons = source.split(/<(?:button|Press)\s/).slice(1);
      expect(
        buttons.filter((tag) => !tag.split(/<\/(?:button|Press)>/)[0]?.includes('onClick')),
        file
      ).toEqual([]);
    }
  });

  it('has a picture in the large menu for every feature page', () => {
    const pictures = read(`${DIR}/menu-picture.tsx`);
    const menu = read(`${DIR}/feature-menu.tsx`);
    for (const { slug } of FEATURES) {
      expect(pictures, slug).toContain(`  ${slug}: <`);
      expect(menu, slug).toContain(`slug: '${slug}'`);
    }
  });

  it('runs the app itself at the top, on sample data only', () => {
    expect(read(`${DIR}/hero.tsx`)).toContain('<HeroApp screen="dashboard" />');
    // Each feature page opens on its own screen and stays there.
    const page = read(`${DIR}/feature-page.tsx`);
    expect(page).toContain('<HeroApp screen={section.scene}');
    expect(Object.keys(SCREENS)).toHaveLength(8);
    for (const [name, { only }] of Object.entries(SCREENS)) {
      expect(only !== undefined, name).toBe(name !== 'dashboard');
      for (const locale of ['id', 'en']) {
        for (const size of ['small', 'medium', 'wide', 'full']) {
          const file = `public/demo/${name}-${locale}-${size}.webp`;
          expect(existsSync(file), file).toBe(true);
        }
      }
    }
    expect(read(`${DIR}/live-app.tsx`)).toContain('name={DEMO_FRAME}');
    expect(read('src/lib/convex.ts')).toContain('isDemoFrame() ? new DemoClient(url)');
    // The seal has to be in place before any other script reads this device.
    const root = read('src/routes/__root.tsx');
    expect(root.indexOf('__html: DEMO_SCRIPT')).toBeLessThan(root.indexOf('__html: AUTH_REDIRECT'));
    expect(read('src/lib/analytics/client.ts')).toContain('!isDemoFrame()');
  });

  it('moves only for people who have not turned motion off', () => {
    const css = read('src/styles/marketing.css');
    const guard = css.indexOf('(prefers-reduced-motion: no-preference)');
    expect(guard).toBeGreaterThan(-1);
    expect(css.slice(0, guard)).not.toMatch(/animation:|opacity: 0/);
    expect(css).toMatch(/html:not\(\[data-motion=.reduced.\]\)/);
    expect(read(`${DIR}/motion.ts`)).toContain('prefers-reduced-motion: reduce');
  });

  it('has depth on wide screens only, and stays still without browser support', () => {
    const css = read('src/styles/marketing.css');
    const depth = css.slice(css.indexOf('@supports (animation-timeline: view())'));
    expect(depth).toMatch(/min-width: 48rem\) and \(prefers-reduced-motion: no-preference\)/);
    // A clipped card must not scroll, or the depth inside it would follow the card.
    expect(read(`${DIR}/layout.tsx`)).not.toContain('overflow-hidden');
  });

  it('never falls back to a zero delay, which the build strips of its unit', () => {
    expect(read('src/styles/marketing.css')).not.toMatch(/var\([^)]*, 0m?s\)/);
  });

  it('runs hero, product, price, questions, then the closing line', () => {
    const order = [
      '<Hero />',
      '<Foundation />',
      '<AiSpotlight />',
      '<Service />',
      '<Automation />',
      '<Platform />',
      '<Updates />',
      '<Pricing />',
      '<Faq />',
      '<CtaBand />',
    ].map((tag) => home.indexOf(tag));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
});
