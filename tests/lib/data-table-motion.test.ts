import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { filterOptions, filterRows, rowId } from '../../src/components/ui/data-table-state';

const table = readFileSync(resolve(__dirname, '../../src/components/ui/data-table.tsx'), 'utf8');

describe('data table row motion', () => {
  it('identifies a row by its record, so a new row does not take over another row', () => {
    expect(rowId({ _id: 'abc' }, 0)).toBe('abc');
    expect(rowId({ name: 'no id' }, 3)).toBe('3');
  });

  it('glides rows when they reorder and fades in new ones, unless motion is reduced', () => {
    expect(table).toContain('getRowId: rowId');
    expect(table).toContain('<MotionConfig reducedMotion="user">');
    expect(table).toContain('layout="position"');
    expect(table).toContain('initial={{ opacity: 0 }}');
  });
});

describe('data table filtering', () => {
  const rows = [
    { kind: 'Kopi', state: 'Aktif' },
    { kind: 'Teh', state: 'Aktif' },
    { kind: 'Kopi', state: 'Habis' },
  ];
  const getters = {
    kind: (r: (typeof rows)[number]) => r.kind,
    state: (r: (typeof rows)[number]) => r.state,
  };

  it('offers each value once, in order, with how many rows have it', () => {
    expect(filterOptions(rows, getters.kind)).toEqual([
      { value: 'Kopi', count: 2 },
      { value: 'Teh', count: 1 },
    ]);
  });

  it('keeps rows matching any value of a column, and every filtered column', () => {
    expect(filterRows(rows, getters, {})).toHaveLength(3);
    expect(filterRows(rows, getters, { kind: ['Kopi', 'Teh'] })).toHaveLength(3);
    expect(filterRows(rows, getters, { kind: ['Kopi'], state: ['Aktif'] })).toEqual([rows[0]]);
    expect(filterRows(rows, getters, { kind: [] })).toHaveLength(3);
  });
});

describe('data table tools row', () => {
  it('leaves space above the table when there is no toolbar', () => {
    const table = readFileSync('src/components/ui/data-table.tsx', 'utf8');
    expect(table).toContain('flex justify-end px-2 pt-2 pb-3');
  });
});
