import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SLUGS = ['products', 'clinics', 'pharmacies', 'laboratories', 'radiology', 'dental', 'nursing', 'hospitals', 'surgical-partners', 'medical-tourism', 'professionals', 'business-owners', 'enterprise'];

for (const lang of ['ar', 'en']) for (const width of [1280, 360]) test(`product pages ${lang} at ${width}px: load cleanly, one h1, no horizontal scroll, pass axe`, async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: width === 360 ? 'dark' : 'light' });
  for (const slug of SLUGS) {
    await page.goto(`/${lang}/${slug}/`);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), slug).toBeLessThanOrEqual(0);
    const found = (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id} ${v.nodes[0]?.target.join(' ')}`);
    expect(found, slug).toEqual([]);
  }
  expect(errors.filter((e) => !/Content Security Policy|Failed to load resource/.test(e))).toEqual([]);
});

test('a product page leads into the join form with its product chosen, and its dashboard tabs work', async ({ page }) => {
  await page.goto('/en/clinics/');
  await page.getByRole('tab', { name: 'Collections' }).click();
  await expect(page.locator('#pd-panel-1')).toBeVisible();
  await page.locator('.pd-hero a.btn.big').first().click();
  await expect(page).toHaveURL(/\/en\/\?module=CLINIC&type=CLINIC#join$/);
});
