import { readFileSync } from 'node:fs';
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
      background: '#08090a',
      sidebar: '#08090a',
      card: '#0f1011',
      popover: '#161718',
      muted: '#161718',
      secondary: '#23252a',
      accent: '#23252a',
      border: '#23252a',
      input: '#383b3f',
      foreground: '#d0d6e0',
      heading: '#ffffff',
      'muted-foreground': '#8a8f98',
      primary: '#e4f222',
      'primary-foreground': '#08090a',
      selected: '#e5e5e6',
      'selected-foreground': '#08090a',
      ring: '#d0d6e0',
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
