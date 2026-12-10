import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { startHarness, login, call, randomPhone, type Harness } from './helpers.js';
import { loadIdpConfig } from '../src/config.js';
import { deriveWorkspaces, workspaceUrl } from '../src/workspaces.js';

let h: Harness;
const cfg = loadIdpConfig();
const SCOPE = 'openid profile phone kx kx_org';
beforeAll(async () => { h = await startHarness(); });
afterAll(async () => { await h.stop(); });

describe('Radiology and Dental are first-class products (4 Dec 2026)', () => {
  it('workspaces for a radiology centre and a dental practice open their staff web at /app/; one person sees all six products under one identity', () => {
    const rows = [
      { org_id: 'o_r', legal_name: 'Delta Imaging', edition: 'CLINIC', product_refs: { kiorly_radiology_tenant_id: 'rad_1' }, role_hint: 'radiologist', membership_id: 'm1' },
      { org_id: 'o_d', legal_name: 'Nile Dental', edition: 'CLINIC', product_refs: { kiorly_dental_tenant_id: 'den_1' }, role_hint: 'dentist', membership_id: 'm1' },
      { org_id: 'o_c', legal_name: 'Nile Clinic', edition: 'CLINIC', product_refs: { kiorly_clinic_tenant_id: 'c1' }, role_hint: 'doctor', membership_id: 'm1' },
      { org_id: 'o_n', legal_name: 'Home Nursing', edition: 'NURSE', product_refs: {}, role_hint: 'nurse', membership_id: 'm1' },
      { org_id: 'o_p', legal_name: 'Delta Pharmacy', edition: 'CLINIC', product_refs: { kiorly_pharmacy_tenant_id: 'p1' }, role_hint: 'pharmacist', membership_id: 'm1' },
      { org_id: 'o_l', legal_name: 'Cairo Lab', edition: 'CLINIC', product_refs: { kiorly_lab_tenant_id: 'l1' }, role_hint: 'lab_technician', membership_id: 'm1' },
    ];
    const ws = deriveWorkspaces(rows as never, cfg, {} as NodeJS.ProcessEnv, 'local');
    expect(ws.map((w) => `${w.product}:${w.edition ?? '-'}`)).toEqual(['radiology:-', 'dental:-', 'clinic:CLINIC', 'clinic:NURSE', 'pharmacy:-', 'lab:-']);
    expect(ws.find((w) => w.product === 'radiology')).toMatchObject({ product_url: 'http://localhost:4600/app', product_ref: 'rad_1', role: 'radiologist' });
    expect(ws.find((w) => w.product === 'dental')).toMatchObject({ product_url: 'http://localhost:4700/app', product_ref: 'den_1', role: 'dentist' });
  });
  it('where the environment has no Radiology or Dental web app yet (hosted hostnames undecided), the workspace is not offered, never guessed; an explicit URL turns it on', () => {
    const rows = [{ org_id: 'o_r', legal_name: 'Delta Imaging', edition: 'CLINIC', product_refs: { kiorly_radiology_tenant_id: 'rad_1' }, role_hint: 'radiologist', membership_id: 'm1' }];
    expect(deriveWorkspaces(rows, cfg, {} as NodeJS.ProcessEnv, 'staging')).toEqual([]);
    expect(deriveWorkspaces(rows, cfg, { KX_WORKSPACE_URL_RADIOLOGY: 'https://radiology.example/app/' } as NodeJS.ProcessEnv, 'staging')[0]!.product_url).toBe('https://radiology.example/app');
  });
  it('role hints per product include the radiology and dental roles; both web clients ask for the kx_org scope', () => {
    const prh = cfg.orgs.productRoleHints as Record<string, string[]>;
    expect(prh.radiology).toEqual(expect.arrayContaining(['radiologist', 'technologist', 'front_desk', 'admin']));
    expect(prh.dental).toEqual(expect.arrayContaining(['dentist', 'hygienist', 'assistant', 'front_desk', 'admin']));
    for (const r of [...prh.radiology!, ...prh.dental!]) expect(cfg.orgs.roleHints).toContain(r);
    expect(cfg.orgs.productRefKeys).toEqual(expect.arrayContaining(['kiorly_radiology_tenant_id', 'kiorly_dental_tenant_id']));
  });
});

describe('ADR-038 GET /api/workspaces', () => {
  it('requires a bearer token', async () => {
    const r = await fetch(`${h.issuer}/api/workspaces`);
    expect(r.status).toBe(401);
  });

  it('a person with no membership gets an empty list (no enumeration of anything else)', async () => {
    const t = (await login(h, { phone: randomPhone(), name: 'Newcomer', scope: SCOPE })).tokens.access_token;
    const r = await call(h, t, 'GET', '/api/workspaces');
    expect(r.status).toBe(200);
    expect(r.json.workspaces).toEqual([]);
  });

  it('derives product, edition, role and URL from memberships; Nurse is an edition of Clinic', async () => {
    const t = (await login(h, { phone: randomPhone(), name: 'Owner', scope: SCOPE })).tokens.access_token;
    await call(h, t, 'POST', '/api/orgs', { legal_name: 'Nile Clinic', country: 'EG', product_refs: { kiorly_clinic_tenant_id: 'na' } });
    await call(h, t, 'POST', '/api/orgs', { legal_name: 'Home Nursing', country: 'EG', edition: 'NURSE' });
    await call(h, t, 'POST', '/api/orgs', { legal_name: 'Delta Pharmacy', country: 'EG', product_refs: { kiorly_pharmacy_tenant_id: 'p1' } });
    await call(h, t, 'POST', '/api/orgs', { legal_name: 'Cairo Lab', country: 'EG', product_refs: { kiorly_lab_tenant_id: 'l1' } });
    const w = (await call(h, t, 'GET', '/api/workspaces')).json.workspaces as Array<Record<string, string | null>>;
    const by = (n: string) => w.find((x) => x.org_name === n)!;
    expect(by('Nile Clinic')).toMatchObject({ product: 'clinic', edition: 'CLINIC', role: 'owner', product_url: 'http://localhost:5174', product_ref: 'na' });
    expect(by('Home Nursing')).toMatchObject({ product: 'clinic', edition: 'NURSE', product_url: 'http://localhost:5174' });
    expect(by('Delta Pharmacy')).toMatchObject({ product: 'pharmacy', edition: null, product_url: 'http://localhost:5192' });
    expect(by('Cairo Lab')).toMatchObject({ product: 'lab', product_url: 'http://localhost:5193' });
    expect(JSON.stringify(w)).not.toMatch(/secret|password|phone/i);
  });
});

describe('workspace URL derivation (config/domains.json, no code change per environment)', () => {
  const row = (edition: string) => [{ org_id: 'o1', legal_name: 'X', edition, product_refs: {}, role_hint: 'owner', membership_id: 'm1' }];
  it('production hosts', () => {
    const env = { KX_ENV: 'production' };
    expect(deriveWorkspaces(row('CLINIC'), cfg, env)[0]!.product_url).toBe('https://clinic.kiorly.com');
    expect(deriveWorkspaces(row('NURSE'), cfg, env)[0]!.product_url).toBe('https://nurse.kiorly.com');
    expect(workspaceUrl('pharmacy', null, env)).toBe('https://pharmacy.kiorly.com');
    expect(workspaceUrl('lab', null, env)).toBe('https://lab.kiorly.com');
  });
  it('env override wins', () => { expect(workspaceUrl('lab', null, { KX_WORKSPACE_URL_LAB: 'http://localhost:9999/' })).toBe('http://localhost:9999'); });
});
