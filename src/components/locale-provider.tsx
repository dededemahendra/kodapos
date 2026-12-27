'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { i18n } from '~/lib/i18n';
import { getStoredLocale, type Locale, storeLocale } from '~/lib/locale';

type LocaleContextValue = { locale: Locale; setLocale: (l: Locale) => void };
const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ first, children }: { first: Locale; children: ReactNode }) {
  // Starts in the language the server rendered, so the first render agrees with it.
  const [locale, setLocaleState] = useState<Locale>(first);

  // The device has the last word, for when the server could not know (cookies off).
  useEffect(() => {
    const stored = getStoredLocale();
    if (stored && stored !== first) {
      i18n.activate(stored);
      setLocaleState(stored);
    }
  }, [first]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(next: Locale) {
    i18n.activate(next); // <I18nProvider> re-renders <Trans>/useLingui consumers
    storeLocale(next);
    setLocaleState(next);
  }

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider');
  return ctx;
}
