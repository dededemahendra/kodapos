import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

// Opening eases out over 200ms; closing is quicker so it never feels in the way.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// The surrounding flex gap, so a closing item takes its share of it along.
const Gap = createContext(0);

/** A list whose items slide in and out. Items must be `RevealItem`s with a key. */
export function RevealList({ children }: { children: ReactNode }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [gap, setGap] = useState(0);
  useLayoutEffect(() => {
    const parent = anchor.current?.parentElement;
    if (parent) setGap(Number.parseFloat(getComputedStyle(parent).rowGap) || 0);
  }, []);

  return (
    <Gap.Provider value={gap}>
      <span ref={anchor} hidden />
      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </MotionConfig>
    </Gap.Provider>
  );
}

export function RevealItem({ children }: { children: ReactNode }) {
  const gap = useContext(Gap);
  // Clip only while moving, so focus rings are whole once it has settled.
  const [moving, setMoving] = useState(false);
  const closed = { height: 0, opacity: 0, marginTop: -gap };

  return (
    <motion.div
      className={moving ? 'flow-root overflow-hidden' : 'flow-root'}
      initial={closed}
      animate={{ height: 'auto', opacity: 1, marginTop: 0 }}
      exit={{ ...closed, transition: { duration: 0.15, ease: EASE_OUT } }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      onAnimationStart={() => setMoving(true)}
      onAnimationComplete={() => setMoving(false)}
    >
      {children}
    </motion.div>
  );
}

/** Slides one block open and shut, fading with it. */
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return <RevealList>{open && <RevealItem key="content">{children}</RevealItem>}</RevealList>;
}
