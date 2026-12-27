/** The recorded answers of a sample cafe, and how they are looked up. */

/** The held order the register opens with. */
export const DEMO_ORDER = 'demoheldordersfirst';

export type DemoAnswers = Record<string, unknown>;

/** Sorted, so that the order of the arguments does not matter. */
function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => [k, stable(v)])
  );
}

export function demoKey(name: string, args: Record<string, unknown>): string {
  return `${name} ${JSON.stringify(stable(args))}`;
}

const DAY = 86_400_000;

/** Moves every date in the recording by whole days, so that it ends today. */
export function moveDays(value: unknown, days: number): unknown {
  if (days === 0) return value;
  if (typeof value === 'number') {
    return value > 1.6e12 && value < 2.2e12 ? value + days * DAY : value;
  }
  if (typeof value === 'string') {
    const date = /^(\d{4}-\d{2}-\d{2})(.*)$/s.exec(value);
    if (!date) return value;
    const moved = new Date(Date.parse(`${date[1]}T00:00:00Z`) + days * DAY);
    return moved.toISOString().slice(0, 10) + date[2];
  }
  if (Array.isArray(value)) return value.map((v) => moveDays(v, days));
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, moveDays(v, days)]));
}
