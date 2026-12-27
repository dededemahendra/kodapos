import { useLingui } from '@lingui/react/macro';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '~/components/locale-provider';
import { DEMO_FRAME } from '~/lib/demo/frame';
import { cn } from '~/lib/utils';
import { SCREENS } from './live-screens';

/**
 * The real app on a sample cafe, not a drawing of it: every screen, menu and
 * dialog works. Nothing typed here leaves the page.
 *
 * The page shows a picture of the screen at once, and only loads the app for
 * someone who points at it. Retake them with `node scripts/demo-poster.mjs`.
 * Some stay on their one screen; see `SCREENS` and router.tsx.
 */
export function LiveApp({ screen }: { screen: keyof typeof SCREENS }) {
  const { src, only, ask } = SCREENS[screen];
  const poster = `/demo/${screen}`;
  const { t } = useLingui();
  const { locale } = useLocale();
  const frame = useRef<HTMLIFrameElement>(null);
  /** Where the picture was clicked, to pass on once the app is there. */
  const clicked = useRef<{ x: number; y: number }>(null);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const [used, setUsed] = useState(false);

  // Shown once the screen has its data and its charts are drawn, so that it stands still.
  useEffect(() => {
    if (!wanted || ready) return;
    let before = '';
    let asked = false;
    const timer = setInterval(() => {
      const page = frame.current?.contentDocument;
      if (
        page?.querySelector('main, header') &&
        !page.querySelector('[role=status].min-h-screen')
      ) {
        const now = page.body.innerHTML;
        const settled = now === before;
        before = now;
        if (!settled) return;
        if (ask && !asked) {
          asked = true;
          // The send button has no words on it; the suggestions do.
          const suggestions = [...page.querySelectorAll<HTMLElement>('main main button')];
          suggestions.filter((button) => button.innerText.trim())[1]?.click();
          return;
        }
        frame.current?.contentWindow?.addEventListener('click', () => setUsed(true));
        setReady(true);
        if (clicked.current) {
          const target = page.elementFromPoint(clicked.current.x, clicked.current.y);
          target?.closest<HTMLElement>('a, button')?.click();
        }
      }
    }, 250);
    return () => clearInterval(timer);
  }, [wanted, ready, ask]);

  return (
    <div data-used={used || undefined} className="absolute inset-0">
      {wanted ? (
        <iframe
          key={locale}
          ref={frame}
          name={DEMO_FRAME}
          data-only={only}
          src={src}
          title={t`Aplikasi kasir dengan data kafe contoh`}
          onFocus={() => setUsed(true)}
          className={cn('absolute inset-0 size-full border-0 bg-background', !ready && 'invisible')}
        />
      ) : null}
      {!ready ? (
        <button
          type="button"
          aria-label={t`Coba aplikasinya`}
          aria-busy={wanted}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setWanted(true)}
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            // The window may be scaled down. A key press has no place on the picture.
            const scale = box.width / e.currentTarget.offsetWidth;
            if (e.detail)
              clicked.current = {
                x: (e.clientX - box.left) / scale,
                y: (e.clientY - box.top) / scale,
              };
            setWanted(true);
            setUsed(true);
          }}
          className="absolute inset-0 size-full cursor-default bg-background"
        >
          <picture>
            <source media="(min-width: 1680px)" srcSet={`${poster}-${locale}-full.webp`} />
            <source media="(min-width: 1200px)" srcSet={`${poster}-${locale}-wide.webp`} />
            <source media="(min-width: 768px)" srcSet={`${poster}-${locale}-medium.webp`} />
            <img
              src={`${poster}-${locale}-small.webp`}
              alt=""
              fetchPriority="high"
              className="size-full object-cover object-left-top"
            />
          </picture>
        </button>
      ) : null}
    </div>
  );
}
