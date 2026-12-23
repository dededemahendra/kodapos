import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const calendar = readFileSync('src/components/ui/calendar.tsx', 'utf8');

describe('date picker days', () => {
  it('are all round, including today and ranges', () => {
    expect(calendar).not.toMatch(/rounded-(md|none|[lr]-md)\b.*data-\[range/);
    expect(calendar).not.toMatch(
      /(range_start|range_middle|range_end|today):[^)]*rounded-(md|none|[lr]-)/
    );
    expect(calendar).toContain('rounded-full');
    // In the desktop app buttons are 28px tall, so the width has to match.
    expect(calendar).toContain('compact:w-[28px] compact:min-w-[28px]');
  });

  it('have space between them', () => {
    expect(calendar).toContain("weekdays: cn('flex gap-1'");
    expect(calendar).toContain("week: cn('mt-1 flex w-full gap-1'");
  });
});
