import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('pill buttons', () => {
  it('are every button, on every screen', () => {
    const button = read('components/ui/button.tsx');
    expect(button).toContain('rounded-full');
    expect(button).not.toContain('rounded-md');
  });
});

describe('incoming orders', () => {
  const page = read('routes/_pos/self-orders.tsx');

  it('keeps the time and payment quiet, with no filled badges', () => {
    expect(page).not.toContain('<Badge');
    expect(page).toContain('<StatusBadge variant="success">');
  });

  it('puts price and actions on one row at the foot of the card', () => {
    expect(page).toContain('mt-auto');
    expect(page).not.toContain('className="flex-1"');
  });

  it('uses a modest page heading', () => {
    expect(read('components/ui/page-header.tsx')).not.toContain('text-2xl');
  });
});
