import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(`src/components/sale/${name}.tsx`, 'utf8');

describe('cashier screen', () => {
  it('marks low stock with a small warning icon, not a red card', () => {
    const card = read('item-card');
    expect(card).not.toContain('destructive');
    expect(card).toContain('<AlertTriangle');
    expect(card).toContain('text-warning');
  });

  it('lines card contents up from the top', () => {
    expect(read('item-card')).toContain('flex flex-col');
  });

  it('uses pills for categories and order type', () => {
    expect(read('menu-pane')).toContain('pillClass');
    expect(read('cart-pane')).toContain('pillClass');
  });

  it('rounds the top bar and cart buttons like the rest of the app', () => {
    expect(read('register-top-bar')).toContain('[&_a]:rounded-full');
    expect(read('cart-pane')).toContain('[&_button]:rounded-full');
  });

  it('keeps the picture box visible while a card is hovered', () => {
    const card = read('item-card');
    // Same as an outline button: the fill changes, the border stays.
    expect(card).toContain('hover:bg-accent');
    expect(card).not.toContain('hover:border');
    expect(card).toContain('bg-foreground/[0.06]');
  });

  it('shows the low stock tooltip on the icon, not the whole card', () => {
    const button = read('item-card').match(/<button[\s\S]*?\n {4}>/)?.[0];
    expect(button).toBeDefined();
    expect(button).not.toContain('title=');
  });
});

describe('cashier screen polish', () => {
  it('gives a picture its space, and a letter only a small mark', () => {
    const card = read('item-card');
    expect(card).toContain('h-24 w-full rounded-[6px] object-cover');
    expect(card).toContain('size-8 place-items-center rounded-full bg-foreground/[0.06]');
  });

  it('fits as many cards as the width allows', () => {
    const grid = 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))]';
    expect(read('menu-pane')).toContain(grid);
    expect(read('sale-screen-skeleton')).toContain(grid);
  });

  it('shows category counts quietly, without brackets', () => {
    expect(read('menu-pane')).not.toContain('(${');
  });

  it('keeps the scan icon inside its field', () => {
    const bar = readFileSync('src/components/scan/scan-bar.tsx', 'utf8');
    expect(bar).toContain('compact:pl-8');
  });

  it('says what to do with an empty cart and pairs the other ways to pay', () => {
    const cart = read('cart-pane');
    expect(cart).toContain('<ShoppingBag');
    // Discounts are two small buttons on one line, not underlined text.
    expect(cart).not.toContain('underline');
    expect(cart).toContain('mt-2 grid grid-flow-col auto-cols-fr gap-2');
  });
});
