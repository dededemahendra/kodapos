import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const icon = readFileSync('src/assets/kodapos-logo.svg', 'utf8');

describe('favicon', () => {
  it('follows the browser between light and dark', () => {
    expect(icon).toContain('prefers-color-scheme: dark');
    expect(icon).not.toMatch(/<path[^>]*\sfill="#/);
  });

  it('is square, so tabs do not squash it', () => {
    expect(icon).toContain('viewBox="-2.5 0 48 48"');
  });
});
