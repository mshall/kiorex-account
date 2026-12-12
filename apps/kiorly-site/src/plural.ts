/**
 * Locale-aware plural choice (ICU / CLDR through Intl.PluralRules). Arabic has six categories: zero (0), one (1), two (2), few (3 to 10), many (11 to 99) and
 * other (100 and over). A message is an object with a form per category; `other` is required and is the fallback for a missing category.
 */
export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
export type PluralForms = Partial<Record<PluralCategory, string>> & { other: string };

export function pluralCategory(n: number, lang: 'ar' | 'en'): PluralCategory {
  return new Intl.PluralRules(lang === 'ar' ? 'ar-EG' : 'en').select(n) as PluralCategory;
}

/** Picks the form for `n` and fills `{n}` with the number in Western digits (the approved wording table writes counts that way; prices keep the locale's own digits). */
export function plural(n: number, forms: PluralForms, lang: 'ar' | 'en'): string {
  const form = forms[pluralCategory(n, lang)] ?? forms.other;
  return form.replace('{n}', new Intl.NumberFormat('en', { useGrouping: false }).format(n));
}
