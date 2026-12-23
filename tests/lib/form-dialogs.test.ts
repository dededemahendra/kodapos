import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { matchesSearch } from '../../src/components/ui/search-match';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.tsx') && !f.startsWith('components/ui/'))
  .map((f) => ({ name: f, source: readFileSync(join('src', f), 'utf8') }));

const count = (source: string, tag: RegExp) => source.match(tag)?.length ?? 0;

describe('form pop-ups', () => {
  it('say what they are for under every heading', () => {
    const forms = files.filter(
      (f) =>
        f.source.includes('<DialogContent') &&
        /<form\b|<Input\b|<Select\b|<PinEntry\b/.test(f.source)
    );
    expect(forms.length).toBeGreaterThan(20);
    const missing = forms.filter(
      // The receipt preview is a printout, not a form.
      (f) =>
        !f.name.endsWith('receipt-preview.tsx') &&
        count(f.source, /<DialogDescription\b/g) < count(f.source, /<DialogTitle\b/g)
    );
    expect(missing.map((f) => f.name)).toEqual([]);
  });
});

describe('long dropdowns', () => {
  it('can be searched', () => {
    for (const name of [
      'reservations/reservation-form-dialog',
      'inventory/waste-dialog',
      'inventory/purchase-order-form-dialog',
      'sale/hold-order-dialog',
      'schedule/shift-form-dialog',
      'menu/item-edit-form',
    ]) {
      expect(readFileSync(`src/components/${name}.tsx`, 'utf8'), name).toContain('<SearchSelect');
    }
  });

  it('match any part of a name, ignoring case', () => {
    expect(matchesSearch('Dian Saputra', 'sapu')).toBe(true);
    expect(matchesSearch('Dian Saputra', ' DIAN ')).toBe(true);
    expect(matchesSearch('Dian Saputra', 'budi')).toBe(false);
    expect(matchesSearch('Dian Saputra', '')).toBe(true);
  });

  it('keeps every dropdown inside the screen', () => {
    expect(readFileSync('src/components/ui/select.tsx', 'utf8')).toContain(
      'var(--radix-select-content-available-height)'
    );
  });
});
