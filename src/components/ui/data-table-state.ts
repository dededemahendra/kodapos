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
