import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FeatureList } from './feature-menu';

const ITEM =
  'flex h-[56px] items-center border-b text-[17px] font-medium text-foreground active:text-heading data-[status=active]:text-heading';

/** Full-screen page list behind the menu button on phones. */
export function MobileMenu() {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t`Tutup menu` : t`Buka menu`}
        onClick={() => setOpen(!open)}
        className="-mr-[12px] flex size-[44px] items-center justify-center text-foreground"
      >
        {open ? <X className="size-[20px]" /> : <Menu className="size-[20px]" />}
      </button>
      {open ? (
        <nav
          id="mobile-menu"
          className="absolute inset-x-0 top-full h-[calc(100dvh-65px)] overflow-y-auto border-t bg-background px-[24px]"
        >
          <FeatureList className={ITEM} onPick={close} />
          <Link to="/pricing" className={ITEM} onClick={close}>
            <Trans>Harga</Trans>
          </Link>
          <Link to="/changelog" className={ITEM} onClick={close}>
            <Trans>Pembaruan</Trans>
          </Link>
          <Link to="/contact" className={ITEM} onClick={close}>
            <Trans>Kontak</Trans>
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
