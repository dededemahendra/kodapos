import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('phone width', () => {
  it('lets page actions wrap onto a second line', () => {
    expect(read('components/ui/page-header.tsx')).toContain(
      'max-w-full flex-wrap items-center gap-2 *:flex-wrap'
    );
  });

  it('keeps the register top bar inside the screen', () => {
    const bar = read('components/sale/register-top-bar.tsx');
    expect(bar).toContain('hidden text-sm font-semibold sm:inline');
    expect(bar).toContain('min-w-0 items-center gap-1 overflow-x-auto md:gap-2');
    expect(bar).toContain('max-md:[&_a]:px-2');
  });
});
