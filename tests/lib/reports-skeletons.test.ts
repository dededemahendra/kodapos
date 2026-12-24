import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = 'src/routes/_pos/reports';
const read = (file: string) => readFileSync(`${dir}/${file}`, 'utf8');
const pages = readdirSync(dir).filter((f) => f !== 'route.tsx');
const tables = [
  'sales',
  'products',
  'payments',
  'cashiers',
  'margin',
  'expenses',
  'other-income',
  'export',
];

describe('report loading states', () => {
  it('use shapes that match each page, not the general ones', () => {
    for (const page of pages) {
      expect(read(page), page).not.toMatch(/ListSkeleton|SummaryRowsSkeleton|StatCardsSkeleton/);
    }
  });

  it('load tables as their own columns', () => {
    for (const name of tables) {
      expect(read(`${name}.tsx`), name).toContain('data={data');
      expect(read(`${name}.tsx`), name).not.toContain('if (data === undefined)');
    }
  });

  it('keep the figure boxes in place while they load', () => {
    const ui = readFileSync('src/components/reports/report-ui.tsx', 'utf8');
    expect(ui).toContain('item.value === undefined');
    for (const page of [
      'index.tsx',
      'margin.tsx',
      'expenses.tsx',
      'other-income.tsx',
      'export.tsx',
    ]) {
      expect(read(page), page).not.toContain(": '-',\n          },");
    }
  });
});
