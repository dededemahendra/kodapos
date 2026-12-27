import { type PointerEvent, useEffect, useLayoutEffect, useRef } from 'react';
import { cn } from '~/lib/utils';
import { motionIsReduced } from './motion';
import type { WordmarkScene } from './wordmark-scene';

const LETTERS =
  '-ml-[0.069em] block leading-[0.8] font-semibold tracking-[-0.065em] whitespace-nowrap bg-clip-text text-transparent [font-size:var(--wordmark-size,24vw)]';

const NAME = 'kodapos';
/** Empty space before the k, and how far the s passes the text's own edge, at 100px. */
const BEFORE = 6.9;
const AFTER = 2.5;

/**
 * The name set as wide as the column, cropped at the foot of the page. A soft light
 * follows the pointer across it. Decoration only, so screen readers skip it.
 *
 * It is flat text first. As the reader nears it, three.js is fetched and solid
 * letters take its place (`data-solid`); where that cannot work, the text stays.
 * After "Footer Wordmark" by @vora-aryan on 21st.dev.
 */
export function Wordmark() {
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure) return;
    // Written straight to the element, so resizing never renders again.
    const fill = () => {
      const width = measure.getBoundingClientRect().width;
      if (width === 0) return;
      // Edge to edge by its ink, so it lines up with the text above.
      const natural = width - BEFORE + AFTER;
      box.style.setProperty('--wordmark-size', `${(box.clientWidth / natural) * 100}px`);
    };
    fill();
    const resize = new ResizeObserver(fill);
    resize.observe(box);
    document.fonts?.ready.then(fill);
    return () => resize.disconnect();
  }, []);

  // Its own observer: on phones it is too short to ever rise past the margin that
  // `reveal` keeps at the bottom of the screen.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || motionIsReduced() || !('IntersectionObserver' in window)) return;
    if (box.getBoundingClientRect().top < window.innerHeight) return;
    box.setAttribute('data-wait', '');
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        box.removeAttribute('data-wait');
        box.setAttribute('data-seen', '');
        seen.disconnect();
      },
      { threshold: 0.25 }
    );
    seen.observe(box);
    return () => seen.disconnect();
  }, []);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<WordmarkScene | null>(null);

  useEffect(() => {
    // Keeps three.js out of the server's bundle, which never runs this.
    if (import.meta.env.SSR) return;
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas || !('IntersectionObserver' in window)) return;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;

    let gone = false;
    let onScreen = false;
    const cleanups: (() => void)[] = [];

    const build = async () => {
      const { createWordmarkScene } = await import('./wordmark-scene');
      if (gone) return;
      const scene = createWordmarkScene(canvas, {
        accent: getComputedStyle(box).getPropertyValue('--primary').trim(),
        // Letters already read as flat text do not leave and come back.
        intro: !onScreen && !motionIsReduced(),
      });
      sceneRef.current = scene;
      const lost = () => box.removeAttribute('data-solid');
      canvas.addEventListener('webglcontextlost', lost);
      const size = () => {
        const frame = canvas.getBoundingClientRect();
        scene.resize(
          { width: box.clientWidth, height: box.clientHeight },
          (frame.width - box.clientWidth) / 2,
          frame.height - box.clientHeight
        );
      };
      const resize = new ResizeObserver(size);
      resize.observe(box);
      size();
      scene.setVisible(onScreen);
      box.setAttribute('data-solid', '');
      cleanups.push(() => {
        resize.disconnect();
        canvas.removeEventListener('webglcontextlost', lost);
        box.removeAttribute('data-solid');
        sceneRef.current = null;
        scene.dispose();
      });
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        build().catch(() => {}); // No WebGL, or no network: the flat name stays.
      },
      { rootMargin: '1000px' }
    );
    const view = new IntersectionObserver(
      ([entry]) => {
        onScreen = Boolean(entry && entry.intersectionRatio >= 0.2);
        sceneRef.current?.setVisible(onScreen);
      },
      { threshold: [0, 0.2] }
    );
    near.observe(box);
    view.observe(box);
    return () => {
      gone = true;
      near.disconnect();
      view.disconnect();
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = boxRef.current;
    if (!box || event.pointerType === 'touch') return;
    const { left, top } = box.getBoundingClientRect();
    const at = { x: event.clientX - left, y: event.clientY - top };
    box.style.setProperty('--wx', `${at.x}px`);
    box.style.setProperty('--wy', `${at.y}px`);
    if (!motionIsReduced()) sceneRef.current?.point(at);
  };

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      onPointerMove={follow}
      onPointerLeave={() => sceneRef.current?.point(null)}
      className="group/wordmark relative h-[calc(var(--wordmark-size,24vw)*0.7)] select-none [--wx:50%] [--wy:0px]"
    >
      <span
        ref={measureRef}
        className="invisible absolute top-0 left-0 text-[100px] font-semibold tracking-[-0.065em] whitespace-nowrap"
      >
        {NAME}
      </span>
      <div className="absolute inset-0 overflow-hidden transition-opacity duration-400 group-data-solid/wordmark:opacity-0">
        <div className="mk-rise relative mt-[calc(var(--wordmark-size,24vw)*0.06)]">
          <span className={cn(LETTERS, 'mk-ink')}>{NAME}</span>
          <span
            className={cn(
              LETTERS,
              'mk-ink-lit absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/wordmark:opacity-100 motion-reduce:hidden'
            )}
          >
            {NAME}
          </span>
        </div>
      </div>
      {/* Wider and taller than the name, for letters that lean out of its frame. */}
      <canvas
        ref={canvasRef}
        className="mk-solid pointer-events-none absolute opacity-0 transition-opacity duration-400 group-data-solid/wordmark:opacity-100 bottom-0 -left-[24px] h-[calc(100%+var(--wordmark-size,24vw)*0.08)] w-[calc(100%+48px)] md:-left-[60px] md:w-[calc(100%+120px)]"
      />
    </div>
  );
}
