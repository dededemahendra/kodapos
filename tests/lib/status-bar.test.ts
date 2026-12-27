import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('workspace menu', () => {
  it('holds notifications, account and help', () => {
    const menu = read('components/outlet-switcher.tsx');
    expect(menu).toContain('<NotificationsPanel');
    expect(menu).toContain('<AccountMenuItems');
    expect(menu).toContain('footerNavLinks');
    expect(menu).toContain('Akses awal');
  });

  it('replaces the strip under the panel', () => {
    expect(existsSync('src/components/app-status-bar.tsx')).toBe(false);
    const layout = read('routes/_pos.tsx');
    expect(layout).toContain('APP_PANEL_CLASS');
    expect(read('components/app-loading-shell.tsx')).toContain(
      'md:mb-[8px] md:h-[calc(100svh-16px)]'
    );
    expect(layout).not.toContain('AppStatusBar');
  });

  it('marks unread notifications with a dot, not a count badge', () => {
    expect(read('components/outlet-switcher.tsx')).toContain('bg-destructive');
    expect(read('components/notifications-menu.tsx')).not.toContain("total > 9 ? '9+'");
  });
});

describe('workspace menu size', () => {
  it('matches the sidebar rows, submenus included', () => {
    const menu = read('components/outlet-switcher.tsx');
    expect(menu).toContain('[&_[role^=menuitem]]:h-[28px]');
    expect(menu).toContain('[&_[role^=menuitem]]:text-[13px]');
    expect(menu).toContain('[&_[role^=menuitem]_svg]:size-[14px]');
    expect(menu).toContain('subClassName={sidebarSized}');
  });
});

describe('notification count', () => {
  it('sits next to the submenu arrow', () => {
    expect(read('components/outlet-switcher.tsx')).toContain('[&>svg:last-child]:ml-0');
  });
});
