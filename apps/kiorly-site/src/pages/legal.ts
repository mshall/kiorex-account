/**
 * Trust and policy pages of the Kiorly for Business site: privacy, terms, support, complaints, refunds, data access and status.
 *
 * Honest structure only. None of these pages carries legal text that counsel has not approved, a service time, a response time, a certification or a number.
 * Each one says plainly what is true today (what the site does and does not do), who to ask, and how. A policy that is not published yet says "not published
 * yet" in the page itself, so no link in the footer or the join form leads to nothing. When approved wording exists it replaces the `status` paragraph of the
 * page, and nothing else here has to change.
 */
import type { Lang, L10n } from '../config';
import { esc } from '../html';

const t = <T = string>(ar: T, en: T): L10n<T> => ({ ar, en });
export interface LegalPage { slug: string; name: L10n; title: L10n; lead: L10n; /** what is true today */ facts: L10n<string[]>; /** the state of the formal document */ status: L10n; }

const NOT_YET = t('النص الرسمي الكامل لم يُنشر بعد. لا نعرض هنا صياغة لم تُعتمد، وننشره في هذه الصفحة عند اعتماده.', 'The full official text is not published yet. We show no wording that has not been approved, and we will publish it on this page once it is.');

export const LEGAL: LegalPage[] = [
  { slug: 'privacy', name: t('الخصوصية', 'Privacy'), title: t('الخصوصية وبياناتك', 'Privacy and your details'), lead: t('ما نفعله ببيانات طلبك الآن، بلا صياغة قانونية لم تُعتمد.', 'What we do with your request details today, without legal wording that has not been approved.'),
    facts: t(['ما تكتبه في نموذج الانضمام يصل إلى فريق كيورلي ليتواصل معك بشأن طلبك.', 'بيانات التواصل وأرقام التراخيص تُحفظ مشفرة، ولا نتحقق من أرقام التراخيص لدى أي جهة.', 'لا نطلب كلمات مرور ولا بيانات بطاقات ولا سجلات مرضى في هذا الموقع.', 'تستطيع أن تطلب الاطلاع على بيانات طلبك أو تصحيحها أو حذفها من صفحة طلب الاطلاع على البيانات.'],
      ['What you type in the join form reaches the Kiorly team so they can contact you about your request.', 'Contact details and licence numbers are stored encrypted, and we do not check licence numbers with any authority.', 'This site asks for no passwords, no card details and no patient records.', 'You can ask to see, correct or delete your request details from the data access page.']),
    status: t('سياسة الخصوصية الكاملة: ' + NOT_YET.ar, 'The full privacy policy: ' + NOT_YET.en) },
  { slug: 'terms', name: t('الشروط', 'Terms'), title: t('شروط الاستخدام', 'Terms of use'), lead: t('ما الذي يعنيه استخدام هذا الموقع اليوم.', 'What using this site means today.'),
    facts: t(['نموذج الانضمام طلب تواصل فقط. لا ينشئ حسابا ولا عقدا ولا التزاما ماليا.', 'لا نفعّل أي خدمة قبل أن تراجع الشروط والأسعار وتوافق عليها.', 'الربط بسوق كيورلي له شروطه الخاصة، وتُعرض عليك قبل تفعيله.'],
      ['The join form is a request to be contacted only. It creates no account, no contract and no financial commitment.', 'We switch no service on before you have reviewed and accepted the terms and prices.', 'Connecting to the Kiorly marketplace has its own terms, shown to you before it is switched on.']),
    status: t('شروط الاستخدام الكاملة: ' + NOT_YET.ar, 'The full terms of use: ' + NOT_YET.en) },
  { slug: 'support', name: t('الدعم', 'Support'), title: t('الدعم والمساعدة', 'Support and help'), lead: t('كيف تصل إلى فريق كيورلي إن احتجت مساعدة.', 'How to reach the Kiorly team when you need help.'),
    facts: t(['اطلب المساعدة من صفحة التواصل، واذكر رقمك المرجعي إن كان لديك طلب انضمام.', 'الأسئلة الشائعة في الصفحة الرئيسية تجيب عن أكثر ما يُسأل عنه.', 'مواعيد الدعم ومدة الرد لم تُعلن بعد، ولذلك لا نذكر رقما لها.'],
      ['Ask for help from the contact page, and give your reference number if you have a join request.', 'The questions on the home page answer what is asked most.', 'Support hours and response times are not announced yet, so we state none.']),
    status: t('سياسة الدعم المكتوبة لم تُنشر بعد.', 'A written support policy is not published yet.') },
  { slug: 'complaints', name: t('الشكاوى', 'Complaints'), title: t('تقديم شكوى', 'Make a complaint'), lead: t('إن لم تكن راضيا عن خدمة أو رد، أخبرنا.', 'If you are not satisfied with a service or a reply, tell us.'),
    facts: t(['اكتب لنا من صفحة التواصل، واذكر ما حدث والرقم المرجعي لطلبك إن وجد.', 'يقرأ فريق كيورلي الشكوى ويرد عليك بالوسيلة التي تختارها.', 'مدة معالجة الشكاوى لم تُحدد بعد ولن نعد بمدة قبل تحديدها.'],
      ['Write to us from the contact page and say what happened, with your request reference number if you have one.', 'The Kiorly team reads the complaint and replies by the channel you choose.', 'The time to handle complaints is not set yet and we will not promise one before it is.']),
    status: t('إجراء الشكاوى المكتوب لم يُنشر بعد.', 'A written complaints procedure is not published yet.') },
  { slug: 'refunds', name: t('الاسترداد', 'Refunds'), title: t('الاسترداد والمدفوعات', 'Refunds and payments'), lead: t('ما الذي يُدفع عبر هذا الموقع.', 'What is paid through this site.'),
    facts: t(['لا يُحصَّل أي مبلغ عبر هذا الموقع.', 'الأسعار المنشورة في قسم الباقات للاطلاع، وأي رسوم أو ضرائب أو عمولة تُذكر لك في عرض السعر قبل أي التزام.', 'سياسة الاسترداد تُنشر مع الشروط وقبل أي دفع.'],
      ['No money is collected through this site.', 'Published prices in the plans section are for information, and any fees, taxes or commission are stated in the quote before any commitment.', 'The refund policy is published with the terms and before any payment.']),
    status: t('سياسة الاسترداد الكاملة: ' + NOT_YET.ar, 'The full refund policy: ' + NOT_YET.en) },
  { slug: 'data-access', name: t('طلب الاطلاع على البيانات', 'Data access'), title: t('الاطلاع على بياناتك وتصحيحها وحذفها', 'See, correct or delete your details'), lead: t('كيف تطلب ما نحتفظ به عن طلبك.', 'How to ask for what we keep about your request.'),
    facts: t(['اطلب من صفحة التواصل، واذكر الرقم المرجعي لطلبك (يبدأ بـ KL) وطريقة التواصل التي سجلتها.', 'اكتب ما تريده بالضبط: الاطلاع أو التصحيح أو الحذف.', 'مدة تنفيذ هذه الطلبات لم تُحدد بعد.'],
      ['Ask from the contact page, with your request reference number (it starts with KL) and the contact details you registered.', 'Say exactly what you want: to see, correct or delete.', 'The time to complete these requests is not set yet.']),
    status: t('إجراء طلبات البيانات المكتوب لم يُنشر بعد.', 'A written data request procedure is not published yet.') },
  { slug: 'status', name: t('حالة الخدمة', 'Service status'), title: t('حالة الخدمة', 'Service status'), lead: t('ماذا يمكنك أن تعرف عن توفر الخدمة.', 'What you can know about availability.'),
    facts: t(['لا توجد صفحة حالة عامة تُحدّث تلقائيا بعد، ولا نعرض أرقام توفر لم نقسها.', 'إن لم يعمل الموقع أو النموذج لديك، تواصل معنا وسنراجع المشكلة.'],
      ['There is no automatically updated public status page yet, and we show no availability figure we have not measured.', 'If the site or the form does not work for you, contact us and we will look into it.']),
    status: t('صفحة الحالة العامة لم تُنشر بعد.', 'A public status page is not published yet.') },
];

export const LEGAL_L = {
  contact: t('تواصل معنا', 'Contact us'), also: t('صفحات أخرى', 'Other pages'), facts: t('ما نفعله اليوم', 'What is true today'), state: t('الصياغة الرسمية', 'The official text'),
  consentLink: t('اعرف كيف نستخدم بياناتك', 'See how we use your details'),
};

export const legalPaths = (): string[] => LEGAL.map((p) => `${p.slug}/`);
/** The body of one holding page: heading, what is true, the state of the official text, and one primary action (contact). */
export function legalBody(l: Lang, p: LegalPage, email: string | null): string {
  const others = LEGAL.filter((x) => x.slug !== p.slug).map((x) => `<li><a href="/${l}/${x.slug}/">${esc(x.name[l])}</a></li>`).join('');
  return `<section class="hero small pd-hero" id="top" aria-labelledby="hero-h"><div class="wrap"><h1 id="hero-h">${esc(p.title[l])}</h1><p class="lead">${esc(p.lead[l])}</p></div></section>`
    + `<section class="sec" aria-labelledby="legal-facts"><div class="wrap narrow"><h2 id="legal-facts">${esc(LEGAL_L.facts[l])}</h2><ul class="ticks">${p.facts[l].map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`
    + `<h2>${esc(LEGAL_L.state[l])}</h2><div class="note-box" data-legal-status><p>${esc(p.status[l])}</p></div>`
    + `<p class="legal-cta"><a class="btn big" href="/${l}/contact/">${esc(LEGAL_L.contact[l])}</a>${email ? ` <a href="mailto:${esc(email)}" dir="ltr">${esc(email)}</a>` : ''}</p>`
    + `<nav aria-label="${esc(LEGAL_L.also[l])}"><h2>${esc(LEGAL_L.also[l])}</h2><ul class="chips">${others}</ul></nav></div></section>`;
}
