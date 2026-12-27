import { isDemoFrame } from './demo/frame';

export type Locale = 'id' | 'en';

export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'id', label: 'Indonesia' },
];

export const DEFAULT_LOCALE: Locale = 'id';
/** Kept twice: on the device, and in a cookie so the server can answer in it. */
export const LOCALE_KEY = 'kodapos.locale';

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === 'id' || value === 'en' ? value : DEFAULT_LOCALE;
}

/** The language chosen on this device, if one was. */
export function getStoredLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(LOCALE_KEY);
    return stored ? normalizeLocale(stored) : null;
  } catch {
    return null;
  }
}

const COOKIE_ATTRIBUTES = ';path=/;max-age=31536000;samesite=lax';

export function storeLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
    // The sample app may switch its own language, but not the visitor's.
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in every browser
    if (!isDemoFrame()) document.cookie = `${LOCALE_KEY}=${locale}${COOKIE_ATTRIBUTES}`;
  } catch {
    /* ignore (private mode, etc.) */
  }
}

/**
 * Runs in <head>. A device that chose its language before there was a cookie gets
 * one here and asks for the page again, once, instead of showing it in the wrong
 * language first. With cookies off nothing is reloaded; LocaleProvider switches.
 */
export const LOCALE_SCRIPT = `(function(){try{
if(window.parent!==window)return;
var l=localStorage.getItem('${LOCALE_KEY}'),c='${LOCALE_KEY}='+l;
function has(){return('; '+document.cookie+';').indexOf('; '+c+';')>=0}
if((l!=='id'&&l!=='en')||has())return;
document.cookie=c+'${COOKIE_ATTRIBUTES}';
if(l!==document.documentElement.lang&&has())location.reload();
}catch(e){}})();`;
