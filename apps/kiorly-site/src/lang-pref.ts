/**
 * Language memory and the root/legacy redirect rule of the Kiorly site (founder, 29 Nov 2026). Pure functions plus guarded storage; bundled into the
 * root/404 script (client-lang) and the page script (client). Default language is Arabic: the browser's Accept-Language is NOT consulted.
 *   - /ar/ and /en/ are real pages; an explicit one always wins and is remembered (localStorage `kiorly-lang` + cookie of the same name);
 *   - the root (and any other unprefixed path, e.g. the 404 page) goes to /{remembered}/ else /ar/, keeping the query string and hash;
 *   - a prefixed path is never redirected, so there is no loop.
 */
export type PrefLang = 'ar' | 'en';
export const LANG_KEY = 'kiorly-lang';
export const DEFAULT_LANG: PrefLang = 'ar';
export const isPrefLang = (v: unknown): v is PrefLang => v === 'ar' || v === 'en';

interface Store { localStorage: Pick<Storage, 'getItem' | 'setItem'>; document: { cookie: string }; location: { protocol: string } }
const browser = (): Store | undefined => (typeof window === 'undefined' ? undefined : (window as unknown as Store));

export function readLang(w: Store | undefined = browser()): PrefLang | null {
  if (!w) return null;
  try { const v = w.localStorage.getItem(LANG_KEY); if (isPrefLang(v)) return v; } catch { /* storage blocked */ }
  try { const m = new RegExp(`(?:^|;\\s*)${LANG_KEY}=(ar|en)(?:;|$)`).exec(w.document.cookie); if (m) return m[1] as PrefLang; } catch { /* cookies blocked */ }
  return null;
}

export function storeLang(l: PrefLang, w: Store | undefined = browser()): void {
  if (!w) return;
  try { w.localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked */ }
  try { w.document.cookie = `${LANG_KEY}=${l}; Path=/; Max-Age=31536000; SameSite=Lax${w.location.protocol === 'https:' ? '; Secure' : ''}`; } catch { /* cookies blocked */ }
}

/** Where an unprefixed URL must go, or null when it is already under /ar or /en. */
export function redirectTarget(loc: { pathname: string; search?: string; hash?: string }, stored: PrefLang | null): string | null {
  if (/^\/(ar|en)(\/|$)/.test(loc.pathname)) return null;
  const lang = stored ?? DEFAULT_LANG;
  const rest = loc.pathname === '/' || loc.pathname === '/index.html' ? '/' : loc.pathname;
  return `/${lang}${rest}${loc.search ?? ''}${loc.hash ?? ''}`;
}

/** The same page in the other language (the two home pages mirror each other), query string and hash kept. */
export function switchTarget(loc: { pathname: string; search?: string; hash?: string }, to: PrefLang): string {
  const rest = loc.pathname.replace(/^\/(ar|en)(?=\/|$)/, '') || '/';
  return `/${to}${rest.startsWith('/') ? rest : `/${rest}`}${loc.search ?? ''}${loc.hash ?? ''}`;
}
