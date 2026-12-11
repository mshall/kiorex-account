/** Pricing, registration, demo request, contact and the demo library: a heading above the site's own live plans and lead form. */
import type { Lang, L10n } from '../config';
import { esc } from '../html';
import { MODULES } from '../content';
import { PRODUCTS } from './products';

const t = (ar: string, en: string): L10n => ({ ar, en });
export const CONVERSION: { slug: string; name: L10n; title: L10n; lead: L10n }[] = [
  { slug: 'pricing', name: t('الأسعار', 'Pricing'), title: t('أسعار كيورلي للأعمال', 'Kiorly for Business pricing'), lead: t('الباقات والأسعار تأتي من المنصة مباشرة. ما لم يعلن سعره يظهر كذلك.', 'Plans and prices come straight from the platform. What has no announced price says so.') },
  { slug: 'join', name: t('سجّل نشاطك', 'Register a business'), title: t('سجّل نشاطك في كيورلي', 'Register your business with Kiorly'), lead: t('أخبرنا عن نشاطك. إن كان لك حساب كيورلي باسبورت نربط النشاط الجديد به بعد التحقق.', 'Tell us about your business. If you already have a Kiorly Passport account, the new business is linked to it after verification.') },
  { slug: 'request-demo', name: t('اطلب عرضا', 'Request a demo'), title: t('اطلب عرضا توضيحيا', 'Request a demonstration'), lead: t('اترك بياناتك ويتواصل معك فريقنا.', 'Leave your details and our team will contact you.') },
  { slug: 'contact', name: t('تواصل معنا', 'Contact'), title: t('تواصل مع فريق كيورلي', 'Contact the Kiorly team'), lead: t('للمبيعات والمؤسسات وشركاء المستشفيات والسياحة العلاجية.', 'For sales, enterprise, hospital partners and medical travel companies.') },
  { slug: 'demos', name: t('العروض التجريبية', 'Product demos'), title: t('جرّب لوحات العمل', 'Try the dashboards'), lead: t('لوحات ببيانات تجريبية لكل منتج. لا تنشئ أي سجل.', 'Dashboards with demo data for each product. Nothing you do creates a record.') },
];

export function conversionHero(l: Lang, slug: string): string {
  const p = CONVERSION.find((x) => x.slug === slug)!;
  const demos = slug === 'demos' ? `<ul class="chips">${PRODUCTS.map((x) => `<li><a href="/${l}/${x.slug}/#dashboard">${esc(MODULES[x.id][l].name)}</a></li>`).join('')}<li><a href="/${l}/medical-tourism/#dashboard">${esc(l === 'ar' ? 'شركة السفر العلاجي' : 'Medical travel agency')}</a></li><li><a href="/${l}/financial-intelligence/#dashboard">${esc(l === 'ar' ? 'الذكاء المالي' : 'Financial Intelligence')}</a></li></ul>` : '';
  return `<section class="hero small pd-hero" id="top" aria-labelledby="hero-h"><div class="wrap"><h1 id="hero-h">${esc(p.title[l])}</h1><p class="lead">${esc(p.lead[l])}</p>${demos}</div></section>`;
}
