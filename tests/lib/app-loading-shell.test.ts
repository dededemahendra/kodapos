import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sidebarOpenFrom } from '~/lib/sidebar-state';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('app loading shell', () => {
  it('is rendered from one place, so its timing runs once', () => {
    const layout = read('routes/_pos.tsx');
    expect(layout.match(/<AppLoadingShell/g)).toHaveLength(1);
    expect(layout).not.toContain('<LoadingScreen');
  });

  it('shares its frame with the app, so nothing moves when the app takes over', () => {
    for (const file of ['routes/_pos.tsx', 'components/app-loading-shell.tsx']) {
      expect(read(file)).toContain('style={APP_SIDEBAR_STYLE}');
      expect(read(file)).toMatch(/className=\{cn\([^)]*APP_PANEL_CLASS/);
    }
  });

  it('holds the words back, and slides only when motion is welcome', () => {
    const css = read('styles/globals.css');
    expect(css).toContain(
      '.app-loading-text { animation: app-loading-fade 0.3s ease-out 1.6s both; }'
    );
    expect(css).toMatch(/no-preference\) \{\s*\.app-loading-sidebar/);
  });
});

describe('sidebar state', () => {
  it('is open unless it was left closed', () => {
    expect(sidebarOpenFrom(undefined)).toBe(true);
    expect(sidebarOpenFrom('true')).toBe(true);
    expect(sidebarOpenFrom('false')).toBe(false);
  });

  it('is read back by the app and the loading shell', () => {
    const layout = read('routes/_pos.tsx');
    expect(layout).toContain('defaultOpen={firstSidebarOpen()}');
    expect(layout).toContain('sidebarOpen={firstSidebarOpen()}');
  });
});
