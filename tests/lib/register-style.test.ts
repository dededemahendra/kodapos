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
});
