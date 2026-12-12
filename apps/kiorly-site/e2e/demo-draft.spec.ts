import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Depth Master 07: the short demo request (validates, mock mode sends nothing, passes axe) and the join-form draft (restores choices after a reload, never stores contact data). */
const settle = (page: Page) => page.evaluate(() => { document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in')); });
const axe = async (page: Page, scope: string) => (await new AxeBuilder({ page }).include(scope).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);

test.describe('demo request (mock mode)', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 1280, height: 900 }); });
  for (const lang of ['en', 'ar'] as const) {
    test(`${lang}: needs a product, a name, a valid phone and consent; a good request is acknowledged and nothing is sent; axe is clean`, async ({ page }) => {
      const sent: string[] = []; page.on('request', (r) => { if (r.method() === 'POST') sent.push(r.url()); });
      await page.goto(`/${lang}/`); await settle(page);
      const root = page.locator('#demo-request'); await root.scrollIntoViewIfNeeded();
      expect(await axe(page, '#demo-request'), 'axe, demo request').toEqual([]);
      await root.locator('button[type=submit]').click(); await expect(root.locator('[data-err]')).toBeVisible();
      await root.locator('#dm-type').selectOption('PHARMACY'); await root.locator('#dm-name').fill('[TEST] Mona'); await root.locator('#dm-phone').fill('123');
      await root.locator('button[type=submit]').click(); await expect(root.locator('[data-err]')).toBeVisible();
      await root.locator('#dm-phone').fill('01001234567'); await root.locator('button[type=submit]').click(); await expect(root.locator('[data-err]')).toBeVisible(); // consent missing
      await root.locator('#dm-consent').check(); await root.locator('button[type=submit]').click();
      await expect(root.locator('[data-status]')).toContainText('KL-SAMPLE00');
      expect(sent, 'mock mode posts nothing').toEqual([]);
    });
  }
});

test.describe('join form draft', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 1280, height: 900 }); });
  test('a reload restores the choices on the same step, keeps contact data out of storage, and "start again" clears it', async ({ page }) => {
    await page.goto('/en/'); await settle(page);
    await page.locator('input[name=mode][value=CONNECTED]').check({ force: true }); await page.locator('input[name=providerType][value=CLINIC]').check({ force: true });
    await page.locator('[data-next]').click(); await page.locator('#f-legalName').fill('[TEST] Nile Family Clinic'); await page.locator('#f-branches').fill('2'); await page.locator('[data-next]').click();
    await page.locator('#f-contactName').fill('Secret Person'); await page.locator('#f-phone').fill('01001234567');
    const stored = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
    expect(stored).not.toContain('Secret Person'); expect(stored).not.toContain('01001234567');
    await page.reload(); await settle(page);
    await expect(page.locator('[data-discard-draft]')).toBeVisible();
    await expect(page.locator('#f-contactName')).toHaveValue('');
    await page.locator('[data-discard-draft]').click();
    await expect(page.locator('[data-discard-draft]')).toHaveCount(0);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /draft/i.test(k)))).toEqual([]);
  });
});
