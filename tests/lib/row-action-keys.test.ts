import { describe, expect, it } from 'vitest';
import { actionForKey, shortcutLabel } from '../../src/components/ui/row-action-keys';

const items = [
  { id: 'edit', shortcut: 'E' },
  { id: 'archive', shortcut: 'Backspace' },
  { id: 'x' },
];
const press = (key: string, mods = {}) =>
  actionForKey(items, { key, metaKey: false, ctrlKey: false, altKey: false, ...mods })?.id;

describe('row action shortcuts', () => {
  it('runs the action for its key, in either case', () => {
    expect(press('e')).toBe('edit');
    expect(press('E')).toBe('edit');
  });

  it('treats Delete like Backspace', () => {
    expect(press('Backspace')).toBe('archive');
    expect(press('Delete')).toBe('archive');
  });

  it('leaves unknown keys and browser shortcuts alone', () => {
    expect(press('z')).toBeUndefined();
    expect(press('e', { metaKey: true })).toBeUndefined();
    expect(press('e', { ctrlKey: true })).toBeUndefined();
  });

  it('shows Backspace as a symbol', () => {
    expect(shortcutLabel('Backspace')).toBe('⌫');
    expect(shortcutLabel('E')).toBe('E');
  });
});
