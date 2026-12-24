import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('forecast page', () => {
  const page = read('routes/_pos/forecast.tsx');

  it('lists demand in the shared table with the shared toolbar', () => {
    expect(page).toContain('<Toolbar');
    expect(page).toContain('<DataTable');
    expect(page).not.toContain('rounded-xl border bg-card p-4');
  });

  it('keeps the shopping list in a box, so one set of table tools is on the page', () => {
    expect(page.match(/<DataTable/g)).toHaveLength(1);
    expect(page).toContain('<SettingsSection');
  });

  it('gives reasons without a long dash', () => {
    expect(read('components/forecast/render-driver.tsx')).not.toContain('—');
  });
});
