import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  fromDateValue,
  minuteOptions,
  toDateValue,
  withPart,
} from '../../src/components/ui/time-value';

describe('date and time fields', () => {
  it('never open a browser pop-up, which cannot be styled', () => {
    const offenders = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.tsx'))
      .filter((f) =>
        /type="(time|date|datetime-local|month)"/.test(readFileSync(join('src', f), 'utf8'))
      );
    expect(offenders).toEqual([]);
  });

  it('offers minutes in fives, keeping an odd one already saved', () => {
    expect(minuteOptions('')).toHaveLength(12);
    expect(minuteOptions('08:00')).not.toContain('07');
    expect(minuteOptions('08:07').slice(0, 4)).toEqual(['00', '05', '07', '10']);
  });

  it('changes one half of a time at a time', () => {
    expect(withPart('', 'hour', '14')).toBe('14:00');
    expect(withPart('14:00', 'minute', '35')).toBe('14:35');
    expect(withPart('14:35', 'hour', '09')).toBe('09:35');
  });

  it('keeps the calendar day in the local time zone', () => {
    expect(toDateValue(new Date(2026, 11, 4))).toBe('2026-12-04');
    expect(fromDateValue('2026-12-04')?.getDate()).toBe(4);
    expect(fromDateValue('')).toBeUndefined();
  });

  it('are shaped like the inputs around them, not like pill buttons', () => {
    for (const file of [
      'components/ui/date-field.tsx',
      'components/ui/time-picker.tsx',
      'components/reservations/reservation-form-dialog.tsx',
    ]) {
      expect(readFileSync(join('src', file), 'utf8'), file).toContain('fieldButtonClass');
    }
  });

  it('keeps a picked value readable while hovered', () => {
    const picker = readFileSync('src/components/ui/time-picker.tsx', 'utf8');
    expect(picker).toContain('hover:text-selected-foreground');
    expect(picker).toContain('compact:h-[24px]');
    const calendar = readFileSync('src/components/ui/calendar.tsx', 'utf8');
    expect(calendar).toContain('data-[selected-single=true]:hover:text-selected-foreground');
    expect(calendar).toContain('data-[range-start=true]:hover:text-selected-foreground');
    expect(calendar).toContain('data-[range-end=true]:hover:text-selected-foreground');
  });
});
