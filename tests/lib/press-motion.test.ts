import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pillClass } from '../../src/components/ui/pill';
import { pressClass } from '../../src/components/ui/press';

describe('press motion', () => {
  it('shrinks a little, quickly, and not for people who asked for less motion', () => {
    expect(pressClass).toContain('active:scale-[0.96]');
    expect(pressClass).toContain('motion-reduce:active:scale-100');
    expect(pressClass).toContain('duration-100');
    // The scale has to be in the transition list, or it snaps.
    expect(pressClass).toMatch(/transition-\[[^\]]*\bscale\b/);
  });

  it('is felt on buttons, pills and cashier cards, but not on text links', () => {
    const button = readFileSync('src/components/ui/button.tsx', 'utf8');
    expect(button).toContain('${pressClass}');
    expect(button).toContain("link: 'active:scale-100");
    expect(pillClass).toContain('active:scale-[0.96]');
    expect(readFileSync('src/components/sale/item-card.tsx', 'utf8')).toContain('pressClass');
  });
});
