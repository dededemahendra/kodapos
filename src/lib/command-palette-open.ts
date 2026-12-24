/** The palette listens for Cmd/Ctrl+K, so buttons open it by sending that key. */
export function openCommandPalette() {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
}
