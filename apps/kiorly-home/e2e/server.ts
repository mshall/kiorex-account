/**
 * Throwaway dev IdP for the Kiorly Home E2E: own port + own Postgres schema (dropped and recreated), real dev-idp code, the real
 * persona seed (config/seed-users.json + the organisations/memberships of config/seed-demo.json, incl. product refs). Messaging is
 * mocked (dev inbox). Never touches the shared dev IdP on :4400.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createApp } from '../../dev-idp/src/app.js';
import { loadIdpConfig, runtimeFromEnv } from '../../dev-idp/src/config.js';
import { createPool, dropSchema } from '../../dev-idp/src/db.js';

const port = Number(process.env.KX_HOME_E2E_IDP_PORT ?? 4455);
const schema = `kx_e2e_home_${port}`;
const issuer = `http://localhost:${port}`;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const cfg = structuredClone(loadIdpConfig());
for (const c of cfg.clients) delete c.environments.local.backchannelLogoutUri;
// Home runs on its own e2e port (the shared dev Home keeps :5194), so register that origin for the kiorly-home client
const homePort = process.env.KX_HOME_E2E_PORT ?? '5195';
const home = cfg.clients.find((c) => c.clientId === 'kiorly-home')!.environments.local;
home.redirectUris.push(`http://localhost:${homePort}/signin/callback`); home.postLogoutRedirectUris.push(`http://localhost:${homePort}/signin`);
const runtime = { ...runtimeFromEnv(cfg, { PORT: String(port), ISSUER: issuer, KX_DB_SCHEMA: schema, NODE_ENV: 'test', KX_FAKE_UPSTREAM_PORT: '0', ...(process.env.TEST_DATABASE_URL ? { DATABASE_URL: process.env.TEST_DATABASE_URL } : {}) }), passkeysEnabled: false, providerSsoEnabled: false };
const pool = createPool(runtime.databaseUrl, schema);
await dropSchema(pool, schema).catch(() => undefined);
await pool.end();
const idp = await createApp({ runtime, cfg, quiet: true });

const users = JSON.parse(readFileSync(path.join(root, 'config/seed-users.json'), 'utf8')).users as Array<{ sub: string; phone: string; name: string; locale: string; roles: string[] }>;
const demo = JSON.parse(readFileSync(path.join(root, 'config/seed-demo.json'), 'utf8')).organizations as Array<{ orgId: string; legalName: string; country: string; owner: string; edition?: string; productRefs?: object; members: Array<{ sub: string; role: string }> }>;
const q = (sql: string, p: unknown[] = []) => idp.pool.query(sql, p);
for (const u of users) {
  await q(`INSERT INTO accounts (sub, phone, phone_verified, name, locale, roles) VALUES ($1,$2,true,$3,$4,$5) ON CONFLICT (sub) DO NOTHING`, [u.sub, u.phone, u.name, u.locale, JSON.stringify(u.roles)]);
}
for (const o of demo) {
  await q(`INSERT INTO organizations (org_id, legal_name, country, product_refs, edition, created_by) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (org_id) DO NOTHING`, [o.orgId, o.legalName, o.country, JSON.stringify(o.productRefs ?? {}), o.edition ?? 'CLINIC', o.owner]);
  for (const m of o.members) await q(`INSERT INTO memberships (id, org_id, sub, role_hint, invited_by) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`, [`demo_mem_${o.orgId}_${m.sub.slice(-4)}`, o.orgId, m.sub, m.role, o.owner]);
}
// 4 Dec 2026: one synthetic person in all six Kiorly products (one Passport identity), for the six-product sign-in and switching test (e2e only, not the shared seed)
const SIX = { sub: 'e2e_six_products', phone: '+201000009006', name: 'Sara Six (synthetic)' };
await q(`INSERT INTO accounts (sub, phone, phone_verified, name, locale, roles) VALUES ($1,$2,true,$3,'en','[]') ON CONFLICT (sub) DO NOTHING`, [SIX.sub, SIX.phone, SIX.name]);
for (const [id, name, refs, edition, role] of [
  ['e2e_six_clinic', 'Six Clinic', { kiorly_clinic_tenant_id: 't_clinic' }, 'CLINIC', 'doctor'], ['e2e_six_nurse', 'Six Nursing', {}, 'NURSE', 'nurse'],
  ['e2e_six_pharmacy', 'Six Pharmacy', { kiorly_pharmacy_tenant_id: 't_pharmacy' }, 'CLINIC', 'pharmacist'], ['e2e_six_lab', 'Six Lab', { kiorly_lab_tenant_id: 't_lab' }, 'CLINIC', 'lab_technician'],
  ['e2e_six_radiology', 'Six Imaging', { kiorly_radiology_tenant_id: 't_radiology' }, 'CLINIC', 'radiologist'], ['e2e_six_dental', 'Six Dental', { kiorly_dental_tenant_id: 't_dental' }, 'CLINIC', 'dentist'],
] as const) {
  await q(`INSERT INTO organizations (org_id, legal_name, country, product_refs, edition, created_by) VALUES ($1,$2,'EG',$3,$4,$5) ON CONFLICT (org_id) DO NOTHING`, [id, name, JSON.stringify(refs), edition, SIX.sub]);
  await q(`INSERT INTO memberships (id, org_id, sub, role_hint, invited_by) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`, [`mem_${id}`, id, SIX.sub, role, SIX.sub]);
}
console.log(`[e2e] Passport dev IdP for Kiorly Home on ${issuer} (schema ${schema})`);
const stop = async () => { try { await dropSchema(idp.pool, schema); } catch { /* ignore */ } await idp.close(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
