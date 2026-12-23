import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

const views = [
  'routes/_pos/recipes.tsx',
  'routes/_pos/inventory/purchases.tsx',
  'components/inventory/purchase-order-detail.tsx',
  'components/inventory/movement-history-sheet.tsx',
  'components/customer/customer-detail-sheet.tsx',
];

describe('record details', () => {
  it('open in the right-hand panel, not over the page', () => {
    for (const view of views) {
      expect(read(view), view).toContain('<DetailPanel');
      expect(read(view), view).not.toContain('<SheetContent');
    }
  });

  it('has a place for the panel beside the page', () => {
    expect(read('routes/_pos.tsx')).toContain('<DetailPanelSlot />');
  });

  it('stays a sheet where there is no room for a column', () => {
    const panel = read('components/ui/detail-panel.tsx');
    expect(panel).toContain('useIsMobile');
    expect(panel).toContain('<SheetContent');
  });

  it('drops one record’s typing when another is picked', () => {
    // The page behind stays usable, so a customer can be swapped mid-form.
    expect(read('components/customer/customer-detail-sheet.tsx')).toContain('[open, customerId]');
    expect(read('routes/_pos/recipes.tsx')).toContain('key={editRow.itemId}');
  });
});
