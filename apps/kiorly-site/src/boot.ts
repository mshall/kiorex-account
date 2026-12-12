/** Blocking micro-script in <head>: marks the document as scripted and sets the colour theme before first paint (no flash). The theme is the stored choice, else the system preference. */
const root = document.documentElement;
root.classList.add('js');
if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('rm');
let theme = '';
try { theme = localStorage.getItem('kiorly-theme') || ''; } catch { theme = ''; }
if (theme !== 'light' && theme !== 'dark') theme = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
root.setAttribute('data-theme', theme);

// Fail-safe: client.ts adds `kx-live` when it has run. If it has not within 4 s (script blocked or crashed), nothing may stay hidden behind a reveal state.
setTimeout(() => { if (!root.classList.contains('kx-live')) root.classList.add('no-anim'); }, 4000);
