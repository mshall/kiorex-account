import { createHash, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';

/**
 * A product's server asks whether a workspace context it was handed is still good. Off until the environment sets
 * KX_WORKSPACE_CHECK_KEYS, e.g. {"clinic":"<32+ random characters>"}: one key per product, never shared with a browser.
 */
export function checkingProduct(req: IncomingMessage, env: NodeJS.ProcessEnv = process.env): 'off' | string | null {
  let keys: Record<string, unknown>;
  try { keys = JSON.parse(env.KX_WORKSPACE_CHECK_KEYS || '{}') as Record<string, unknown>; } catch { return 'off'; }
  if (!keys || !Object.keys(keys).length) return 'off';
  const product = String(req.headers['x-kiorly-product'] ?? '');
  const key = Object.hasOwn(keys, product) ? keys[product] : undefined;
  const given = /^Bearer (.+)$/i.exec(String(req.headers.authorization ?? ''))?.[1];
  if (typeof key !== 'string' || key.length < 32 || !given) return null;
  const h = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(h(given), h(key)) ? product : null;
}
