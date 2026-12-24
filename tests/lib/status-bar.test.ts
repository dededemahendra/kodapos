import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/components/${path}`, 'utf8');

describe('status strip', () => {
  it('holds one help menu, with the early-access note inside it', () => {
    const bar = read('app-status-bar.tsx');
    expect(bar.match(/<DropdownMenuTrigger/g)).toHaveLength(1);
    expect(bar.indexOf('Akses awal')).toBeGreaterThan(bar.indexOf('<DropdownMenuContent'));
  });

  it('marks unread notifications with a dot that stays inside the button', () => {
    const bell = read('notifications-menu.tsx');
    expect(bell).toContain('absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive');
    expect(bell).not.toContain("total > 9 ? '9+'");
  });
});
