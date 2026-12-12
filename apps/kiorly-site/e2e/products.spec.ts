import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SLUGS = ['products', 'clinics', 'pharmacies', 'laboratories', 'radiology', 'dental', 'nursing', 'hospitals', 'surgical-partners', 'medical-tourism', 'professionals', 'business-owners', 'enterprise', 'identity', 'calendar', 'ai', 'financial-intelligence', 'action-center', 'digital-twin', 'revenue-assurance', 'insurance', 'payments', 'workforce', 'communications', 'integrations', 'marketplace', 'download', 'about', 'help', 'resources', 'pricing', 'join', 'request-demo', 'contact', 'demos'];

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

test('the illustrative calculator recomputes from what is typed', async ({ page }) => {
  await page.goto('/en/digital-twin/');
  await expect(page.locator('[data-twin-out="revenue"]')).toHaveText('60,000');
  await page.getByLabel('Services demanded per month').fill('100');
  await expect(page.locator('[data-twin-out="revenue"]')).toHaveText('30,000');
  await expect(page.locator('[data-twin-out="change"]')).toHaveText('-21,000');
  await page.getByLabel('Services demanded per month').fill('400');
  await expect(page.locator('[data-twin-out="revenue"]')).toHaveText('78,000'); // capped at capacity
  await expect(page.locator('[data-twin-capped]')).toBeVisible();
});

test('the page menu reaches every area, closes with Escape and does not widen the page', async ({ page }) => {
  for (const [lang, width] of [['en', 1120], ['ar', 1120], ['en', 360], ['ar', 360]] as const) {
    await page.setViewportSize({ width, height: 800 }); await page.goto(`/${lang}/`);
    if (width < 1000) await page.locator('[data-menu-toggle]').click();
    await page.locator('details.mega summary').click();
    await expect(page.locator(`details.mega a[href="/${lang}/medical-tourism/"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${lang} ${width}`).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape'); await expect(page.locator('details.mega')).not.toHaveAttribute('open', '');
  }
});

test('choosing a role shows what that role does', async ({ page }) => {
  await page.goto('/en/clinics/');
  const tabs = page.locator('#roles [role=tab]');
  await tabs.nth(1).click();
  await expect(page.locator('#role-panel-1')).toBeVisible();
  await expect(page.locator('#role-panel-0')).toBeHidden();
});

test('a licensed visual mounts only after its stylesheet applies', async ({ page }) => {
  await page.route('**/premium/manifest.json', (r) => r.fulfill({ json: { version: 't', families: { haelith: { js: 'h.js', css: 'h.css' } } } }));
  await page.route('**/premium/t/h.css', async (r) => { await new Promise((f) => setTimeout(f, 600)); await r.fulfill({ contentType: 'text/css', body: '.hgl-probe{position:absolute}' }); });
  await page.route('**/premium/t/h.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "export function mount(host){const i=document.createElement('i');i.className='hgl-probe';host.append(i);document.documentElement.dataset.probe=getComputedStyle(i).position;return {setPaused(){},dispose(){}}}" }));
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('data-probe', 'absolute');
});

test('digital twin: the licensed dashboard mounts when present and the page keeps a fallback when not', async ({ page }) => {
  await page.goto('/en/digital-twin/');
  const sec = page.locator('#twin-dashboard');
  await expect(sec).toHaveAttribute('data-premium', 'twinlit');
  await expect(sec.locator('[data-premium-fallback]')).toContainText('Demo data');
  const has = await page.evaluate(() => fetch('/premium/manifest.json').then((r) => r.json()).then((m) => !!m?.families?.twinlit).catch(() => false));
  test.skip(!has, 'no private package on this build: the fallback is what is shown');
  await sec.scrollIntoViewIfNeeded();
  await expect(sec.locator('article.w')).toHaveCount(8, { timeout: 20_000 });
});

test('digital twin: the licensed 3D views mount when present, keep a fallback and show the anatomy credit', async ({ page }) => {
  await page.goto('/en/digital-twin/');
  for (const [id, family] of [['twin-body', 'sagitta'], ['twin-brain', 'sulcara']] as const) {
    const sec = page.locator(`#${id}`);
    await expect(sec).toHaveAttribute('data-premium', family);
    await expect(sec.locator('[data-premium-fallback]')).toContainText('Demo data');
    const has = await page.evaluate((f) => fetch('/premium/manifest.json').then((r) => r.json()).then((m) => !!m?.families?.[f]).catch(() => false), family);
    if (!has) continue; // no private package on this build: the fallback is what is shown
    await sec.scrollIntoViewIfNeeded();
    await expect(sec.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
    await expect(sec).toContainText('BodyParts3D');
  }
});
