/**
 * Whether the current page has a side panel and whether it is showing. The
 * toggle in the header and the panel on the page share it.
 */
let state = { available: false, shown: false };
let panels = 0;
const listeners = new Set<() => void>();

function set(next: typeof state) {
  if (next.available === state.available && next.shown === state.shown) return;
  state = next;
  for (const listener of listeners) listener();
}

export const panelState = () => state;

export function subscribePanel(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setPanelShown(shown: boolean) {
  set({ ...state, shown });
}

export const togglePanel = () => setPanelShown(!state.shown);

/** Call when a panel mounts; the returned function when it goes. */
export function registerPanel() {
  panels += 1;
  set({ ...state, available: true });
  return () => {
    panels -= 1;
    if (panels === 0) set({ available: false, shown: false });
  };
}
