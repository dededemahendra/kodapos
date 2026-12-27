import { Trans } from '@lingui/react/macro';
import { Link, useLocation } from '@tanstack/react-router';
import {
  ArrowRight,
  Boxes,
  ChartNoAxesColumn,
  ChevronDown,
  CreditCard,
  Heart,
  type LucideIcon,
  MessageCircle,
  QrCode,
  Users,
} from 'lucide-react';
import { lazy, type ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { useLocale } from '~/components/locale-provider';
import { featureBySlug } from '~/content/marketing/features';
import { localized } from '~/lib/localized';
import { cn } from '~/lib/utils';

/** The feature pages in the order a cafe meets them. The large menu adds a picture of each. */
const ITEMS: { slug: string; icon: LucideIcon; text: ReactNode }[] = [
  {
    slug: 'register',
    icon: CreditCard,
    text: <Trans>Kasir cepat, QRIS, struk, printer, dan shift kas.</Trans>,
  },
  {
    slug: 'orders',
    icon: QrCode,
    text: <Trans>Meja, pesan mandiri lewat QR, reservasi, dan layar dapur.</Trans>,
  },
  {
    slug: 'stock',
    icon: Boxes,
    text: <Trans>Inventaris, resep dan HPP, limbah, pembelian, dan pemasok.</Trans>,
  },
  {
    slug: 'reports',
    icon: ChartNoAxesColumn,
    text: <Trans>Penjualan, margin, laba rugi, dan prakiraan.</Trans>,
  },
  {
    slug: 'customers',
    icon: Heart,
    text: <Trans>Pelanggan, poin dan hadiah, promo, dan kartu hadiah.</Trans>,
  },
  {
    slug: 'team',
    icon: Users,
    text: <Trans>Staf, peran, jam kerja, shift, dan banyak outlet.</Trans>,
  },
  {
    slug: 'ai',
    icon: MessageCircle,
    text: <Trans>Tanya soal penjualan, menu terlaris, atau belanja bahan.</Trans>,
  },
];

/** Loaded when the menu first opens, since every public page has this menu. */
const MenuPicture = lazy(() => import('./menu-picture'));

const CLOSES = 160;
/** A click this soon after the pointer opened the menu meant "open", not "close". */
const SAME_GESTURE = 400;

/** Opens under the pointer, on a click, or from the keyboard. */
export function FeatureMenu({ className }: { className: string }) {
  const { locale } = useLocale();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState('ai');
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openedAt = useRef(0);
  const here = pathname.startsWith('/features');

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes the menu
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
    };
    const onPress = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPress);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  const show = () => {
    clearTimeout(timer.current);
    if (open) return;
    setShown('ai');
    setOpen(true);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only watches the pointer and focus; the button inside opens the menu
    <div
      ref={root}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return;
        if (!open) openedAt.current = event.timeStamp;
        show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(false), CLOSES);
      }}
      onBlur={(event) => {
        // Focus moved on to another control, not merely away from the window.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="feature-menu"
        data-status={here ? 'active' : undefined}
        onClick={(event) => {
          if (!open) show();
          else if (event.timeStamp - openedAt.current > SAME_GESTURE) setOpen(false);
        }}
        className={cn(className, 'h-[72px] cursor-pointer gap-[4px]', open && 'text-heading')}
      >
        <Trans>Fitur</Trans>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-[14px] transition-transform duration-150 motion-reduce:transition-none',
            open && 'rotate-180'
          )}
          strokeWidth={1.75}
        />
      </button>
      {open ? (
        <div
          id="feature-menu"
          className="mk-menu absolute inset-x-0 top-full max-h-[calc(100dvh-73px)] overflow-y-auto border-b bg-background shadow-[0_24px_48px_rgb(0_0_0/0.4)]"
        >
          <div className="mx-auto grid max-w-[1440px] gap-[32px] px-[24px] py-[24px] lg:grid-cols-[1fr_400px] lg:px-[48px]">
            <div>
              <ul className="grid grid-cols-2 gap-[4px]">
                {ITEMS.map(({ slug, icon: Icon, text }) => (
                  <li key={slug}>
                    <Link
                      to="/features/$slug"
                      params={{ slug }}
                      onClick={() => setOpen(false)}
                      onPointerEnter={() => setShown(slug)}
                      onFocus={() => setShown(slug)}
                      className="group flex h-full gap-[14px] rounded-[10px] p-[12px] transition-colors duration-150 hover:bg-card data-[status=active]:bg-card"
                    >
                      <span className="flex size-[36px] shrink-0 items-center justify-center rounded-[8px] bg-secondary text-muted-foreground transition-colors duration-150 group-hover:text-heading">
                        <Icon aria-hidden="true" className="size-[17px]" strokeWidth={1.75} />
                      </span>
                      <span className="text-[14px]/[20px]">
                        <span className="block font-medium text-heading">
                          {localized(featureBySlug(slug)?.navLabel ?? { id: '', en: '' }, locale)}
                        </span>
                        <span className="text-[13px]/[20px] text-muted-foreground">{text}</span>
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/features"
                    activeOptions={{ exact: true }}
                    onClick={() => setOpen(false)}
                    className="group flex h-full min-h-[64px] items-center gap-[14px] rounded-[10px] p-[12px] text-[14px]/[20px] font-medium text-foreground transition-colors duration-150 hover:bg-card hover:text-heading data-[status=active]:bg-card"
                  >
                    <span className="flex size-[36px] shrink-0 items-center justify-center">
                      <ArrowRight
                        aria-hidden="true"
                        className="size-[17px] transition-transform duration-150 group-hover:translate-x-[2px] motion-reduce:transition-none"
                        strokeWidth={1.75}
                      />
                    </span>
                    <Trans>Semua fitur</Trans>
                  </Link>
                </li>
              </ul>
            </div>
            <div
              aria-hidden="true"
              inert
              className="relative hidden min-h-[264px] overflow-clip rounded-[10px] bg-card select-none lg:block"
            >
              <div className="mk-lit mk-lit-small absolute inset-0">
                <Suspense>
                  <MenuPicture key={shown} slug={shown} />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The same pages as an opening list, for the phone menu. */
export function FeatureList({ className, onPick }: { className: string; onPick: () => void }) {
  const { locale } = useLocale();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(pathname.startsWith('/features'));
  return (
    <div className="border-b">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="feature-list"
        onClick={() => setOpen(!open)}
        className={cn(className, 'w-full justify-between border-b-0')}
      >
        <Trans>Fitur</Trans>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-[18px] text-muted-foreground transition-transform duration-150 motion-reduce:transition-none',
            open && 'rotate-180'
          )}
          strokeWidth={1.75}
        />
      </button>
      {open ? (
        <ul id="feature-list" className="pb-[12px]">
          {ITEMS.map(({ slug, icon: Icon }) => (
            <li key={slug}>
              <Link
                to="/features/$slug"
                params={{ slug }}
                onClick={onPick}
                className="flex h-[48px] items-center gap-[14px] text-[16px] text-muted-foreground active:text-heading data-[status=active]:text-heading"
              >
                <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                {localized(featureBySlug(slug)?.navLabel ?? { id: '', en: '' }, locale)}
              </Link>
            </li>
          ))}
          <li>
            <Link
              to="/features"
              activeOptions={{ exact: true }}
              onClick={onPick}
              className="flex h-[48px] items-center gap-[14px] text-[16px] text-foreground active:text-heading"
            >
              <ArrowRight aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
              <Trans>Semua fitur</Trans>
            </Link>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
