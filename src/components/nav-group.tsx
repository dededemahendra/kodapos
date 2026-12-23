'use client';

import { useLingui } from '@lingui/react';
import { Link, useRouterState } from '@tanstack/react-router';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import type { SidebarNavGroup, SidebarNavItem } from '~/components/app-shared';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '~/components/ui/sidebar';
import { cn } from '~/lib/utils';

const rowClass =
  'h-[28px] gap-[6px] rounded-[8px] px-[8px] py-0 text-[13px] font-[500] tracking-normal data-[active=true]:font-[500] [&>svg]:size-[14px]';

// Opening eases out over 200ms; closing is quicker so it never feels in the way.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** Slides its content open and shut by height, fading with it. */
function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function Caret({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 8"
      className={cn('size-[8px]! shrink-0 transition-transform', !open && '-rotate-90')}
    >
      <path d="M1 2.5h6L4 6z" fill="currentColor" />
    </svg>
  );
}

export function NavGroup({ label, items }: SidebarNavGroup) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { i18n } = useLingui();
  const { isMobile, setOpenMobile } = useSidebar();
  // `matches` = on this page or a nested page; `exact` = this page only.
  const matches = (p?: string) => !!p && (path === p || path.startsWith(`${p}/`));
  const exact = (p?: string) => !!p && path === p;
  // Defer the Sheet close to the next tick so React finishes the navigation
  // click handler first — closing synchronously can race with AnimatePresence
  // exit animations inside the Sheet, causing a removeChild DOM error.
  const closeMobile = () => {
    if (isMobile) setTimeout(() => setOpenMobile(false), 0);
  };

  const [expanded, setExpanded] = useState(true);

  return (
    <SidebarGroup className={cn('px-[12px] py-0', label && 'mt-[17px]')}>
      {label && (
        <SidebarGroupLabel asChild>
          <button
            type="button"
            aria-expanded={expanded}
            className="mb-[2px] h-[28px] gap-[6px] rounded-[8px] px-[9px] text-[12px] [font-weight:500] tracking-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-heading"
            onClick={() => setExpanded((v) => !v)}
          >
            {i18n._(label)}
            <Caret open={expanded} />
          </button>
        </SidebarGroupLabel>
      )}
      <Reveal open={!label || expanded}>
        <SidebarMenu className="gap-px">
          {items.map((item) =>
            item.subItems?.length ? (
              <CollapsibleNavItem
                closeMobile={closeMobile}
                exact={exact}
                item={item}
                key={item.path ?? item.title.id}
                matches={matches}
              />
            ) : (
              <SidebarMenuItem key={item.path ?? item.title.id}>
                <SidebarMenuButton asChild className={rowClass} isActive={matches(item.path)}>
                  <Link onClick={closeMobile} to={item.path as string}>
                    {item.icon}
                    <span>{i18n._(item.title)}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </Reveal>
    </SidebarGroup>
  );
}

function CollapsibleNavItem({
  item,
  matches,
  exact,
  closeMobile,
}: {
  item: SidebarNavItem;
  matches: (p?: string) => boolean;
  exact: (p?: string) => boolean;
  closeMobile: () => void;
}) {
  const { i18n } = useLingui();
  const subItems = item.subItems ?? [];
  const sectionActive = subItems.some((s) => matches(s.path));
  const [open, setOpen] = useState(sectionActive);

  // Auto-open when navigating into this section (SPA nav doesn't remount).
  useEffect(() => {
    if (sectionActive) setOpen(true);
  }, [sectionActive]);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        aria-expanded={open}
        className={rowClass}
        isActive={sectionActive && !open}
        onClick={() => setOpen((o) => !o)}
      >
        {item.icon}
        <span className="truncate">{i18n._(item.title)}</span>
        <Caret open={open} />
      </SidebarMenuButton>
      <Reveal open={open}>
        <SidebarMenuSub className="mx-0 translate-x-0 gap-px border-0 py-0 pt-px pr-0 pl-[18px]">
          {subItems.map((sub) => (
            <SidebarMenuSubItem key={sub.path ?? sub.title.id}>
              <SidebarMenuSubButton
                asChild
                className="h-[28px] translate-x-0 gap-[6px] rounded-[8px] px-[8px] text-[13px] font-[500] tracking-normal text-sidebar-foreground [&>svg]:size-[14px] [&>svg]:text-current"
                isActive={exact(sub.path)}
              >
                <Link onClick={closeMobile} to={sub.path as string}>
                  {sub.icon}
                  <span>{i18n._(sub.title)}</span>
                </Link>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </Reveal>
    </SidebarMenuItem>
  );
}
