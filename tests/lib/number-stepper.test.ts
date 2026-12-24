import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/globals.css', 'utf8');

describe('number input stepper', () => {
  it('is our own rounded control, not the square native one', () => {
    const rule = css.match(/input\[type='number'\]::-webkit-inner-spin-button \{[^}]*\}/)?.[0];
    expect(rule).toContain('appearance: none');
    expect(rule).toContain('border-radius: 6px');
  });

  it('shows when the field is in use, as the native one did', () => {
    expect(css).toContain("input[type='number']:hover::-webkit-inner-spin-button");
    expect(css).toContain("input[type='number']:focus::-webkit-inner-spin-button");
  });
});

describe('number input stepper look', () => {
  it('has no box until the pointer is on the arrows', () => {
    const rule = css.match(/input\[type='number'\]::-webkit-inner-spin-button \{[^}]*\}/)?.[0];
    expect(rule).toContain('background: transparent');
    expect(css).toContain("input[type='number']::-webkit-inner-spin-button:hover");
  });
});
