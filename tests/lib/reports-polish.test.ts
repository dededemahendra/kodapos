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
    expect(read('route.tsx')).toContain('<ReportPicker');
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

describe('report pickers', () => {
  const src = (path: string) => readFileSync(`src/components/reports/${path}`, 'utf8');

  it('choose the report from one grouped menu, not a row of tabs', () => {
    expect(read('route.tsx')).not.toContain('<nav');
    expect(src('report-picker.tsx')).toContain('<DropdownMenuContent');
    expect(src('report-picker.tsx')).toContain('REPORT_TABS');
  });

  it('keep the date choices inside one button', () => {
    const picker = src('range-picker.tsx');
    expect(picker.indexOf('<PopoverContent')).toBeLessThan(picker.indexOf('PRESET_LABELS.map'));
  });
});

describe('report dates', () => {
  it('stay on the open report when they change', () => {
    const hook = readFileSync('src/components/reports/use-report-range.ts', 'utf8');
    const reports = hook.slice(0, hook.indexOf('useAllOutletsRange'));
    expect(reports.match(/to: path/g)).toHaveLength(2);
  });
});

describe('ledger metrics', () => {
  it('adds how many entries, the average sale and the net margin, three to a row', () => {
    const page = read('export.tsx');
    for (const key of ['count', 'average', 'margin']) expect(page).toContain(`key: '${key}'`);
    expect(page).toContain('<ReportStats\n            threeUp');
  });
});
