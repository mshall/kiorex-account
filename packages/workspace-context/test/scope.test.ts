import { describe, expect, it } from 'vitest';
import { StaleWorkspaceError, WorkspaceScope, type KeyValueStore } from '../src/index.js';

function store(): KeyValueStore & { m: Map<string, string> } {
  const m = new Map<string, string>();
  return { m, get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}
const later = <T>(value: T) => { let release!: () => void; const p = new Promise<T>((r) => { release = () => r(value); }); return { p, release }; };

describe('workspace scope', () => {
  it('throws away an answer that arrives after a switch, even if the request ignored the abort', async () => {
    const s = new WorkspaceScope(store());
    s.switchTo('u', 'orgA:clinic');
    const slow = later('patients of A');
    let signal!: AbortSignal;
    const result = s.run((sig) => { signal = sig; return slow.p; });
    s.switchTo('u', 'orgB:clinic');
    slow.release();
    await expect(result).rejects.toBeInstanceOf(StaleWorkspaceError);
    expect(signal.aborted).toBe(true);
  });

  it('rapid switching back to the same workspace still discards the older answer', async () => {
    const s = new WorkspaceScope(store());
    s.switchTo('u', 'a');
    const slow = later(1);
    const result = s.run(() => slow.p);
    s.switchTo('u', 'b'); s.switchTo('u', 'a');
    slow.release();
    await expect(result).rejects.toBeInstanceOf(StaleWorkspaceError);
    await expect(s.run(async () => 2)).resolves.toBe(2);
  });

  it('partitions storage per account and workspace, also between two tabs, and resets listeners', () => {
    const shared = store();
    const tab1 = new WorkspaceScope(shared); const tab2 = new WorkspaceScope(shared);
    let resets = 0; tab1.onReset(() => resets++);
    tab1.switchTo('u', 'a'); tab2.switchTo('u', 'b');
    tab1.set('selected', 'patient-1'); tab2.set('selected', 'patient-2');
    expect([tab1.get('selected'), tab2.get('selected')]).toEqual(['patient-1', 'patient-2']);
    tab1.clear();
    expect(tab2.get('selected')).toBe('patient-2');
    expect(() => tab1.get('selected')).toThrow(StaleWorkspaceError);
    expect(resets).toBe(2);
    tab2.clear(true);
    expect(shared.m.size).toBe(0);
  });
});
