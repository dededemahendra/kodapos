import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync('src/routes/_pos/time-clock.tsx', 'utf8');

describe('time clock page', () => {
  it('shows one view at a time, chosen from the toolbar pills', () => {
    expect(page).toContain('<Toolbar');
    for (const view of ['attendance', 'hours', 'payroll']) {
      expect(page).toContain(`value: '${view}'`);
    }
    expect(page).not.toContain('space-y-8');
  });

  it('lists staff in one divided list, not a card each', () => {
    expect(page).toContain('divide-y');
    expect(page).not.toContain('bg-card p-4');
  });

  it('keeps the row buttons quiet, so nine of them do not shout', () => {
    expect(page).not.toMatch(/<Button type="button" onClick=\{\(\) => onClockIn/);
  });

  it('shares one period between hours and payroll', () => {
    expect(page.match(/useState<Preset>/g)).toHaveLength(1);
  });

  it('drops back to attendance when the viewer stops being the owner', () => {
    expect(page).toContain("const shown: View = isOwner ? view : 'attendance';");
    expect(page).not.toMatch(/\{view === '/);
  });
});
