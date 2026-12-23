import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync('src/routes/_pos/kitchen.tsx', 'utf8');

describe('kitchen page', () => {
  it('groups tickets under a heading per stage, with a count', () => {
    expect(page).toContain("status: 'new'");
    expect(page).toContain("status: 'ready'");
    expect(page).toContain('{group.tickets.length}');
  });

  it('drops the green outline and tint from ready cards', () => {
    expect(page).not.toContain('border-success');
    expect(page).not.toContain('bg-success/5');
  });

  it('keeps a small button at the foot of the card, still easy to tap', () => {
    expect(page).not.toContain('w-full');
    expect(page).toContain('mt-auto');
    expect(page).toContain('h-9');
  });
});
