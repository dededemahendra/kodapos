import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { rowId } from '../../src/components/ui/data-table-state';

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
