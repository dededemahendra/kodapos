/**
 * Radix focuses the first control when a pop-up opens, which outlines a button
 * nobody chose. Focus the pop-up instead; Tab then goes to the first control.
 * A leading text field keeps the focus, so typing can start straight away.
 */
export function focusPopup(event: Event) {
  const popup = event.currentTarget as HTMLElement;
  const first = popup.querySelector('input, textarea, select, button, a[href]');
  if (first?.matches('input:not([type="checkbox"]):not([type="radio"]), textarea')) return;
  event.preventDefault();
  popup.focus();
}
