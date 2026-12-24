import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('sign-in and sign-up pages', () => {
  it('gives sign-up its own page on the shared flow', () => {
    const signup = read('routes/_public/signup.tsx');
    expect(signup).toContain('intent="signup"');
    expect(signup).not.toContain('throw redirect');
    expect(read('routes/_public/signin.tsx')).toContain('intent="signin"');
  });

  it('starts from a choice of method, with a link across to the other page', () => {
    const flow = read('components/auth/auth-flow.tsx');
    expect(flow).toContain("mode === 'choose'");
    expect(flow).toContain('to="/signup"');
    expect(flow).toContain('to="/signin"');
    expect(flow).toContain('to="/terms"');
    expect(flow).toContain('to="/privacy"');
  });

  it('sends every start-free link to sign-up', () => {
    for (const file of readdirSync('src/components/marketing')) {
      const links = read(`components/marketing/${file}`).split('to="/').slice(1);
      for (const link of links) {
        if (link.slice(0, 400).split('</Link>')[0]?.includes("'start_free'")) {
          expect(`${file} ${link.slice(0, 7)}`).toBe(`${file} signup"`);
        }
      }
    }
  });
});
