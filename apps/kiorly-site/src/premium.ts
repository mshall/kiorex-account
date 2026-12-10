/**
 * Licensed visuals from the private @kiorex/premium package. Nothing of it is in this repository: the deploy copies the compiled build under
 * /premium/. Without it (CI, local) every host stays hidden and the page keeps its own visuals.
 */
import { loadPremium } from './premium-loader.mjs';

export async function mountHandAtlas(section: HTMLElement): Promise<void> {
  const host = section.querySelector<HTMLElement>('[data-hand-atlas-host]');
  if (!host) return;
  let options: Record<string, unknown>;
  try { options = JSON.parse(section.dataset.handAtlas ?? '') as Record<string, unknown>; } catch { return; }
  const handle = (await loadPremium('hand-atlas'))?.mount(host, options);
  if (handle) section.hidden = false;
}
