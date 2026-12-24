import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('warning pop-ups', () => {
  it('get the same compact sizing as other pop-ups', () => {
    expect(read('styles/globals.css')).toContain("[role='alertdialog'] *");
  });

  it('use our buttons, with a quiet cancel like the forms', () => {
    const dialog = read('components/ui/alert-dialog.tsx');
    expect(dialog).not.toContain('buttonVariants');
    expect(dialog).toContain('variant="ghost"');
    expect(dialog).toContain('compact:p-[20px]');
  });

  it('paint actions that destroy something red', () => {
    expect(read('components/menu/confirm-archive.tsx')).toContain('variant="destructive"');
    expect(read('components/sale/receipt-preview.tsx')).toMatch(
      /<AlertDialogAction\s+variant="destructive"/
    );
    expect(read('components/sale/sale-screen.tsx')).toMatch(
      /<AlertDialogAction\s+variant="destructive"/
    );
  });
});
