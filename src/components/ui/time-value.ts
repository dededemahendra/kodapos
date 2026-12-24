const pad = (n: number) => String(n).padStart(2, '0');

export const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));

/** Every five minutes, plus the current one if it falls between. */
export function minuteOptions(value: string): string[] {
  const fives = Array.from({ length: 12 }, (_, i) => pad(i * 5));
  const current = value.split(':')[1];
  return current && !fives.includes(current) ? [...fives, current].sort() : fives;
}

/** 'HH:MM' with the hour or the minute swapped. */
export function withPart(value: string, part: 'hour' | 'minute', picked: string): string {
  const [hour = '00', minute = '00'] = value ? value.split(':') : [];
  return part === 'hour' ? `${picked}:${minute}` : `${hour}:${picked}`;
}

// Not toISOString(), which would shift the day in zones ahead of UTC.
export function toDateValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateValue(value: string): Date | undefined {
  const [year, month, day] = value.split('-').map(Number);
  return year && month && day ? new Date(year, month - 1, day) : undefined;
}
