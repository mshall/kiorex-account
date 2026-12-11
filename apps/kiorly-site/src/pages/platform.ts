/**
 * Platform capability pages. Each says where the capability stands; none claims a live integration, certification, saving or outcome that has not been
 * confirmed. Examples are labelled. Arabic needs a native review.
 */
import type { Block, SolutionPage, SolutionCopy } from './solutions';
import type { Pair } from './types';

type C = [name: string, h1: string, lead: string, blocks: Block[], faq: Pair[]];
const make = (slug: string, icon: string, preview: boolean, type: string, ar: C, en: C): SolutionPage => {
  const copy = ([name, h1, lead, blocks, faq]: C, prefix: string): SolutionCopy => ({ name, title: `${name} | ${prefix}`, description: lead, h1, lead, blocks, faq });
  return { slug, icon, preview, join: { module: 'ENTERPRISE', type }, copy: { ar: copy(ar, 'كيورلي للأعمال'), en: copy(en, 'Kiorly for Business') } };
};
const cards = (id: string, title: string, items: Pair[]): Block => ({ kind: 'cards', id, title, items });
const chips = (id: string, title: string, items: string[], note?: string): Block => ({ kind: 'chips', id, title, items, ...(note ? { note } : {}) });
const flow = (id: string, title: string, items: string[], note?: string): Block => ({ kind: 'flow', id, title, items, ...(note ? { note } : {}) });

export const PLATFORM_PAGES: SolutionPage[] = [
  make('identity', 'passport', false, 'OTHER',
    ['الهوية الموحدة', 'هوية واحدة، وأدوار كثيرة', 'حساب كيورلي باسبورت واحد للمريض والطبيب وصاحب النشاط، مع صلاحيات منفصلة لكل سياق.', [
      chips('kinds', 'أنواع الهوية', ['المريض', 'الممارس', 'المؤسسة', 'المنشأة', 'الفرع', 'فريق العمل']),
      cards('terms', 'خمسة أشياء مختلفة', [['الهوية', 'من أنت.'], ['العضوية', 'في أي جهة تعمل.'], ['الملكية', 'ما الذي تملكه.'], ['الدخول', 'كيف تثبت أنك أنت.'], ['التفويض', 'ما يحق لك فعله هنا والآن.']]),
      flow('doctor', 'مثال: طبيب خيالي', ['يملك عيادة', 'يملك معملا', 'يعمل في عيادتين مستقلتين', 'يعمل في مستشفيات', 'يستخدم كيورلي كمريض'], 'هوية واحدة ومساحات عمل منفصلة. مشاركة الهوية لا تكشف بيانات جهة لأخرى.'),
    ], [['هل يرى صاحب العمل سجلي كمريض؟', 'لا. سياق المريض منفصل.']]],
    ['Unified identity', 'One identity, many roles', 'One Kiorly Passport account for the patient, the doctor and the business owner, with separate access for each context.', [
      chips('kinds', 'Kinds of identity', ['Patient', 'Practitioner', 'Organisation', 'Facility', 'Branch', 'Workforce']),
      cards('terms', 'Five different things', [['Identity', 'Who you are.'], ['Membership', 'Where you work.'], ['Ownership', 'What you own.'], ['Authentication', 'How you prove it is you.'], ['Authorisation', 'What you may do here and now.']]),
      flow('doctor', 'Example: a fictional doctor', ['Owns a clinic', 'Owns a laboratory', 'Works at two independent clinics', 'Works at hospitals', 'Uses Kiorly as a patient'], 'One identity, separate workspaces. Sharing an identity does not expose one organisation’s data to another.'),
    ], [['Can an employer see my record as a patient?', 'No. The patient context is separate.']]]),
  make('calendar', 'clinic', true, 'PHYSICIAN',
    ['التقويم الموحد', 'التزاماتك في صورة واحدة', 'يمنع تعارض المواعيد بين الأنظمة المشاركة، ويظهر الانشغال دون تفاصيل المرضى.', [
      { kind: 'week', id: 'week', title: 'أسبوع توضيحي', days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'], rows: [['صباحا', ['عيادة', 'مستشفى', 'عيادة', 'جراحة', 'متاح']], ['مساء', ['استشارة', 'متاح', 'عيادة', 'متاح', 'وقت خاص']]], note: 'مثال توضيحي.' },
      cards('how', 'كيف يعمل', [['انشغال فقط', 'لا أسماء ولا تشخيص خارج جهتها.'], ['منع التعارض', 'داخل الأنظمة المشاركة.'], ['وقت خاص', 'تحجبه دون ذكر السبب.']]),
    ], [['هل يرى ما خارج المنظومة؟', 'لا نضمن ذلك.']]],
    ['Unified calendar', 'Your commitments in one picture', 'Prevents clashes between participating systems and shows you as busy without patient details.', [
      { kind: 'week', id: 'week', title: 'An illustrative week', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], rows: [['Morning', ['Clinic', 'Hospital', 'Clinic', 'Surgery', 'Free']], ['Evening', ['Telemedicine', 'Free', 'Clinic', 'Free', 'Personal']]], note: 'Illustration.' },
      cards('how', 'How it works', [['Busy, nothing more', 'No names or diagnoses outside their organisation.'], ['Clash prevention', 'Within participating systems.'], ['Personal blocks', 'Block time without giving a reason.']]),
    ], [['Does it see bookings elsewhere?', 'That is not guaranteed.']]]),
  make('ai', 'growth', true, 'OTHER',
    ['مساعد كيورلي', 'مستشار لعملك، والقرار لك', 'يجيب عن أسئلة التشغيل من بياناتك المصرح بها، ويعرض دليله، ولا يتخذ قرارا طبيا أو ماليا.', [
      chips('questions', 'أسئلة يصمم للإجابة عنها', ['لماذا قل دخلي؟', 'ما الذي يقترب من انتهاء صلاحيته؟', 'أي تحاليل تأخرت؟', 'أي فرع أقل أداء؟', 'ما أولوياتي اليوم؟']),
      flow('evidence', 'كيف يعرض الإجابة', ['البيانات', 'التحليل', 'الدليل', 'التوصية', 'موافقتك', 'الأثر المتوقع', 'النتيجة المتحققة إن توفرت']),
    ], [['هل هو متاح الآن؟', 'ليس للعموم بعد.'], ['هل يقرر وحده؟', 'لا.']]],
    ['Kiorly assistant', 'An adviser for your business; you decide', 'Answers operating questions from data you are allowed to see, shows its evidence, and makes no clinical or financial decision.', [
      chips('questions', 'Questions it is designed to answer', ['Why did revenue fall?', 'What is close to expiry?', 'Which tests are delayed?', 'Which branch is behind?', 'What should I do first today?']),
      flow('evidence', 'How an answer is laid out', ['Data', 'Analysis', 'Evidence', 'Recommendation', 'Your approval', 'Expected effect', 'Verified outcome, when there is one']),
    ], [['Is it available now?', 'Not generally yet.'], ['Does it act on its own?', 'No.']]]),
  make('financial-intelligence', 'recon', true, 'OTHER',
    ['الذكاء المالي', 'اعرف أين يربح عملك وأين يتسرب', 'الإيراد والتحصيل والتكلفة والهامش حسب الفرع والمنتج. يختلف التوفر حسب المنتج والباقة.', [
      { kind: 'dashboard', id: 'dashboard', title: 'أمثلة حسب المنتج', tabs: [
        { name: 'العيادة', kpis: [{ label: 'هامش المساهمة', value: 31, unit: '٪' }, { label: 'مستحقات', value: 12 }], chart: { title: 'الهامش (أرقام توضيحية)', points: [27, 29, 28, 31, 30, 31], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'فرع تجريبي أ', state: 'أعلى' }, { title: 'فرع تجريبي ب', state: 'أقل' }] },
        { name: 'المعمل', kpis: [{ label: 'تكلفة التحليل', value: 42 }, { label: 'تحاليل بهامش سالب', value: 2 }], chart: { title: 'التكلفة (أرقام توضيحية)', points: [46, 45, 44, 44, 43, 42], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'تحليل تجريبي', state: 'يراجع' }] },
        { name: 'الأسنان', kpis: [{ label: 'ساعات الكرسي المشغولة', value: 68, unit: '٪' }, { label: 'خطط متوقفة', value: 3 }], chart: { title: 'الإشغال (أرقام توضيحية)', points: [61, 63, 66, 64, 70, 68], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'كرسي 2', state: 'أقل استخداما' }] }] },
      chips('measures', 'المؤشرات', ['الإيراد', 'التحصيل', 'المستحقات', 'المصروفات', 'التكلفة المباشرة', 'الربحية', 'تقادم التأمين', 'تسرب الإيراد']),
    ], [['هل كل مؤشر متاح في كل منتج؟', 'لا. اسأل عن منتجك.']]],
    ['Financial Intelligence', 'See where your business earns and where it leaks', 'Revenue, collections, cost and margin by branch and product. Availability depends on the product and plan.', [
      { kind: 'dashboard', id: 'dashboard', title: 'Examples by product', tabs: [
        { name: 'Clinic', kpis: [{ label: 'Contribution margin', value: 31, unit: '%' }, { label: 'Receivables', value: 12 }], chart: { title: 'Margin (example figures)', points: [27, 29, 28, 31, 30, 31], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'Demo branch A', state: 'Ahead' }, { title: 'Demo branch B', state: 'Behind' }] },
        { name: 'Lab', kpis: [{ label: 'Cost per test', value: 42 }, { label: 'Tests below cost', value: 2 }], chart: { title: 'Cost (example figures)', points: [46, 45, 44, 44, 43, 42], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'Demo test', state: 'Review' }] },
        { name: 'Dental', kpis: [{ label: 'Chair hours used', value: 68, unit: '%' }, { label: 'Stalled plans', value: 3 }], chart: { title: 'Utilisation (example figures)', points: [61, 63, 66, 64, 70, 68], axis: ['1', '2', '3', '4', '5', '6'] }, items: [{ title: 'Chair 2', state: 'Underused' }] }] },
      chips('measures', 'Measures', ['Revenue', 'Collections', 'Receivables', 'Expenses', 'Direct costs', 'Profitability', 'Insurance ageing', 'Revenue leakage']),
    ], [['Is every measure available in every product?', 'No. Ask about yours.']]]),
  make('action-center', 'check', true, 'OTHER',
    ['مركز الإجراءات', 'من الملاحظة إلى النتيجة المتحققة', 'توصيات لها مالك وموافقة وأثر، مع تمييز واضح بين الموصى به والمنفذ.', [
      flow('cycle', 'دورة الإجراء', ['رصد', 'فحص', 'تحليل', 'توصية', 'موافقة', 'إسناد', 'تنفيذ', 'قياس', 'تحقق']),
      cards('examples', 'أمثلة', [['صيدلية', 'أصناف تقترب من الانتهاء.'], ['معمل', 'نتائج متأخرة.'], ['أشعة', 'جهاز أقل استخداما.'], ['أسنان', 'متابعات غير مجدولة.'], ['تمريض', 'نقص في الفريق.'], ['سياحة علاجية', 'باقة غير رابحة.']]),
    ], [['هل تغيير الحالة يعني وفرا تحقق؟', 'لا. الوفر يثبت بالقياس.']]],
    ['Business Action Center', 'From a signal to a verified result', 'Recommendations with an owner, an approval and a trail, keeping recommended and done clearly apart.', [
      flow('cycle', 'The cycle', ['Detect', 'Investigate', 'Analyse', 'Recommend', 'Approve', 'Assign', 'Execute', 'Measure', 'Verify']),
      cards('examples', 'Examples', [['Pharmacy', 'Items close to expiry.'], ['Lab', 'Delayed results.'], ['Radiology', 'An underused machine.'], ['Dental', 'Follow-ups not booked.'], ['Nursing', 'A staffing gap.'], ['Medical travel', 'A package losing money.']]),
    ], [['Does a status change mean a saving?', 'No. A saving is shown by measurement.']]]),
  make('digital-twin', 'growth', true, 'OTHER',
    ['التوأم الرقمي للأعمال', 'جرّب القرار قبل اتخاذه', 'حاسبة توضيحية: غيّر السعر والحجم والتكلفة وشاهد أثرها. النتائج ليست ضمانا.', [
      { kind: 'calculator', id: 'calculator', title: 'حاسبة توضيحية', price: 'متوسط سعر الخدمة', volume: 'عدد الخدمات شهريا', cost: 'تكلفة الخدمة المباشرة', fixed: 'مصروفات ثابتة شهرية', revenue: 'الإيراد المتوقع', margin: 'هامش المساهمة', result: 'بعد المصروفات الثابتة', note: 'افتراضاتك أنت، وحساب بسيط. ليست توقعا ولا نصيحة مالية.' },
    ], [['هل يقرأ بياناتي؟', 'لا. هذه الصفحة تحسب ما تكتبه فقط ولا ترسله.']]],
    ['Business Digital Twin', 'Try a decision before you take it', 'An illustrative calculator: change price, volume and cost and see the effect. Results are not a guarantee.', [
      { kind: 'calculator', id: 'calculator', title: 'Illustrative calculator', price: 'Average price per service', volume: 'Services per month', cost: 'Direct cost per service', fixed: 'Monthly fixed costs', revenue: 'Projected revenue', margin: 'Contribution margin', result: 'After fixed costs', note: 'Your assumptions and simple arithmetic. Not a forecast or financial advice.' },
    ], [['Does it read my data?', 'No. This page only calculates what you type and sends nothing.']]]),
  make('revenue-assurance', 'recon', true, 'OTHER',
    ['حماية الإيراد', 'ما اتفق عليه يصل لصاحبه', 'طبقات حماية للمعاملات بين مقدمي الرعاية والشركاء، دون مراقبة غير محدودة للمريض.', [
      chips('layers', 'طبقات الحماية', ['نسب مصدر الحالة', 'هوية حالة ثابتة', 'استحقاق تعاقدي', 'سلامة عرض السعر', 'ضبط الدفع المصرح', 'إثبات إتمام متعدد الأطراف', 'مطابقة الشركاء', 'ضمان الإيراد المالي', 'كشف التسرب بتفسير', 'التدقيق والتحقيق', 'حماية القنوات للطرفين', 'قيمة حقيقية للمريض']),
      flow('journey', 'رحلة المطابقة', ['عرض متفق عليه', 'دفع مصرح', 'إثبات الإتمام', 'مطابقة', 'تسوية أو نزاع']),
    ], [['هل تمنع كل تسرب؟', 'لا أحد يمنع كل تسرب.']]],
    ['Revenue assurance', 'What was agreed reaches its owner', 'Layers of protection for dealings between providers and partners, without open-ended surveillance of patients.', [
      chips('layers', 'The layers', ['Where the case came from', 'A durable case identity', 'Contractual entitlement', 'Quotation integrity', 'Authorised payment', 'Completion evidence from each side', 'Partner reconciliation', 'Financial assurance', 'Explainable leakage detection', 'Audit and investigation', 'Protection of both channels', 'Real value for patients']),
      flow('journey', 'The reconciliation journey', ['Agreed quotation', 'Authorised payment', 'Completion evidence', 'Matching', 'Settlement or dispute']),
    ], [['Does it stop all leakage?', 'Nothing stops all leakage.']]]),
  make('insurance', 'consent', true, 'OTHER',
    ['التأمين ودورة المطالبات', 'من التحقق من التغطية حتى التسوية', 'نموذج لإدارة المطالبات. الربط الحي بشركات التأمين غير مفعل.', [
      flow('cycle', 'دورة المطالبة', ['التحقق من الأهلية', 'التغطية', 'الموافقة المسبقة', 'المطالبة', 'الرفض والتصحيح', 'الدفعة', 'المطابقة']),
      cards('modes', 'مستوى الربط', [['يدوي', 'تسجيل ومتابعة داخل النظام.'], ['تجريبي', 'بيئة اختبار عند توفرها.'], ['حي', 'غير مفعل مع أي شركة بعد.']]),
    ], [['هل ترتبطون بشركة تأمين الآن؟', 'لا.']]],
    ['Insurance and claims', 'From eligibility to reconciliation', 'A model for managing claims. No live insurer connection is switched on.', [
      flow('cycle', 'The claim cycle', ['Eligibility', 'Coverage', 'Prior authorisation', 'Claim', 'Denial and correction', 'Remittance', 'Reconciliation']),
      cards('modes', 'Connection level', [['Manual', 'Record and follow up inside the system.'], ['Sandbox', 'A test environment where one exists.'], ['Live', 'Not switched on with any insurer.']]),
    ], [['Are you connected to an insurer today?', 'No.']]]),
  make('payments', 'pay', true, 'OTHER',
    ['كيورلي باي', 'مدفوعات الحجز والتسوية', 'بنية مستقلة عن مزود بعينه. المدفوعات الحقيقية غير مفعلة بعد.', [
      cards('what', 'ما تغطيه', [['مدفوعات وعربون الحجز', 'بتفويض واضح.'], ['الردود', 'بسبب مسجل.'], ['المطابقة والتسوية', 'نفس الأرقام للطرفين.']]),
      chips('status', 'الوضع الحالي', ['بيئة اختبار فقط', 'لا أموال حقيقية', 'لا نعرض شعارات مزودين دون تفويض']),
    ], [['هل تحتفظ كيورلي بأموالي؟', 'لا.']]],
    ['Kiorly Pay', 'Booking payments and settlement', 'Infrastructure that is not tied to one provider. Real payments are not switched on yet.', [
      cards('what', 'What it covers', [['Booking payments and deposits', 'With clear authorisation.'], ['Refunds', 'With a recorded reason.'], ['Reconciliation and settlement', 'The same numbers for both sides.']]),
      chips('status', 'Where it stands', ['Test mode only', 'No real money', 'No provider logos without authorisation']),
    ], [['Does Kiorly hold my money?', 'No.']]]),
  make('workforce', 'staff', false, 'CHAIN',
    ['الفريق والقوى العاملة', 'فريقك ومناوباته وصلاحياته', 'مساحة الموظف داخل تطبيق كيورلي للأعمال.', [
      cards('what', 'ما يديره', [['الأعضاء والأدوار', 'دعوة وإيقاف بصلاحيات.'], ['يوم العمل', 'مهام كل دور في تطبيق واحد.'], ['الفروع', 'كل فرع بفريقه.']]),
      chips('ask', 'اسأل عن توفرها', ['المناوبات', 'الحضور', 'الإجازات']),
    ], [['هل للموظفين تطبيق منفصل؟', 'لا. تطبيق واحد: كيورلي للأعمال.']]],
    ['Staff and workforce', 'Your team and their access', 'The staff workspace is part of the Kiorly for Business app.', [
      cards('what', 'What it manages', [['Members and roles', 'Invite and suspend, with access by role.'], ['The working day', 'Each role’s tasks in one app.'], ['Branches', 'Each branch with its team.']]),
      chips('ask', 'Ask us about availability', ['Rotas', 'Attendance', 'Leave']),
    ], [['Is there a separate staff app?', 'No. One app: Kiorly for Business.']]]),
  make('communications', 'orders', true, 'OTHER',
    ['مركز الرسائل', 'رسالة واحدة منظمة لكل حدث', 'قناة إرسال واحدة للمنصة تحترم تفضيلات المستلم. توفر كل قناة يحتاج إعدادا واعتمادا.', [
      chips('channels', 'القنوات', ['إشعارات التطبيق', 'البريد', 'رسائل SMS', 'واتساب', 'بوت واتساب'], 'ذكر القناة لا يعني أنها مفعلة تجاريا.'),
      chips('events', 'أمثلة', ['تذكير بالموعد', 'حالة الطلب', 'تنبيه للفريق', 'دعم العملاء', 'تنبيه تشغيلي']),
    ], [['هل يمكن للمريض إيقاف الرسائل؟', 'نعم، حسب تفضيلاته.']]],
    ['Messaging', 'One orderly message for each event', 'A single sending layer for the platform that respects the recipient’s preferences. Each channel needs set-up and approval.', [
      chips('channels', 'Channels', ['App notifications', 'Email', 'SMS', 'WhatsApp', 'WhatsApp bot'], 'Naming a channel does not mean it is commercially active.'),
      chips('events', 'Examples', ['Appointment reminder', 'Order status', 'Staff alert', 'Customer support', 'Operational alert']),
    ], [['Can a patient turn messages off?', 'Yes, through their preferences.']]]),
  make('integrations', 'passport', false, 'OTHER',
    ['التكاملات', 'ما نربطه، وبأي حالة', 'دليل صريح: ما هو ضمن المنتج، وما يتطلب إعدادا، وما لم يفعل.', [
      chips('included', 'ضمن المنتج', ['تسجيل الدخول بكيورلي باسبورت', 'الإحالات بين منتجات كيورلي', 'تصدير البيانات']),
      chips('setup', 'يتطلب إعدادا أو تحققا', ['سوق كيورلي للمرضى', 'قنوات الرسائل', 'دخول المؤسسات (SCIM)']),
      chips('notLive', 'غير مفعل أو اسأل عنه', ['مزودو الدفع', 'شركات التأمين', 'أجهزة التحليل', 'PACS وأجهزة الأشعة', 'أجهزة نقطة البيع', 'الأنظمة المحاسبية', 'أنظمة المستشفيات'], 'لا نذكر شراكات أو شهادات غير موجودة.'),
    ], [['هل لديكم واجهة برمجية؟', 'التكامل يناقش مع فريقنا.']]],
    ['Integrations', 'What we connect, and its state', 'A plain directory: what is included, what needs set-up and what is not switched on.', [
      chips('included', 'Included', ['Kiorly Passport sign-in', 'Referrals between Kiorly products', 'Data export']),
      chips('setup', 'Needs set-up or verification', ['Kiorly patient marketplace', 'Messaging channels', 'Enterprise provisioning (SCIM)']),
      chips('notLive', 'Not live, or ask us', ['Payment providers', 'Insurers', 'Laboratory analysers', 'PACS and modalities', 'Point-of-sale hardware', 'Accounting systems', 'Hospital systems'], 'We list no partnership or certification that does not exist.'),
    ], [['Do you have an API?', 'Integration is arranged with our team.']]]),
  make('marketplace', 'discover', false, 'OTHER',
    ['الربط بسوق المرضى', 'اختياري، وبعد التحقق', 'تنشر خدماتك المؤهلة وتستقبل الحجوزات، أو تعمل بمفردك.', [
      cards('modes', 'نموذجان', [['بمفردك', 'عملاؤك وسجلاتك وسير عملك لك.'], ['متصلا بالسوق', 'نشر الخدمات واستقبال الحجوزات وتنسيق الرعاية بموافقة المريض.']]),
      flow('join', 'خطوات الربط', ['التحقق من البيانات', 'اتفاق خاص', 'نشر الخدمات', 'استقبال الحجوزات']),
    ], [['هل الربط إلزامي؟', 'لا، ويمكن إيقافه.'], ['ما الرسوم؟', 'تشرح في الاتفاق ولا نثبتها في الإعلان.']]],
    ['Marketplace connection', 'Optional, after verification', 'Publish eligible services and receive bookings, or work on your own.', [
      cards('modes', 'Two ways to work', [['On your own', 'Your customers, records and workflow stay yours.'], ['Connected', 'Publish services, receive bookings and coordinate care with the patient’s consent.']]),
      flow('join', 'Connecting', ['Verification', 'A private agreement', 'Publish services', 'Receive bookings']),
    ], [['Is it required?', 'No, and it can be switched off.'], ['What are the fees?', 'They are set out in the agreement, not hard-coded in marketing.']]]),
  make('download', 'staff', true, 'OTHER',
    ['تطبيق كيورلي للأعمال', 'تطبيق واحد لكل مساحات العمل', 'التطبيق لم ينشر في المتاجر بعد. ستظهر الروابط هنا عند نشره.', [
      cards('inside', 'ما بداخله', [['الرئيسية المهنية', 'مهامك ويومك.'], ['مساحة النشاط', 'حسب منتجك ودورك.'], ['تبديل المؤسسات', 'بأمان من حساب واحد.'], ['التقويم', 'التزاماتك.'], ['الشركاء', 'الجراحة والسفر العلاجي (معاينة).']]),
    ], [['متى يتوفر في المتاجر؟', 'لا نعلن موعدا. سجّل اهتمامك.']]],
    ['Kiorly for Business app', 'One app for every provider workspace', 'The app is not published in the stores yet. Links will appear here when it is.', [
      cards('inside', 'What is inside', [['Professional home', 'Your tasks and your day.'], ['Business workspace', 'By your product and role.'], ['Organisation switching', 'Safely, from one account.'], ['Calendar', 'Your commitments.'], ['Partner workspaces', 'Surgical and medical travel (preview).']]),
    ], [['When will it be in the stores?', 'We announce no date. Register your interest.']]]),
];
