import { pressClass } from '~/components/ui/press';

/** The 28px pill used for tabs and filters. */
export const pillClass = `${pressClass} inline-flex h-[28px] items-center gap-[6px] rounded-full border border-pill-border px-[10px] text-[12px] [font-weight:500] tracking-normal`;
export const pillIdleClass = 'bg-pill text-pill-foreground hover:text-heading';
export const pillActiveClass = 'bg-pill-active text-heading';
