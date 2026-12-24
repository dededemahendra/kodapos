import { Trans, useLingui } from '@lingui/react/macro';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '~/components/ui/button';
import {
  panelState,
  registerPanel,
  setPanelShown,
  subscribePanel,
  togglePanel,
} from '~/components/ui/detail-panel-store';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet';
import { useIsMobile } from '~/hooks/use-mobile';
import { cn } from '~/lib/utils';

const SLOT_ID = 'detail-panel-slot';

const usePanel = () => useSyncExternalStore(subscribePanel, panelState, panelState);

/** A window with a bar on its right; the bar thins to a line as the panel closes. */
function PanelIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="2.75"
        width="12"
        height="10.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="8.5"
        y="5.25"
        width="3"
        height="5.5"
        rx="0.75"
        fill="currentColor"
        className={cn(
          'origin-right transition-transform duration-200 ease-out [transform-box:fill-box]',
          !open && 'scale-x-[0.33]'
        )}
      />
    </svg>
  );
}

/** Shows and hides the side panel, on pages that have one. */
export function DetailPanelToggle() {
  const { t } = useLingui();
  const { available, shown } = usePanel();
  if (!available) return null;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t`Panel samping`}
      aria-pressed={shown}
      className="size-7 border bg-secondary"
      onClick={togglePanel}
    >
      <PanelIcon open={shown} />
    </Button>
  );
}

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
  const { t } = useLingui();
  const isMobile = useIsMobile();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById(SLOT_ID)), []);
  const docked = !isMobile && slot !== null;
  const panelShown = usePanel().shown;
  const visible = docked && panelShown;

  useEffect(() => (docked ? registerPanel() : undefined), [docked]);

  // Picking a record brings the panel out; the page closing it puts it away.
  const wasOpen = useRef(open);
  // biome-ignore lint/correctness/useExhaustiveDependencies: another record must bring the panel out again.
  useEffect(() => {
    if (open) setPanelShown(true);
    else if (wasOpen.current) setPanelShown(false);
    wasOpen.current = open;
  }, [open, recordKey]);

  // Hiding it from the header lets the record go, so its row can open it again.
  const wasShown = useRef(panelShown);
  useEffect(() => {
    if (wasShown.current && !panelShown && open) onOpenChange(false);
    wasShown.current = panelShown;
  }, [panelShown, open, onOpenChange]);

  // Kept while the panel closes, after the record itself is already gone.
  const last = useRef({ title, subtitle, recordKey, children });
  if (open) last.current = { title, subtitle, recordKey, children };

  useEffect(() => {
    if (!visible) return;
    function onKeyDown(e: KeyboardEvent) {
      // A dialog or menu that was on top has already used this press.
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      setPanelShown(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible]);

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

  // Shown from the header with nothing picked.
  const empty = panelShown && !open;

  return createPortal(
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 'auto' }}
          exit={{ width: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="flex overflow-hidden"
        >
          <aside
            aria-label={t`Panel samping`}
            {...(open ? { role: 'dialog', 'aria-modal': false } : {})}
            tabIndex={-1}
            ref={(el) => {
              // Move focus in once, without pulling it away on later renders.
              if (el && open && !el.dataset.focused) {
                el.dataset.focused = 'true';
                el.focus({ preventScroll: true });
              }
            }}
            className="my-2 mr-2 flex w-[360px] shrink-0 flex-col overflow-hidden rounded-[10px] border border-panel-border bg-panel outline-none xl:w-[420px] [--border:var(--panel-pill-active)] [&_.bg-card]:bg-transparent"
          >
            {empty ? (
              <p className="px-4 pt-10 text-center text-[13px] text-muted-foreground">
                <Trans>Pilih baris untuk melihat detail.</Trans>
              </p>
            ) : (
              <>
                <div className="px-4 pt-3 pb-2">
                  <h2 className="truncate text-sm font-semibold">{last.current.title}</h2>
                  {last.current.subtitle ? (
                    <p className="text-xs text-muted-foreground">{last.current.subtitle}</p>
                  ) : null}
                  <p className="sr-only">{description}</p>
                </div>
                <div
                  key={last.current.recordKey}
                  className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 text-[13px]"
                >
                  {last.current.children}
                </div>
              </>
            )}
          </aside>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    slot
  );
}
