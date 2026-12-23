import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fieldProblem } from '../../src/lib/form-errors';

const src = resolve(__dirname, '../../src');
const read = (file: string) => readFileSync(resolve(src, file), 'utf8');
const screens = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(
  (f) => f.endsWith('.tsx') && !f.startsWith('components/ui/')
);

describe('form errors', () => {
  it('names what is wrong with an invalid field', () => {
    expect(fieldProblem({ valueMissing: true })).toBe('missing');
    expect(fieldProblem({ valueMissing: false })).toBe('invalid');
  });

  it('are shown as toasts, never as text inside the form', () => {
    expect(screens.filter((f) => read(f).includes('<FieldError'))).toEqual([]);
    expect(screens.filter((f) => /\{error( \?| &&) <p/.test(read(f)))).toEqual([]);
  });

  it('replace the browser bubble everywhere a form can be submitted', () => {
    const toaster = read('components/ui/sonner.tsx');
    expect(toaster).toContain("addEventListener('invalid'");
    expect(toaster).toContain('event.preventDefault()');
    expect(read('routes/__root.tsx')).toContain('<Toaster />');
  });
});

describe('toast layout', () => {
  it('always has an icon and styles the heading, description and action', () => {
    const toaster = read('components/ui/sonner.tsx');
    for (const part of [
      'icons=',
      'success:',
      'error:',
      'title:',
      'description:',
      'actionButton:',
    ]) {
      expect(toaster).toContain(part);
    }
  });

  it('is imported from one place', () => {
    expect(screens.filter((f) => /from 'sonner'/.test(read(f)))).toEqual([]);
  });
});
