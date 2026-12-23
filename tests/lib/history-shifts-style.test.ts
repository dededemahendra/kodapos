import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('history and shift pages', () => {
  const orders = read('components/shift/shift-order-list.tsx');
  const shifts = read('routes/_pos/shifts.tsx');

  it('use the same table as other pages, opening a row by click', () => {
    for (const page of [orders, shifts]) {
      expect(page).toContain('<DataTable');
      expect(page).toContain('onRowClick=');
      expect(page).not.toContain('<ul className="divide-y divide-border border');
    }
  });

  it('let a row be opened from the keyboard too', () => {
    const table = read('components/ui/data-table.tsx');
    expect(table).toContain('onRowClick');
    expect(table).toContain("e.key === 'Enter' && e.target === e.currentTarget");
  });

  it('name payment methods instead of showing stored codes', () => {
    expect(orders).toContain("qris_static: 'QRIS'");
    expect(orders).not.toContain(': o.paymentMethod}');
  });

  it('keep the email button from opening the shift behind it', () => {
    expect(shifts).toContain('e.stopPropagation()');
  });

  it('drop the underlined path link on history', () => {
    expect(read('routes/_pos/history.tsx')).not.toContain('Kembali ke /sale');
  });
});
