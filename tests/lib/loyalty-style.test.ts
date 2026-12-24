import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('switches', () => {
  const toggle = read('components/ui/switch.tsx');

  it('are small, like Linear', () => {
    expect(toggle).toContain('h-[16px] w-[28px]');
    expect(toggle).toContain('size-[12px]');
  });

  it('turn indigo when on, with a white knob', () => {
    expect(toggle).toContain('data-[state=checked]:bg-toggle');
    expect(toggle).toContain('bg-white');
    expect(read('styles/globals.css')).toContain('--toggle: var(--primary);');
  });
});

describe('loyalty page', () => {
  const page = read('routes/_pos/loyalty.tsx');

  it('uses the full width, without boxed card sections', () => {
    expect(page).not.toContain('max-w-');
    expect(page).not.toContain('<Card');
    expect(page).not.toContain('<SettingsSection');
  });

  it('shows the totals first, then the settings', () => {
    expect(page.indexOf('Poin beredar')).toBeLessThan(page.indexOf('Program aktif'));
  });

  it('keeps the save bar at the end, so it leaves no gap mid-page', () => {
    expect(page.indexOf('<SaveBar')).toBeGreaterThan(page.indexOf('<RewardsSection />'));
    expect(page.indexOf('<SaveBar')).toBeGreaterThan(page.indexOf('<TopCustomers'));
  });
});
