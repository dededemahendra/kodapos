import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet';
import { useIsMobile } from '~/hooks/use-mobile';

const SLOT_ID = 'detail-panel-slot';

/** The column beside the page where an open record is shown. */
export function DetailPanelSlot() {
  return <div id={SLOT_ID} className="hidden shrink-0 md:flex md:empty:hidden print:hidden" />;
}

/**
 * One record's detail, in a panel beside the list it came from, so another row
 * can be picked without closing it. On a phone, or on a screen with no slot, it
 * is a sheet over the page instead.
 */
export function DetailPanel({
  open,
  onOpenChange,
  title,
  subtitle,
  description,
  recordKey,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Read out by screen readers only. */
  description: ReactNode;
  /** Changes with the record, so the next one starts fresh and at the top. */
  recordKey: string | null;
  children: ReactNode;
}) {
  const isMobile = useIsMobile();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById(SLOT_ID)), []);
  const docked = !isMobile && slot !== null;

  // What was last shown, kept while the panel fades out after its record is gone.
  const shown = useRef({ title, subtitle, recordKey, children });
  if (open) shown.current = { title, subtitle, recordKey, children };

  useEffect(() => {
    if (!open || !docked) return;
    function onKeyDown(e: KeyboardEvent) {
      // A dialog or menu that was on top has already used this press.
      if (e.key === 'Escape' && !e.defaultPrevented) onOpenChange(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, docked, onOpenChange]);

  if (!docked) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
            <SheetDescription className="sr-only">{description}</SheetDescription>
          </SheetHeader>
          <div className="mt-4 text-sm">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="detail-panel-title"
          tabIndex={-1}
          ref={(el: HTMLElement | null) => {
            // Move focus in once, without pulling it away on later renders.
            if (el && !el.dataset.focused) {
              el.dataset.focused = 'true';
              el.focus({ preventScroll: true });
            }
          }}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="mr-2 mb-2 flex w-[360px] flex-col overflow-hidden rounded-[12px] border bg-card outline-none xl:w-[420px]"
        >
          <div className="flex items-start justify-between gap-2 px-4 pt-3 pb-2">
            <div className="min-w-0">
              <h2 id="detail-panel-title" className="truncate text-sm font-semibold">
                {shown.current.title}
              </h2>
              {shown.current.subtitle ? (
                <p className="text-xs text-muted-foreground">{shown.current.subtitle}</p>
              ) : null}
              <p className="sr-only">{description}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              onClick={() => onOpenChange(false)}
            >
              <X />
            </Button>
          </div>
          <div
            key={shown.current.recordKey}
            className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 text-[13px]"
          >
            {shown.current.children}
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>,
    slot
  );
}
