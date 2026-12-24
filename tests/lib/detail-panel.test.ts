import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  panelState,
  registerPanel,
  setPanelShown,
  togglePanel,
} from '../../src/components/ui/detail-panel-store';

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

describe('the panel toggle', () => {
  it('is offered only while a page has a panel, and remembers whether it shows', () => {
    const off = registerPanel();
    expect(panelState()).toEqual({ available: true, shown: false });
    togglePanel();
    expect(panelState().shown).toBe(true);
    togglePanel();
    expect(panelState().shown).toBe(false);
    setPanelShown(true);
    off();
    expect(panelState()).toEqual({ available: false, shown: false });
  });

  it('sits in the page header', () => {
    expect(read('components/app-header.tsx')).toContain('<DetailPanelToggle />');
  });

  it('thins the bar in its icon as the panel closes', () => {
    const icon = read('components/ui/detail-panel.tsx');
    expect(icon).toContain('origin-right');
    expect(icon).toContain('scale-x-[0.33]');
    expect(icon).toContain('transition-transform duration-200');
  });

  it('opens by widening, so the list beside it reflows as it goes', () => {
    expect(read('components/ui/detail-panel.tsx')).toContain("animate={{ width: 'auto' }}");
  });
});

describe('the panel box', () => {
  it('stands clear of the header line above it', () => {
    expect(read('components/ui/detail-panel.tsx')).toContain('my-2 mr-2 flex w-[360px]');
  });
});

describe('the panel surface', () => {
  it('is lighter than the page beside it', () => {
    const css = read('styles/globals.css');
    expect(css).toContain('--panel: #1b1b1b;');
    expect(read('components/ui/detail-panel.tsx')).toContain('bg-panel');
  });

  it('splits a record into pill tabs without losing what was typed', () => {
    const tabs = read('components/ui/panel-tabs.tsx');
    expect(tabs).toContain('role="tab"');
    // Both stay mounted, so a half-typed recipe survives a look at the other.
    expect(tabs).toContain('hidden={tab.id !== active}');
    for (const view of [
      'routes/_pos/recipes.tsx',
      'components/customer/customer-detail-sheet.tsx',
    ]) {
      expect(read(view), view).toContain('<PanelTabs');
    }
  });
});

describe('panel headings and tables', () => {
  it('join a title without a long dash', () => {
    for (const view of views) {
      const source = read(view);
      const title = source.slice(source.indexOf('<DetailPanel'), source.indexOf('</DetailPanel>'));
      expect(title, view).not.toMatch(/title=\{[\s\S]{0,200}?—/);
    }
  });

  it('write column names as words, not capitals', () => {
    for (const view of views) expect(read(view), view).not.toContain('uppercase text-muted');
  });

  it('lists a purchase as one line per ingredient', () => {
    const page = read('routes/_pos/inventory/purchases.tsx');
    expect(page.slice(page.indexOf('function PurchaseDetailSheet'))).not.toContain('<table');
  });
});
