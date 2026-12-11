/**
 * Real product screens and the "after you join" block. The screens are captures of Kiorly Clinic running on a local database filled with the fictional demo
 * clinic (assets/shots/, 1280x800); no real person or patient appears. The application link is shown only when the platform says the applicant portal is on.
 */
import type { Lang, SiteConfig } from './config';
import { esc, sectionHead } from './html';

export const SHOTS: Record<Lang, readonly { file: string; alt: string; caption: string }[]> = {
  en: [
    { file: 'clinic-today-en', alt: 'Kiorly Clinic dashboard with the counts of today: appointments, checked in, waiting and seen', caption: 'The day at a glance' },
    { file: 'clinic-board-en', alt: 'Kiorly Clinic front desk board with the waiting queue, patients in exam rooms and free rooms', caption: 'The front desk board' },
    { file: 'clinic-appointments-en', alt: 'Kiorly Clinic appointment list with branch, status and booking source', caption: 'Appointments and where they were booked' },
  ],
  ar: [
    { file: 'clinic-today-ar', alt: 'لوحة التحكم في كيورلي كلينيك بأعداد اليوم: المواعيد والوصول والانتظار والمعاينة', caption: 'يومك في نظرة' },
    { file: 'clinic-board-ar', alt: 'لوحة الاستقبال في كيورلي كلينيك: قائمة الانتظار والمرضى في غرف الفحص والغرف الفارغة', caption: 'لوحة الاستقبال' },
  ],
};
export const SCREENS = {
  eyebrow: { ar: 'من المنتج', en: 'From the product' },
  title: { ar: 'شاشات حقيقية من كيورلي كلينيك', en: 'Real screens from Kiorly Clinic' },
  lead: { ar: 'مأخوذة من المنتج نفسه ببيانات عيادة تجريبية خيالية. لا يظهر فيها أي مريض حقيقي.', en: 'Taken from the product itself, filled with a fictional demo clinic. No real patient appears.' },
} as const;
export const APPLY = {
  title: { ar: 'بعد إرسال طلبك', en: 'After you send your request' },
  lead: { ar: 'يمكنك استكمال طلب الانضمام: يُحفظ كمسودة وأنت تكتبه، وترفع المستندات المطلوبة، وتتابع حالة المراجعة.', en: 'You can complete your application: it is saved as a draft while you write it, you upload the documents asked for, and you follow the review.' },
  closed: { ar: 'استكمال الطلب عبر الإنترنت لم يُفتح بعد. سيتواصل معك فريقنا.', en: 'Completing the application online is not open yet. Our team will contact you.' },
  open: { ar: 'استكمل طلبك', en: 'Complete your application' },
} as const;
export const APPLY_FLAG = 'kiorex.provider_applicant_portal';

export function screens(l: Lang): string {
  const items = SHOTS[l].map((s) => `<li class="shot reveal"><figure><a href="/assets/shots/${s.file}.webp"><img src="/assets/shots/${s.file}.webp" width="1280" height="800" loading="lazy" decoding="async" alt="${esc(s.alt)}"></a><figcaption>${esc(s.caption)}</figcaption></figure></li>`).join('');
  return `<section class="sec alt" id="screens" aria-labelledby="screens-h"><div class="wrap">${sectionHead('screens', SCREENS.eyebrow[l], SCREENS.title[l], SCREENS.lead[l])}<ul class="shots">${items}</ul></div></section>`;
}

/** The flags address is the platform's public one, next to the plans it already reads. Without a plans endpoint the block states that the portal is not open. */
export function applyBlock(cfg: SiteConfig, l: Lang): string {
  const flags = cfg.plansEndpoint ? new URL('flags/effective?market=EG', cfg.plansEndpoint).href.replace('/public/flags', '/flags') : '';
  const data = flags ? ` data-apply-flags="${esc(flags)}" data-apply-flag="${APPLY_FLAG}"` : '';
  return `<div class="note-box apply-next reveal"${data}><h3>${esc(APPLY.title[l])}</h3><p>${esc(APPLY.lead[l])}</p><p data-apply-closed>${esc(APPLY.closed[l])}</p><p data-apply-open hidden><a class="btn" href="${cfg.homeUrl}/${l}/apply">${esc(APPLY.open[l])}</a></p></div>`;
}
