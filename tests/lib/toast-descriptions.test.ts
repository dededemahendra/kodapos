import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withHeading } from '../../src/lib/toast-heading';

/** The text of each `toast.success(…)` call, matched bracket for bracket. */
function calls(source: string): string[] {
  return [...source.matchAll(/toast\.success\(/g)].map((m) => {
    let depth = 0;
    let i = m.index + m[0].length - 1;
    do {
      if (source[i] === '(') depth++;
      if (source[i] === ')') depth--;
      i++;
    } while (depth > 0 && i < source.length);
    return source.slice(m.index, i);
  });
}

describe('toasts', () => {
  it('explain every success under its heading', () => {
    const bare = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f))
      .flatMap((f) =>
        calls(readFileSync(join('src', f), 'utf8'))
          .filter((c) => !c.includes('description'))
          .map((c) => `${f}: ${c}`)
      );
    expect(bare).toEqual([]);
  });

  it('give a bare error a heading, with the message under it', () => {
    expect(withHeading('Gagal menyimpan.', undefined, 'Judul')).toEqual([
      'Judul',
      { description: 'Gagal menyimpan.' },
    ]);
  });

  it('leave an error that already has a description alone', () => {
    const data = { description: 'Detail', id: 'x' };
    expect(withHeading('Sudah ada judul', data, 'Judul')).toEqual(['Sudah ada judul', data]);
  });
});
