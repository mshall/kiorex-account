// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { mountApply } from '../src/apply-open';
import { renderComparison, type PlansLabels, type PlanView } from '../src/plans';
import { SHOTS } from '../src/screens';

const L = { compare: 'Compare plans', feature: 'Feature', yes: 'Included', no: 'Not included' } as PlansLabels;
const plan = (id: string, features: string[]): PlanView => ({ id, name: id, summary: null, limits: [], features, prices: [], quoteOnly: false, highlight: false });

describe('product screens', () => {
  it('every screen named on the page is a file in the repository', () => {
    for (const s of [...SHOTS.en, ...SHOTS.ar]) expect(existsSync(path.resolve(__dirname, '../assets/shots', `${s.file}.webp`))).toBe(true);
  });
});

describe('plan comparison', () => {
  it('lists only what the plans carry and marks each plan', () => {
    const host = document.createElement('div'); host.innerHTML = renderComparison([plan('a', ['Records']), plan('b', ['Records', '<b>Video</b>'])], L);
    expect([...host.querySelectorAll('tbody th')].map((e) => e.textContent)).toEqual(['Records', '<b>Video</b>']);
    expect([...host.querySelectorAll('tbody tr')][1]!.textContent).toContain('Not included');
    expect(host.querySelector('b')).toBeNull();
  });
  it('is absent with one plan', () => { expect(renderComparison([plan('a', ['Records'])], L)).toBe(''); });
});

describe('application link', () => {
  const box = () => { const e = document.createElement('div'); e.innerHTML = '<p data-apply-closed></p><p data-apply-open hidden></p>'; return e; };
  const answer = (enabled: boolean) => (async () => new Response(JSON.stringify({ flags: { f: { enabled } } }))) as typeof fetch;
  it('stays closed unless the platform says the portal is on', async () => {
    for (const fetchImpl of [answer(false), (async () => { throw new Error('offline'); }) as typeof fetch]) {
      const e = box(); expect(await mountApply(e, { endpoint: 'https://x.test/f', flag: 'f', fetchImpl })).toBe(false);
      expect(e.querySelector<HTMLElement>('[data-apply-open]')!.hidden).toBe(true);
    }
    const e = box(); expect(await mountApply(e, { endpoint: 'https://x.test/f', flag: 'f', fetchImpl: answer(true) })).toBe(true);
    expect(e.querySelector<HTMLElement>('[data-apply-open]')!.hidden).toBe(false);
  });
});
