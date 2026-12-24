import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { popupMotion } from '../../src/components/ui/popup-motion';

describe('pop-up motion', () => {
  it('stays centred: fades and grows a little, with no sliding', () => {
    expect(popupMotion).toContain('data-[state=open]:zoom-in-[0.97]');
    expect(popupMotion).toContain('data-[state=open]:fade-in-0');
    expect(popupMotion).not.toContain('slide-');
  });

  it('is quick, eases out, and only fades for people who want less motion', () => {
    expect(popupMotion).toContain('duration-150');
    expect(popupMotion).toContain('ease-[cubic-bezier(0.25,0.46,0.45,0.94)]');
    expect(popupMotion).toContain('motion-reduce:data-[state=open]:zoom-in-100');
  });

  it('is shared by forms and warnings', () => {
    for (const name of ['dialog', 'alert-dialog']) {
      const source = readFileSync(`src/components/ui/${name}.tsx`, 'utf8');
      expect(source, name).toContain('popupMotion');
      expect(source, name).not.toContain('slide-');
    }
  });
});
