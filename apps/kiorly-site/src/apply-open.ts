/** Shows the "complete your application" link only when the platform's public flags say the applicant portal is on. Any failure keeps the "not open yet" text. */
export async function mountApply(box: HTMLElement, o: { endpoint: string; flag: string; fetchImpl?: typeof fetch }): Promise<boolean> {
  try {
    const res = await (o.fetchImpl ?? fetch)(o.endpoint, { headers: { accept: 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return false;
    const body = (await res.json()) as { flags?: Record<string, { enabled?: boolean }> };
    if (body.flags?.[o.flag]?.enabled !== true) return false;
  } catch { return false; }
  box.querySelector<HTMLElement>('[data-apply-open]')!.hidden = false;
  box.querySelector<HTMLElement>('[data-apply-closed]')!.hidden = true;
  return true;
}
