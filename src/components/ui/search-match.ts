export function matchesSearch(label: string, search: string): boolean {
  return label.toLowerCase().includes(search.trim().toLowerCase());
}
