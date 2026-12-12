/**
 * Draft of the join form (Depth Master 07): a visitor who is interrupted comes back to the same step with the same choices.
 * Pure functions; the browser glue lives in form.ts. The draft is kept in the visitor's own browser (localStorage), expires after three days and is removed on a successful send
 * or on request. Personal contact data (name, phone, e-mail), licence numbers, the note and the consent are NEVER saved: the visitor re-enters them and consents again.
 */
import type { FormState } from './lead';

export const DRAFT_KEY = 'kiorly-join-draft';
export const DRAFT_VERSION = 1;
export const DRAFT_TTL_MS = 3 * 24 * 3600 * 1000;
/** The only fields a draft may carry. Anything else in stored data is ignored on restore. */
export const DRAFT_FIELDS = ['mode', 'providerType', 'legalName', 'tradeName', 'branches', 'staffCount', 'specialties', 'services', 'currentSoftware', 'answers', 'contactRole', 'market', 'governorate', 'city', 'modules', 'goLive', 'contactChannel', 'contactTime'] as const;

export function serializeDraft(s: FormState, step: number, now: Date): string {
  const data: Record<string, unknown> = {};
  for (const k of DRAFT_FIELDS) data[k] = (s as unknown as Record<string, unknown>)[k];
  return JSON.stringify({ v: DRAFT_VERSION, at: now.getTime(), step: Math.min(Math.max(Math.trunc(step) || 1, 1), 4), data });
}

/** Returns the saved choices merged over `fresh` (the empty state), or null when there is nothing usable (absent, damaged, other version, expired). */
export function restoreDraft(raw: string | null, now: Date, fresh: FormState): { state: FormState; step: number } | null {
  if (!raw) return null;
  let j: { v?: number; at?: number; step?: number; data?: Record<string, unknown> };
  try { j = JSON.parse(raw); } catch { return null; }
  if (!j || j.v !== DRAFT_VERSION || typeof j.at !== 'number' || now.getTime() - j.at > DRAFT_TTL_MS || j.at > now.getTime() + 60_000 || !j.data || typeof j.data !== 'object') return null;
  const state: FormState = { ...fresh, specialties: [], modules: [], answers: {}, licences: {} };
  const d = j.data; const str = (v: unknown, max = 600) => (typeof v === 'string' ? v.slice(0, max) : undefined);
  for (const k of ['mode', 'providerType', 'legalName', 'tradeName', 'branches', 'staffCount', 'services', 'currentSoftware', 'contactRole', 'market', 'governorate', 'city', 'goLive', 'contactChannel', 'contactTime'] as const) { const v = str(d[k]); if (v !== undefined) state[k] = v; }
  for (const k of ['specialties', 'modules'] as const) if (Array.isArray(d[k])) state[k] = (d[k] as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 12);
  if (d.answers && typeof d.answers === 'object' && !Array.isArray(d.answers)) for (const [k, v] of Object.entries(d.answers as Record<string, unknown>).slice(0, 20)) if (typeof v === 'boolean' || typeof v === 'string') state.answers[k] = typeof v === 'string' ? v.slice(0, 200) : v;
  const touched = !!(state.mode || state.providerType || state.legalName || state.modules.length || state.specialties.length);
  return touched ? { state, step: Math.min(Math.max(Math.trunc(j.step ?? 1) || 1, 1), 4) } : null;
}
