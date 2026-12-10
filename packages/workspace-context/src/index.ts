/**
 * Client side of workspace switching. Every request made for a workspace is bound to the "generation" it started in: after a switch it is
 * aborted, and if an answer still arrives it is thrown away, so one organisation's data never appears under another. Each tab holds its own
 * scope; storage is partitioned per account and workspace.
 */
export class StaleWorkspaceError extends Error {
  constructor() { super('stale_workspace'); this.name = 'StaleWorkspaceError'; }
}

export interface KeyValueStore { readonly length: number; key(i: number): string | null; getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const PREFIX = 'kxws:';

export class WorkspaceScope {
  private generation = 0;
  private controller = new AbortController();
  private current: { sub: string; workspaceId: string } | null = null;
  private listeners = new Set<() => void>();

  constructor(private readonly store: KeyValueStore) {}

  get active() { return this.current; }
  /** Called on every switch or clear: drop in-memory query results and selections here. */
  onReset(fn: () => void): () => void { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  switchTo(sub: string, workspaceId: string): void {
    if (this.current?.sub === sub && this.current.workspaceId === workspaceId) return;
    this.reset();
    this.current = { sub, workspaceId };
  }

  /** Sign-out or revoked access: forget the workspace and everything stored for it (or for the whole account). */
  clear(everything = false): void {
    const prefix = everything ? PREFIX : this.current ? this.key('') : null;
    if (prefix) {
      const doomed: string[] = [];
      for (let i = 0; i < this.store.length; i++) { const k = this.store.key(i); if (k?.startsWith(prefix)) doomed.push(k); }
      doomed.forEach((k) => this.store.removeItem(k));
    }
    this.reset();
    this.current = null;
  }

  private reset(): void {
    this.generation++;
    this.controller.abort(new StaleWorkspaceError());
    this.controller = new AbortController();
    this.listeners.forEach((fn) => fn());
  }

  private key(name: string): string {
    if (!this.current) throw new StaleWorkspaceError();
    return `${PREFIX}${encodeURIComponent(this.current.sub)}:${encodeURIComponent(this.current.workspaceId)}:${name}`;
  }
  get(name: string): string | null { return this.store.getItem(this.key(name)); }
  set(name: string, value: string): void { this.store.setItem(this.key(name), value); }

  async run<T>(request: (signal: AbortSignal) => Promise<T>): Promise<T> {
    if (!this.current) throw new StaleWorkspaceError();
    const mine = this.generation;
    try {
      const result = await request(this.controller.signal);
      if (mine !== this.generation) throw new StaleWorkspaceError();
      return result;
    } catch (e) {
      if (mine !== this.generation) throw new StaleWorkspaceError();
      throw e;
    }
  }
}
