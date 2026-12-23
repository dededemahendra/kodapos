import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8');

describe('menu item page', () => {
  const form = read('components/menu/item-edit-form.tsx');

  it('groups its fields in the same boxed rows as settings', () => {
    expect(form).toContain('<SettingsSection');
    expect(form).toContain('<SettingRow');
    expect(read('components/inventory/recipe-editor.tsx')).toContain('<SettingsSection');
  });

  it('uses the app controls, not the browser ones', () => {
    expect(form).not.toContain('<select');
    expect(form).not.toContain('type="checkbox"');
    expect(form).toContain('<Switch');
    expect(form).not.toContain('▲');
    expect(form).not.toContain('✕');
  });

  it('fills the page and keeps save in reach', () => {
    expect(form).not.toContain('max-w-4xl');
    expect(form).toContain('sticky bottom-0');
  });
});
