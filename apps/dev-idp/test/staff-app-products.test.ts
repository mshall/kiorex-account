import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { decodeJwt } from 'jose';
import { startHarness, login, call, randomPhone, type Harness } from './helpers.js';
import { loadIdpConfig } from '../src/config.js';

/**
 * 4 Dec 2026: the staff mobile app (shared public client `kiorly`) and the Radiology and Dental web clients sign in to Kiorly Dental and Kiorly Radiology
 * through Passport. Each product verifies the ID token itself (kiorly-dental reads sub, phone_number, phone_number_verified, name), so the ID token must carry
 * the verified phone and, with scope kx_org, the person's organisations with their product types (dental, radiology). Hints only: the products' staff links decide.
 */
let h: Harness;
const cfg = loadIdpConfig();
const redirect = (id: string) => cfg.clients.find((c) => c.clientId === id)!.environments.local.redirectUris[0]!;
beforeAll(async () => { h = await startHarness(); });
afterAll(async () => { await h.stop(); });

describe('staff app and product web clients carry the Dental and Radiology product claims', () => {
  it('ID tokens for kiorly (staff app), kiorly-dental-web and kiorly-radiology-web hold the verified phone and kx_orgs with dental and radiology', async () => {
    const phone = randomPhone();
    const owner = (await login(h, { phone, name: 'Dr Synthetic', scope: 'openid profile phone kx kx_org' })).tokens.access_token;
    expect((await call(h, owner, 'POST', '/api/orgs', { legal_name: 'Six Imaging', country: 'EG', product_refs: { kiorly_radiology_tenant_id: 'rad_1' } })).status).toBeLessThan(300);
    expect((await call(h, owner, 'POST', '/api/orgs', { legal_name: 'Six Dental', country: 'EG', product_refs: { kiorly_dental_tenant_id: 'den_1' } })).status).toBeLessThan(300);
    for (const clientId of ['kiorly', 'kiorly-dental-web', 'kiorly-radiology-web']) {
      const t = (await login(h, { phone, clientId, redirectUri: redirect(clientId), scope: 'openid profile phone kx_org' })).tokens;
      const id = decodeJwt(t.id_token) as Record<string, unknown>;
      expect(id.aud, clientId).toBe(clientId);
      expect(id.phone_number, clientId).toBe(phone); expect(id.phone_number_verified, clientId).toBe(true);
      const orgs = id.kx_orgs as Array<{ products: string[] }>;
      expect(orgs.flatMap((o) => o.products).sort(), clientId).toEqual(['dental', 'radiology']);
    }
    // without scope kx_org there are no organisation hints in the ID token (data minimisation)
    const plain = decodeJwt((await login(h, { phone, clientId: 'kiorly-dental-web', redirectUri: redirect('kiorly-dental-web'), scope: 'openid profile phone' })).tokens.id_token);
    expect(plain.kx_orgs).toBeUndefined(); expect(plain.phone_number).toBe(phone);
  });
});
