import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { matchesSearch } from '../../src/components/settings/settings-search';
import { asRowsPerPage, asWeekStart } from '../../src/lib/interface-preferences';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('settings pop-up', () => {
  it('finds a page by its name or by what is on it', () => {
    expect(matchesSearch('', 'Umum', 'bahasa')).toBe(true);
    expect(matchesSearch('umu', 'Umum', 'bahasa')).toBe(true);
    expect(matchesSearch('BAHASA', 'Umum', 'bahasa tampilan')).toBe(true);
    expect(matchesSearch('pajak', 'Umum', 'bahasa')).toBe(false);
  });

  it('opens as a pop-up, except while the outlet is still being set up', () => {
    const route = read('routes/_pos/settings/route.tsx');
    expect(route).toContain('<SettingsModal>');
    expect(route).toContain('setupCompletedAt');
  });

  it('keeps rows evenly spaced, with nothing outlined as it opens', () => {
    for (const page of ['profile', 'tax', 'receipt']) {
      expect(read(`routes/_pos/settings/${page}.tsx`), page).not.toContain('FieldGroup');
    }
    const modal = read('components/settings/settings-modal.tsx');
    expect(modal).toContain('onOpenAutoFocus');
    expect(modal).toContain('compact:pl-8');
  });

  it('switches pages without adding history, so closing goes back where you were', () => {
    const modal = read('components/settings/settings-modal.tsx');
    expect(modal).toContain('replace');
    expect(modal).toContain('history.back()');
    expect(modal).toContain('onInteractOutside');
  });
});

describe('new personal settings', () => {
  it('fall back safely on junk', () => {
    expect(asRowsPerPage('50')).toBe(50);
    expect(asRowsPerPage('7')).toBe(10);
    expect(asWeekStart('monday')).toBe(1);
    expect(asWeekStart(null)).toBe(0);
  });

  it('each changes something', () => {
    expect(read('components/ui/data-table.tsx')).toContain('getRowsPerPage()');
    expect(read('components/ui/calendar.tsx')).toContain('weekStartsOn={getWeekStart()}');
    expect(read('routes/__root.tsx')).toContain('applyInterfacePreferences()');
    expect(read('styles/globals.css')).toContain("html[data-motion='reduced']");
    expect(read('styles/globals.css')).toContain("html[data-pointer='true']");
  });

  it('no longer offers a time zone here that nothing reads', () => {
    expect(read('routes/_pos/settings/general.tsx')).not.toContain("'timezone'");
  });
});

describe('settings in the sidebar', () => {
  it('is one link into the pop-up, with no submenu of its own', () => {
    expect(read('components/app-shared.tsx')).toContain("opensAt: '/settings/general'");
    expect(read('components/nav-group.tsx')).toContain('item.subItems?.length && !item.opensAt');
  });

  it('keeps the settings pages in search and page titles', () => {
    for (const page of ['general', 'profile', 'staff', 'members', 'tax', 'receipt']) {
      expect(read('components/app-shared.tsx')).toContain(`path: '/settings/${page}'`);
    }
  });
});

describe('receipt preview', () => {
  it('stays in view while the settings beside it scroll', () => {
    // A grid column is stretched to the row's height unless told otherwise, so
    // `sticky` alone never moves.
    expect(read('routes/_pos/settings/receipt.tsx')).toContain('lg:sticky lg:top-0 lg:self-start');
  });
});

describe('settings width', () => {
  it('fills the pop-up instead of sitting in a narrow column', () => {
    expect(read('components/settings/settings-modal.tsx')).not.toContain('max-w-2xl');
    for (const page of ['general', 'profile', 'tax', 'receipt', 'staff', 'members']) {
      expect(read(`routes/_pos/settings/${page}.tsx`), page).not.toContain('max-w-2xl');
    }
  });
});

describe('scrollbars', () => {
  it('are thin everywhere', () => {
    const css = read('styles/globals.css');
    expect(css).toMatch(/::-webkit-scrollbar \{\s*width: 4px;\s*height: 4px;/);
    expect(css).toContain('scrollbar-width: thin');
  });
});
