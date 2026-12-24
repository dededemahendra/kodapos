import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('shapes', () => {
  it('gives the reservation date picker the corners of the field beside it', () => {
    const page = read('routes/_pos/reservations.tsx');
    expect(page).toContain('className="rounded-[8px] compact:rounded-[8px]"');
  });

  it('draws the cart quantity buttons as circles', () => {
    const row = read('components/sale/cart-line-row.tsx');
    expect(row).not.toContain('size="sm"');
    expect(row.match(/size="icon-sm"/g)).toHaveLength(3);
    expect(row.match(/rounded-full/g)).toHaveLength(3);
  });
});

describe('option chips', () => {
  const files = [
    'components/sale/modifier-picker-dialog.tsx',
    'components/public/item-picker-sheet.tsx',
  ];

  it('fill on hover and sink on press, like outline buttons', () => {
    for (const file of files) {
      const source = read(file);
      expect(source, file).not.toContain('hover:border-ring');
      expect(source, file).toContain('hover:bg-accent');
      expect(source, file).toContain('pressClass');
    }
  });

  it('has round quantity buttons in the register picker', () => {
    const dialog = read('components/sale/modifier-picker-dialog.tsx');
    expect(dialog).not.toContain('size="sm"');
    expect(dialog.match(/size="icon-sm"/g)).toHaveLength(2);
  });
});

describe('hold order form', () => {
  it('spaces its fields apart', () => {
    const dialog = read('components/sale/hold-order-dialog.tsx');
    expect(dialog).toMatch(
      /<FieldGroup className="gap-4 compact:gap-\[14px\]">\s*<Field>[\s\S]*<\/Field>\s*<\/FieldGroup>/
    );
  });
});
