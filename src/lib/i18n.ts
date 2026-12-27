import { type I18n, i18n, setupI18n } from '@lingui/core';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import { LOCALE_KEY, type Locale, normalizeLocale } from '~/lib/locale';
import { messages as enMessages } from '~/locales/en/messages.po';
import { messages as idMessages } from '~/locales/id/messages.po';

const messages = { id: idMessages, en: enMessages };

/**
 * The language of the first render, the same on both sides: the server takes it
 * from the visitor's cookie and writes it on <html>, and the browser reads it there.
 * LocaleProvider switches later if the device says otherwise.
 */
const rendered: Locale =
  typeof document === 'undefined' ? 'id' : normalizeLocale(document.documentElement.lang);

export const firstLocale = createIsomorphicFn()
  .server((): Locale => normalizeLocale(getCookie(LOCALE_KEY)))
  .client((): Locale => rendered);

i18n.load(messages);
i18n.activate(rendered);

// The server answers many visitors at once, so each language has its own instance there.
const onServer: Record<Locale, I18n> = {
  id: setupI18n({ locale: 'id', messages }),
  en: setupI18n({ locale: 'en', messages }),
};

/** The instance to render with. In the browser there is only the one. */
export function i18nFor(locale: Locale): I18n {
  return typeof document === 'undefined' ? onServer[locale] : i18n;
}

export { i18n };
