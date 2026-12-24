import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { focusPopup } from '../../src/components/ui/open-focus';

function open(first: 'field' | 'button') {
  const preventDefault = vi.fn();
  const focus = vi.fn();
  const element = { matches: () => first === 'field' };
  const content = { focus, querySelector: () => element };
  focusPopup({ preventDefault, currentTarget: content } as unknown as Event);
  return { preventDefault, focus };
}

describe('opening a pop-up', () => {
  it('outlines no button: the pop-up itself takes focus', () => {
    const { preventDefault, focus } = open('button');
    expect(preventDefault).toHaveBeenCalled();
    expect(focus).toHaveBeenCalled();
  });

  it('still puts the cursor in a form that starts with a text field', () => {
    const { preventDefault, focus } = open('field');
    expect(preventDefault).not.toHaveBeenCalled();
    expect(focus).not.toHaveBeenCalled();
  });

  it('works this way for forms and warnings', () => {
    for (const name of ['dialog', 'alert-dialog']) {
      const source = readFileSync(`src/components/ui/${name}.tsx`, 'utf8');
      expect(source, name).toContain('onOpenAutoFocus={focusPopup}');
      expect(source, name).toContain('focus:outline-none');
    }
  });
});
