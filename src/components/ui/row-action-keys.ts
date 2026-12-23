type Keyed = { shortcut?: string };
type KeyPress = { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean };

/** The menu action bound to a key press, ignoring browser and system chords. */
export function actionForKey<T extends Keyed>(items: T[], event: KeyPress): T | undefined {
  if (event.metaKey || event.ctrlKey || event.altKey) return undefined;
  const key = event.key === 'Delete' ? 'backspace' : event.key.toLowerCase();
  return items.find((item) => item.shortcut?.toLowerCase() === key);
}

export function shortcutLabel(shortcut: string): string {
  return shortcut === 'Backspace' ? '⌫' : shortcut;
}
