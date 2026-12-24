import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('calendar pop-ups', () => {
  it('are rounded like the boxes on the page, wherever a calendar opens', () => {
    const popover = readFileSync('src/components/ui/popover.tsx', 'utf8');
    expect(popover).toContain('has-[[data-slot=calendar]]:rounded-[12px]');
    expect(readFileSync('src/components/ui/calendar.tsx', 'utf8')).toContain(
      'data-slot="calendar"'
    );
  });

  it('tell the calendar it is inside one, so it does not paint over the corners', () => {
    expect(readFileSync('src/components/ui/popover.tsx', 'utf8')).toContain(
      'data-slot="popover-content"'
    );
  });
});
