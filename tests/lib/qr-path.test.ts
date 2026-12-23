import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { modulesPath, qrShape } from '../../src/components/ui/qr-path';

const grid = (rows: string[]) => (x: number, y: number) => rows[y]?.[x] === '#';
const arcs = (d: string) => d.split('A').length - 1;

describe('rounded QR code', () => {
  it('draws a lone module as a dot', () => {
    expect(arcs(modulesPath(grid(['#']), 1))).toBe(4);
  });

  it('joins neighbours into one pill, rounded only at the ends', () => {
    expect(arcs(modulesPath(grid(['##', '..']), 2))).toBe(4);
  });

  it('softens the inside corner of an L shape', () => {
    // Five outer corners round off, plus one fillet in the gap.
    expect(arcs(modulesPath(grid(['#.', '##']), 2))).toBe(6);
    expect(arcs(modulesPath(grid(['##', '#.']), 2))).toBe(6);
  });

  it('keeps the three corner squares apart from the dots', () => {
    const shape = qrShape('https://example.com/order/abc');
    expect(shape.finders).toEqual([
      [0, 0],
      [shape.size - 7, 0],
      [0, shape.size - 7],
    ]);
    expect(shape.modules).not.toContain('M0.5 0H');
  });

  it('is what the table QR dialog prints', () => {
    const dialog = readFileSync('src/components/sale/qr-print-dialog.tsx', 'utf8');
    expect(dialog).toContain('<RoundedQr');
    expect(dialog).not.toContain('qrcode.react');
  });
});
