import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = 'src/routes/_pos/reports';
const read = (file: string) => readFileSync(`${dir}/${file}`, 'utf8');
const pages = readdirSync(dir).filter((f) => f !== 'route.tsx');

describe('report pages', () => {
  const layout = read('route.tsx');

  it('share one row for the dates, the export buttons and the table tools', () => {
    expect(layout).toContain('id="report-actions"');
    expect(layout).toContain('id="table-tools"');
    for (const page of pages) expect(read(page), page).not.toContain('justify-end gap-2');
  });

  it('hides the dates where they change nothing', () => {
    expect(layout).toContain("'/reports/reconciliation'");
  });

  it('use no long dashes', () => {
    for (const page of pages) {
      const shown = read(page).replace(/^\s*\/\/.*$/gm, '');
      expect(shown, page).not.toContain('—');
    }
  });

  it('draws figures and lists with the shared boxes', () => {
    for (const page of [
      'index.tsx',
      'margin.tsx',
      'expenses.tsx',
      'other-income.tsx',
      'export.tsx',
    ]) {
      expect(read(page), page).toContain('<ReportStats');
    }
    for (const page of ['profit-loss.tsx', 'reconciliation.tsx', 'export.tsx']) {
      expect(read(page), page).toContain('<SettingsSection');
    }
    for (const page of pages) expect(read(page), page).not.toMatch(/<Card\b|rounded-xl/);
  });
});

describe('report page chrome', () => {
  const src = (path: string) => readFileSync(`src/${path}`, 'utf8');

  it('titles each tab by its own name', () => {
    expect(src('components/app-header.tsx')).toContain('REPORT_TABS');
    expect(read('route.tsx')).toContain('REPORT_TABS');
  });

  it('sits at the same height on every tab', () => {
    expect(read('route.tsx')).toContain('data-app-list');
    expect(src('styles/globals.css')).toContain('main:has([data-app-list])');
  });

  it('leaves room for the icon in the receipt code field', () => {
    expect(read('orders.tsx')).toContain('compact:pl-8');
  });

  it('names payment methods in the ledger table', () => {
    expect(read('export.tsx')).toContain('methodLabel(row.original.method)');
  });
});
