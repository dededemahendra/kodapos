'use client';

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motionIsReduced } from '~/components/marketing/motion';
import { i18n } from '~/lib/i18n';
import { getStoredLocale, type Locale, storeLocale } from '~/lib/locale';

type LocaleContextValue = { locale: Locale; setLocale: (l: Locale) => void };
const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ first, children }: { first: Locale; children: ReactNode }) {
  // Starts in the language the server rendered, so the first render agrees with it.
  const [locale, setLocaleState] = useState<Locale>(first);
  // The last language asked for, which is ahead of the screen while the words fade.
  const wanted = useRef<Locale>(first);

  // The device has the last word, for when the server could not know (cookies off).
  useEffect(() => {
    const stored = getStoredLocale();
    if (stored && stored !== first) {
      wanted.current = stored;
      i18n.activate(stored);
      setLocaleState(stored);
    }
  }, [first]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(next: Locale) {
    if (next === wanted.current) return;
    wanted.current = next;
    const change = () => {
      i18n.activate(next); // <I18nProvider> re-renders <Trans>/useLingui consumers
      storeLocale(next);
      setLocaleState(next);
    };
    // The words fade over to the new language, where the browser can do that.
    if (!('startViewTransition' in document) || motionIsReduced()) change();
    else document.startViewTransition(() => flushSync(change));
  }

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider');
  return ctx;
}
