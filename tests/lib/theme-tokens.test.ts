import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../../src/styles/globals.css'), 'utf8');

/** Custom properties declared in the first `:root {}` found at or after `from`. */
function rootTokens(from: number): Record<string, string> {
  const open = css.indexOf('{', css.indexOf(':root', from));
  const body = css.slice(open + 1, css.indexOf('}', open));
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], (m[2] ?? '').trim()])
  );
}

const screen = rootTokens(0);
const print = rootTokens(css.indexOf('@media print'));

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(tokens: Record<string, string>, a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(tokens[a] ?? ''), luminance(tokens[b] ?? '')].sort(
    (x, y) => y - x
  );
  return (hi + 0.05) / (lo + 0.05);
}

describe('theme tokens', () => {
  it('uses the values from the design', () => {
    expect(screen).toMatchObject({
      background: '#090909',
      sidebar: '#090909',
      card: '#0d0d0d',
      popover: '#161616',
      muted: '#161616',
      secondary: '#232325',
      accent: '#232325',
      border: 'rgb(255 255 255 / 0.035)',
      input: 'rgb(255 255 255 / 0.07)',
      foreground: '#d0d6e0',
      heading: '#ffffff',
      'muted-foreground': '#8a8f98',
      primary: '#5e6ad2',
      'primary-foreground': '#ffffff',
      selected: '#e5e5e6',
      'selected-foreground': '#08090a',
      ring: '#6873c8',
      destructive: '#eb5757',
      'destructive-foreground': '#08090a',
      success: '#27a644',
      warning: '#f2994a',
      'chart-1': '#6366f1',
      'chart-2': '#0a9fb0',
      'chart-3': '#c98500',
      'chart-4': '#8b5cf6',
      'chart-5': '#27a644',
    });
  });

  it('has a single dark token set', () => {
    expect(css).not.toMatch(/^\.dark\s*\{/m);
  });

  it.each([
    'heading',
    'selected',
    'selected-foreground',
    'success',
    'warning',
  ])('exposes %s as a Tailwind colour', (name) => {
    expect(css).toContain(`--color-${name}: var(--${name});`);
  });

  it.each([
    ['foreground', 'background'],
    ['foreground', 'card'],
    ['foreground', 'popover'],
    ['foreground', 'accent'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'popover'],
    ['success', 'card'],
    ['success', 'popover'],
    ['warning', 'card'],
    ['warning', 'popover'],
    ['destructive', 'card'],
    ['destructive', 'popover'],
    ['primary-foreground', 'primary'],
    ['selected-foreground', 'selected'],
    ['destructive-foreground', 'destructive'],
  ])('%s on %s reaches 4.5:1', (text, surface) => {
    expect(contrast(screen, text, surface)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('print tokens', () => {
  it('prints black on white', () => {
    expect(print).toMatchObject({
      background: '#ffffff',
      card: '#ffffff',
      popover: '#ffffff',
      foreground: '#000000',
      heading: '#000000',
    });
  });

  it.each([
    'foreground',
    'heading',
    'card-foreground',
    'popover-foreground',
    'muted-foreground',
    'secondary-foreground',
    'accent-foreground',
    'destructive',
    'success',
    'warning',
  ])('%s stays readable on paper', (text) => {
    expect(contrast(print, text, 'background')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('source uses theme tokens', () => {
  const src = resolve(__dirname, '../../src');
  const lines = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
    .flatMap((file) =>
      readFileSync(resolve(src, file), 'utf8')
        .split('\n')
        .map((text, i) => ({ file, text, at: `${file}:${i + 1}` }))
    );
  const find = (pattern: RegExp, allowed: string[] = []) =>
    lines.filter((l) => pattern.test(l.text) && !allowed.includes(l.file)).map((l) => l.at);

  it('never uses the lime accent as text', () => {
    expect(find(/\btext-primary(?!-)/)).toEqual([]);
  });

  it('fills with lime only on the main action button', () => {
    expect(
      find(/\b(bg|border|ring|fill|stroke|from|to|via)-primary(?!-foreground)/, [
        'components/ui/button.tsx',
      ])
    ).toEqual([]);
  });

  it('marks a chosen toggle button as selected, not lime', () => {
    expect(find(/(?<!index === 0 )\? 'default' : 'outline'/)).toEqual([]);
  });

  it('draws button outlines inside the button so they never change its width', () => {
    const button = readFileSync(resolve(src, 'components/ui/button.tsx'), 'utf8');
    expect(button).toMatch(/outline:\s*'inset-ring inset-ring-input /);
    expect(button).not.toMatch(/(outline|selected):\s*'border /);
  });

  it('has no numbered palette colours', () => {
    expect(
      find(
        /\b(bg|text|border|ring|fill|stroke|from|to|via)-(red|rose|green|emerald|blue|sky|amber|yellow|orange|slate|zinc|gray|neutral|violet|purple|indigo)-\d/
      )
    ).toEqual([]);
  });

  it('gives every QR code a white plate and the full four-module quiet zone', () => {
    const files = [...new Set(find(/<QRCodeSVG\b/).map((at) => at.split(':')[0] ?? ''))];
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(resolve(src, file), 'utf8');
      expect(source, file).toContain('bg-white');
      expect(source.match(/<QRCodeSVG\b[^>]*>/g), file).toEqual(
        source.match(/<QRCodeSVG\b[^>]*marginSize=\{4\}[^>]*>/g)
      );
    }
  });

  it('has no decorative gradients outside the hero fade', () => {
    expect(
      find(/bg-gradient-to|(radial|linear)-gradient\(/, [
        'components/marketing/hero.tsx',
        // Faint wash behind the sign-in column, as on the reference's own page.
        'components/auth/auth-card.tsx',
        // Mask that softens the dot pattern's edge, not a colour gradient.
        'components/marketing/cta-band.tsx',
      ])
    ).toEqual([]);
  });

  const read = (file: string) => readFileSync(resolve(src, file), 'utf8');

  it('underlines link buttons before anyone hovers them', () => {
    expect(read('components/ui/button.tsx')).toMatch(/link:\s*'(?:[^']*\s)?underline\s/);
  });

  it('never uses the popover colour for hovers or lines inside a popover', () => {
    // --muted equals --popover, so bg-muted is invisible there.
    expect(screen.muted).toBe(screen.popover);
    for (const file of [
      'components/inventory/ingredient-picker.tsx',
      'components/notifications-menu.tsx',
      'components/ui/dropdown-menu.tsx',
      'components/ui/select.tsx',
    ]) {
      expect(read(file), file).not.toMatch(/\bbg-muted\b/);
    }
  });

  it('makes hovered and selected table rows visible', () => {
    const table = read('components/ui/table.tsx');
    expect(table).toContain('hover:bg-accent/40');
    expect(table).toContain('data-[state=selected]:bg-accent');
  });

  it('marks the current page in the sidebar', () => {
    expect(contrast(screen, 'sidebar-accent', 'sidebar')).toBeGreaterThan(1.25);
    expect(read('components/app-sidebar.tsx')).toMatch(
      /data-\[active=true\]:\[&>span\]:text-heading/
    );
  });

  it('lets printed pages escape the scrolling app panel', () => {
    const printCss = css.slice(css.indexOf('@media print'));
    expect(printCss).toMatch(
      /\[data-app-panel\],\s*\[data-app-scroll\][^}]*overflow: visible !important/
    );
    expect(read('routes/_pos.tsx')).toContain('data-app-scroll');
  });

  it('returns the panel to the top when the page changes', () => {
    expect(read('router.tsx')).toContain("scrollToTopSelectors: ['[data-app-scroll]']");
  });

  it('names a page once inside the app panel, in its title bar', () => {
    for (const file of ['components/ui/page-header.tsx', 'components/settings/primitives.tsx']) {
      expect(read(file)).toContain('in-data-app-panel:sr-only');
    }
  });

  it('sizes cards inside the app panel to the reference', () => {
    const card = read('components/ui/card.tsx');
    for (const part of ['rounded-[8px]', 'p-[16px]', 'text-[13px]', 'text-[12px]']) {
      expect(card).toContain(`in-data-app-panel:${part}`);
    }
  });

  it('draws lists inside the app panel like the reference', () => {
    const table = read('components/ui/table.tsx');
    for (const part of ['h-[36px]', 'h-[44px]', 'border-b-0', 'text-[13px]']) {
      expect(table).toContain(`in-data-app-panel:${part}`);
    }
    for (const file of ['routes/_pos/menu/route.tsx']) {
      expect(read(file)).toContain('pillClass');
      expect(read(file)).toContain('inactiveProps={{ className: pillIdleClass }}');
      expect(read(file)).not.toContain('inactiveProps={{ className: pillActiveClass }}');
    }
    expect(screen).toMatchObject({ row: '#1a1a1a', pill: '#1c1c1c', 'pill-active': '#29292b' });
  });

  it('puts page actions in the title bar', () => {
    expect(read('components/app-header.tsx')).toContain('id="app-header-actions"');
    expect(read('components/ui/page-header.tsx')).toContain('createPortal');
  });

  it('titles the panel after the most specific matching page', () => {
    expect(read('components/app-header.tsx')).toContain('b.path.length - a.path.length');
  });

  it('keeps every field and button the same compact height in the app, pop-ups included', () => {
    expect(css).toContain('@custom-variant compact');
    for (const file of [
      'components/ui/input.tsx',
      'components/ui/select.tsx',
      'components/ui/button.tsx',
    ]) {
      expect(read(file)).toContain('compact:h-[28px]');
    }
  });

  it('greys the sidebar like the reference and gives every entry an icon', () => {
    expect(screen.sidebar).toBe('#090909');
    expect(screen['sidebar-foreground']).toBe('#929294');
    const nav = read('components/app-shared.tsx');
    const entries = [...nav.matchAll(/path: '\/[^']*'/g)].length;
    expect([...nav.matchAll(/icon: </g)].length).toBeGreaterThanOrEqual(entries);
    expect(read('components/nav-group.tsx')).toContain('{sub.icon}');
  });

  it('animates sidebar sections and sub-menus open and shut, unless motion is reduced', () => {
    const nav = read('components/nav-group.tsx');
    expect(nav.match(/<Reveal open=/g)).toHaveLength(2);
    expect(read('components/ui/reveal.tsx')).toContain('<MotionConfig reducedMotion="user">');
    expect(nav).not.toContain("!expanded && 'hidden'");
    expect(read('routes/_pos.tsx')).toContain('md:transition-[margin]');
  });

  it('draws a thin indigo focus ring, inside sidebar rows so it is never clipped', () => {
    for (const surface of [
      'background',
      'card',
      'popover',
      'panel',
      'pill-active',
      'panel-pill-active',
    ]) {
      expect(contrast(screen, 'ring', surface), surface).toBeGreaterThanOrEqual(3);
    }
    expect(screen['sidebar-ring']).toBe('var(--ring)');
    const ui = ['badge', 'button', 'calendar', 'checkbox', 'dialog', 'sheet', 'sidebar', 'switch'];
    for (const name of ui) {
      expect(read(`components/ui/${name}.tsx`), name).not.toMatch(
        /focus(-visible)?[\w\]-]*:ring-(offset-)?(2|\[3px\])/
      );
    }
    const sidebar = read('components/ui/sidebar.tsx');
    // Links and buttons without their own ring must not fall back to the browser's.
    expect(css).toContain(':focus-visible {\n    outline: 1px solid var(--ring);');
    expect(sidebar.match(/focus-visible:ring-1 focus-visible:ring-inset/g)).toHaveLength(6);
  });

  it('gives buttons and fields a single focus line, and no neon anywhere', () => {
    expect(css).not.toMatch(/#e4f222/i);
    for (const name of ['input', 'textarea', 'select']) {
      const field = read(`components/ui/${name}.tsx`);
      expect(field, name).toMatch(/focus(-visible)?:border-ring/);
      expect(field, name).not.toMatch(/focus(-visible)?:ring-1/);
    }
    const button = read('components/ui/button.tsx');
    expect(button).toContain('focus-visible:ring-0 focus-visible:inset-ring-ring');
    expect(button.match(/focus-visible:ring-offset-1/g)).toHaveLength(1);
  });

  it('keeps desktop forms and pop-ups tight', () => {
    const field = read('components/ui/field.tsx');
    for (const gap of ['compact:gap-[16px]', 'compact:gap-[14px]', 'compact:gap-[6px]']) {
      expect(field).toContain(gap);
    }
    expect(read('components/ui/dialog.tsx')).toContain('compact:gap-[12px] compact:p-[20px]');
  });

  it('does not highlight a row that only holds an empty-table message', () => {
    const table = read('components/ui/table.tsx');
    expect(table).toContain('has-[>td[colspan]]:hover:bg-transparent');
    expect(table).toContain('in-data-app-panel:has-[>td[colspan]]:hover:[&>td]:bg-transparent');
  });

  it('leaves a gap between the column header bar and the first row', () => {
    expect(read('components/ui/table.tsx')).toContain('in-data-app-panel:before:h-[4px]');
  });

  it('gives floating menus the same corners as fields', () => {
    for (const name of ['select', 'popover', 'dropdown-menu']) {
      const menu = read(`components/ui/${name}.tsx`);
      expect(menu, name).toContain('rounded-[8px]');
      expect(menu, name).not.toMatch(/rounded-(sm|md)\b/);
    }
  });

  it('keeps desktop menu items as short as fields', () => {
    expect(css).toContain("body:has([data-app-panel]) [role='menu'] *");
    expect(css).toContain("body:has([data-app-panel]) [role='listbox'] *");
    expect(read('components/ui/select.tsx')).toContain('compact:h-[28px]');
    const menu = read('components/ui/dropdown-menu.tsx');
    expect(menu).toContain('compact:h-[24px] compact:py-0 compact:text-[12px]');
    expect(menu).toContain('compact:[&_svg]:size-[12px]');
  });

  it('slides fields and rows in and out of pop-ups', () => {
    for (const file of [
      'promo/promo-form-dialog',
      'inventory/waste-dialog',
      'sale/cash-payment-dialog',
      'sale/split-payment-dialog',
      'customer/customer-detail-sheet',
    ]) {
      expect(read(`components/${file}.tsx`), file).toContain("from '~/components/ui/reveal'");
    }
    expect(read('components/inventory/purchase-order-form-dialog.tsx')).toContain('<RevealList>');
  });

  it('underlines the current tab', () => {
    // border-transparent on the same element beats border-ring in the built CSS.
    expect(find(/border-b-2 border-transparent/)).toEqual([]);
  });

  it('keeps white space around an uploaded QRIS image', () => {
    expect(read('components/sale/qris-static-payment-dialog.tsx')).toMatch(
      /size-60 rounded-md bg-white object-contain p-5/
    );
  });

  it('sets marketing headings at weight 510 with the tightest tracking', () => {
    const headings = lines.filter(
      (l) =>
        /^(components\/marketing|routes\/_public)\//.test(l.file) &&
        /\btext-(3|4|5|6|7)xl\b/.test(l.text)
    );
    // The home and feature pages set their sizes in px, measured from the reference.
    expect(headings.length).toBeGreaterThan(0);
    expect(
      headings
        .filter((l) => /\bfont-(semibold|bold|extrabold)\b|\btracking-tight\b(?!er)/.test(l.text))
        .map((l) => l.at)
    ).toEqual([]);
  });

  it('keeps large card titles at regular weight', () => {
    expect(read('components/ui/card.tsx')).toContain('text-2xl font-normal');
  });

  it('gives only the first payment method the lime button', () => {
    expect(read('components/sale/cart-pane.tsx')).toMatch(
      /variant=\{index === 0 \? 'default' : 'outline'\}/
    );
  });

  it('has no slanted text, which Inter would have to fake', () => {
    expect(find(/className=.*\bitalic\b/)).toEqual([]);
  });

  it('separates marketing sections by 96px of padding in total', () => {
    expect(find(/\bpy-20\b/).filter((at) => at.startsWith('components/marketing/'))).toEqual([]);
  });
});

describe('type family', () => {
  const root = readFileSync(resolve(__dirname, '../../src/routes/__root.tsx'), 'utf8');

  it('uses Geist for everything, figures included', () => {
    expect(css).toContain('@import "@fontsource-variable/geist";');
    expect(css).toContain('--font-sans: "Geist Variable"');
    expect(css).toContain('--font-mono: "Geist Variable"');
  });

  it('loads no other typeface', () => {
    expect(css).not.toMatch(/Inter Variable|inter-ui|JetBrains/);
    expect(root).not.toContain('fonts.googleapis.com');
  });
});
