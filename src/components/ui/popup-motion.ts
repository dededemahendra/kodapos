/**
 * How a centred pop-up arrives and leaves, after Linear: a fast fade with a
 * slight scale from the middle. No sliding, which fights the centring.
 */
export const popupMotion =
  'duration-150 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.97] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.97] motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:zoom-out-100';
