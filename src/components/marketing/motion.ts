import type { CSSProperties } from 'react';

/**
 * Motion for the public pages. The movements themselves are CSS, in
 * marketing.css; this only says when a part of the page has been reached.
 *
 * The server sends everything visible. A part still below the screen is hidden
 * once the browser takes over (`data-wait`), then plays once when it is reached
 * (`data-seen`). A part already on screen is left alone, so nothing blinks.
 * The top of a page has `data-seen` in its markup and plays as it loads.
 */
let observer: IntersectionObserver | undefined;

function show(entries: IntersectionObserverEntry[]) {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    observer?.unobserve(target);
    target.removeAttribute('data-wait');
    target.setAttribute('data-seen', '');
  }
}

export function motionIsReduced() {
  return (
    document.documentElement.dataset.motion === 'reduced' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Pass as a `ref`. */
export function reveal(node: HTMLElement | null) {
  if (!node || motionIsReduced() || !('IntersectionObserver' in window)) return;
  if (node.getBoundingClientRect().top < window.innerHeight) return;
  observer ??= new IntersectionObserver(show, { rootMargin: '0px 0px -12% 0px' });
  node.removeAttribute('data-seen');
  node.setAttribute('data-wait', '');
  observer.observe(node);
  return () => observer?.unobserve(node);
}

/** When a movement starts, and the gap between items that follow one another. */
export function timing(at: number, step?: number) {
  return {
    '--at': `${at}ms`,
    ...(step === undefined ? {} : { '--step': `${step}ms` }),
  } as CSSProperties;
}
