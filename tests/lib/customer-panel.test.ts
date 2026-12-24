import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('customer panel', () => {
  it('edits from a round icon button that still has a name', () => {
    const panel = readFileSync('src/components/customer/customer-detail-sheet.tsx', 'utf8');
    const button = panel.slice(0, panel.indexOf('<UserPen />'));
    const props = button.slice(button.lastIndexOf('<Button'));
    expect(props).toContain('size="icon-sm"');
    expect(props).toContain('variant="outline"');
    expect(props).toContain('aria-label={t`Ubah`}');
  });
});
