import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { decodeJwt } from 'jose';
import { startHarness, login, call, randomPhone, inbox, type Harness } from './helpers.js';

let h: Harness;
const SCOPE = 'openid profile phone kx kx_org offline_access';
beforeAll(async () => { h = await startHarness(); });
afterAll(async () => { await h.stop(); });
beforeEach(() => { h.clock.offset = 0; });

async function user() {
  const phone = randomPhone();
  const r = await login(h, { phone, name: 'Staff', scope: SCOPE });
  return { phone, token: r.tokens.access_token, sub: decodeJwt(r.tokens.access_token).sub as string };
}
type U = Awaited<ReturnType<typeof user>>;
const org = async (owner: U, name: string) => (await call(h, owner.token, 'POST', '/api/orgs', { legal_name: name, country: 'eg' })).json.org_id as string;
async function join(owner: U, orgId: string, who: U, role: string) {
  expect((await call(h, owner.token, 'POST', `/api/orgs/${orgId}/invitations`, { phone: who.phone, role_hint: role })).status).toBe(201);
  const token = (await inbox(h, { to: who.phone, template: 'org_invitation' })).at(-1)!.data.token as string;
  expect((await call(h, who.token, 'POST', '/api/invitations/accept', { token })).status).toBeLessThan(300);
}
const select = (u: U, id: string) => call(h, u.token, 'POST', '/api/workspaces/select', { workspace_id: id });
const check = (u: U, id: string) => call(h, u.token, 'GET', `/api/workspaces/context?context_id=${id}`);

describe('workspace switching', () => {
  it('gives each selection its own context with the role of that organisation only', async () => {
    const doc = await user(); const boss = await user(); const other = await user();
    const own = await org(doc, 'Own Clinic');
    const second = await org(boss, 'Visiting Clinic');
    await join(boss, second, doc, 'doctor');
    const a = await select(doc, `${own}:clinic`); const b = await select(doc, `${second}:clinic`);
    expect([a.status, b.status]).toEqual([201, 201]);
    expect([a.json.workspace.role, b.json.workspace.role]).toEqual(['owner', 'doctor']);
    expect((await check(doc, a.json.context_id)).status).toBe(200); // two tabs stay valid side by side
    expect((await check(doc, b.json.context_id)).status).toBe(200);
    // nobody can open or probe someone else's workspace
    expect((await select(other, `${own}:clinic`)).status).toBe(404);
    expect((await check(other, a.json.context_id)).status).toBe(404);
  });

  it('gives anyone a personal patient context with no organisation, private to them', async () => {
    const a = await user(); const b = await user();
    const mine = await select(a, 'personal');
    expect([mine.status, mine.json.workspace.product, mine.json.workspace.org_id]).toEqual([201, 'patient', '']);
    expect((await check(a, mine.json.context_id)).status).toBe(200);
    expect((await check(b, mine.json.context_id)).status).toBe(404);
  });

  it('lets a product check only its own contexts, with its own key, and is off without one', async () => {
    const doc = await user(); const id = await org(doc, 'Keyed Clinic');
    const c = (await select(doc, `${id}:clinic`)).json.context_id;
    const key = 'k'.repeat(40);
    const ask = async (product: string, bearer: string, sub = doc.sub) => {
      const r = await fetch(`${h.issuer}/api/workspaces/context/check`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-kiorly-product': product, authorization: `Bearer ${bearer}` }, body: JSON.stringify({ sub, context_id: c }) });
      return { status: r.status, json: (await r.json()) as Record<string, any> };
    };
    expect((await ask('clinic', key)).status).toBe(404);
    process.env.KX_WORKSPACE_CHECK_KEYS = JSON.stringify({ clinic: key, lab: 'l'.repeat(40) });
    try {
      expect((await ask('clinic', key)).json).toMatchObject({ current: true, workspace: { org_id: id, role: 'owner' } });
      expect((await ask('clinic', 'wrong')).status).toBe(401);
      expect((await ask('lab', key)).status).toBe(401);
      expect((await ask('lab', 'l'.repeat(40))).status).toBe(404);
      expect((await ask('clinic', key, 'someone-else')).status).toBe(404);
    } finally { delete process.env.KX_WORKSPACE_CHECK_KEYS; }
  });

  it('turns stale on role change, removal and expiry, and a re-invitation does not revive the old context', async () => {
    const doc = await user(); const boss = await user();
    const id = await org(boss, 'Clinic');
    await join(boss, id, doc, 'doctor');
    const first = (await select(doc, `${id}:clinic`)).json.context_id;
    expect((await call(h, boss.token, 'PATCH', `/api/orgs/${id}/members/${doc.sub}`, { role_hint: 'admin' })).status).toBeLessThan(300);
    expect((await check(doc, first)).status).toBe(409);
    const second = (await select(doc, `${id}:clinic`)).json.context_id;
    expect((await call(h, boss.token, 'DELETE', `/api/orgs/${id}/members/${doc.sub}`)).status).toBeLessThan(300);
    expect((await check(doc, second)).status).toBe(409);
    expect((await select(doc, `${id}:clinic`)).status).toBe(404);
    await join(boss, id, doc, 'admin');
    expect((await check(doc, second)).status).toBe(409);
    const third = (await select(doc, `${id}:clinic`)).json.context_id;
    h.clock.offset = 13 * 3600;
    expect([401, 409]).toContain((await check(doc, third)).status);
  });
});
