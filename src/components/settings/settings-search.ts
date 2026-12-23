/** Whether a settings page answers a search, by its name or what is on it. */
export function matchesSearch(query: string, label: string, keywords: string): boolean {
  const q = query.trim().toLowerCase();
  return q === '' || `${label} ${keywords}`.toLowerCase().includes(q);
}
