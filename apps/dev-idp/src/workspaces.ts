import type { IdpConfig } from './config.js';
import { domainsFor, tierFromEnv, type Tier } from '../../../config/domains.js';

/**
 * ADR-038: the workspaces a signed-in person belongs to, for Kiorly Home (one web sign-in).
 * Source today = Passport organisation memberships (identity-level HINTS, ADR-013): the product comes from the organisation's
 * `product_refs` keys (`kiorly_*_tenant_id`), defaulting to Clinic; the edition (CLINIC|NURSE) is the organisation's display hint.
 * Seam: once the Passport-to-staff links in the three product APIs are authoritative, they replace/confirm this derivation; the
 * response shape stays the same. No clinical data, no secrets; product URLs are config.
 */
export type WorkspaceProduct = 'clinic' | 'pharmacy' | 'lab' | 'radiology' | 'dental';
export const WORKSPACE_PRODUCTS: readonly WorkspaceProduct[] = ['clinic', 'pharmacy', 'lab', 'radiology', 'dental'];
export interface Workspace {
  id: string; product: WorkspaceProduct; edition: 'CLINIC' | 'NURSE' | null; org_id: string; org_name: string; role: string;
  product_url: string; product_ref: string | null; source: 'passport_membership'; membership_id: string;
}
interface Row { org_id: string; legal_name: string; edition: string; product_refs: Record<string, string> | null; role_hint: string; membership_id: string }

/** The product's web URL for this environment, or null when the environment has none (Radiology and Dental hosted hostnames are not decided yet: never guessed). */
export function workspaceUrl(product: WorkspaceProduct, edition: string | null, env: NodeJS.ProcessEnv = process.env, tier: Tier = tierFromEnv(env.KX_ENV), path = ''): string {
  return workspaceUrlOrNull(product, edition, env, tier, path) ?? '';
}
export function workspaceUrlOrNull(product: WorkspaceProduct, edition: string | null, env: NodeJS.ProcessEnv = process.env, tier: Tier = tierFromEnv(env.KX_ENV), path = ''): string | null {
  const nurse = product === 'clinic' && edition === 'NURSE';
  const override = (nurse ? env.KX_WORKSPACE_URL_NURSE : undefined) ?? env[`KX_WORKSPACE_URL_${product.toUpperCase()}`];
  const base = override ?? domainsFor(tier)[nurse ? 'nurse' : product];
  if (!base) return null;
  return override ? override.replace(/\/+$/, '') : `${base.replace(/\/+$/, '')}${path ? path.replace(/\/+$/, '') : ''}`;
}

export function deriveWorkspaces(rows: Row[], cfg: IdpConfig, env: NodeJS.ProcessEnv = process.env, tier: Tier = tierFromEnv(env.KX_ENV)): Workspace[] {
  const w = cfg.workspaces;
  const out: Workspace[] = [];
  for (const r of rows) {
    const refs = r.product_refs ?? {};
    const products = WORKSPACE_PRODUCTS.filter((k) => w?.products[k] && refs[w.products[k]!.refKey]);
    const list: WorkspaceProduct[] = products.length ? [...products] : [w?.defaultProduct ?? 'clinic'];
    for (const product of list) {
      const edition = product === 'clinic' ? (r.edition === 'NURSE' ? 'NURSE' : 'CLINIC') : null;
      const url = workspaceUrlOrNull(product, edition, env, tier, w?.products[product]?.path ?? '');
      if (!url) continue; // no web app for this product in this environment yet: not offered
      out.push({
        id: `${r.org_id}:${product}`, product, edition, org_id: r.org_id, org_name: r.legal_name, role: r.role_hint,
        product_url: url, product_ref: w?.products[product] ? refs[w.products[product]!.refKey] ?? null : null, source: 'passport_membership',
        membership_id: r.membership_id,
      });
    }
  }
  return out;
}

/** The person as a patient: no organisation, no role. Choosing it leaves every professional workspace behind. */
export function personalWorkspace(env: NodeJS.ProcessEnv = process.env, tier: Tier = tierFromEnv(env.KX_ENV)) {
  const url = env.KX_WORKSPACE_URL_PATIENT ?? domainsFor(tier).patient;
  return { id: 'personal', product: 'patient' as const, edition: null, org_id: '', org_name: '', role: 'self', product_url: url.replace(/\/+$/, ''), product_ref: null, source: 'account' as const, membership_id: 'self' };
}
