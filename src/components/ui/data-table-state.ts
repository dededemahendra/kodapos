export type TableViewState = 'loading' | 'empty' | 'data';

// Maps the Convex useQuery contract (undefined while loading) plus row count
// to the branch DataTable should render. Pure so it can be tested without a DOM.
export function tableViewState<T>(data: T[] | undefined): TableViewState {
  if (data === undefined) return 'loading';
  if (data.length === 0) return 'empty';
  return 'data';
}

/**
 * Keys a row by its record, so sorting and inserting move the same row element.
 * Rows without an `_id` (computed report lines) fall back to their position.
 */
export function rowId(row: unknown, index: number): string {
  return (row as { _id?: string } | null)?._id ?? String(index);
}

export type FilterGetters<T> = Record<string, (row: T) => string>;
export type Filters = Record<string, string[]>;

/** The distinct values a column holds, alphabetical, with how many rows each has. */
export function filterOptions<T>(rows: T[], get: (row: T) => string) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(get(row), (counts.get(get(row)) ?? 0) + 1);
  return [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

/** Any of the picked values within a column; all filtered columns together. */
export function filterRows<T>(rows: T[], getters: FilterGetters<T>, filters: Filters): T[] {
  const active = Object.entries(filters).filter(([id, values]) => values.length && getters[id]);
  return rows.filter((row) =>
    active.every(([id, values]) => values.includes((getters[id] as (row: T) => string)(row)))
  );
}
