/** Words for the sections that show the licensed visuals. Illustrations only: no claim, figure or patient data. */
export const PREMIUM = {
  orbit: {
    title: { en: 'One platform, connected', ar: 'منصة واحدة مترابطة' },
    label: { en: 'Illustration of four Kiorly products around one shared platform', ar: 'رسم توضيحي لأربعة منتجات من كيورلي حول منصة مشتركة' },
    bodies: {
      en: [{ name: 'Clinic', note: 'For medical practices' }, { name: 'Pharmacy', note: 'For pharmacies' }, { name: 'Lab', note: 'For laboratories' }, { name: 'Radiology', note: 'For imaging centres' }],
      ar: [{ name: 'العيادة', note: 'للعيادات الطبية' }, { name: 'الصيدلية', note: 'للصيدليات' }, { name: 'المعمل', note: 'للمعامل' }, { name: 'الأشعة', note: 'لمراكز الأشعة' }],
    },
  },
  eye: { title: { en: 'Seen clearly', ar: 'رؤية واضحة' }, note: { en: 'Illustration. It is not a medical image and nothing here examines your eyes.', ar: 'رسم توضيحي. ليس صورة طبية ولا يوجد هنا أي فحص لعينيك.' } },
  body: { title: { en: 'The whole person', ar: 'الإنسان بأكمله' }, note: { en: 'Illustration. Select it to play again.', ar: 'رسم توضيحي. اضغط لإعادة العرض.' } },
} as const;
