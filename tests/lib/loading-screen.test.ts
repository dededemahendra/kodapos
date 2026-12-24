import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('loading screen', () => {
  it('shows the logo pulsing with a word, not a made-up percentage', () => {
    const screen = readFileSync('src/components/ui/loading-screen.tsx', 'utf8');
    expect(screen).toContain('<BrandMark');
    expect(screen).toContain('animate-pulse');
    expect(screen).toContain('motion-reduce:animate-none');
    expect(screen).toContain('<Trans>Memuat…</Trans>');
    expect(screen).not.toContain('%');
    expect(existsSync('src/components/ui/loading-counter.tsx')).toBe(false);
  });
});
