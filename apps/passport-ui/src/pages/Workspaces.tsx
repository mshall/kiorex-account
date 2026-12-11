import { useApp } from '../app-context';
import { useI18n } from '../i18n';
import { ApiError, type Workspace } from '../api';
import { Async, Button, Card, Empty, useAction, useAsync, useToast } from '../ui';

/** The product reads this once and sends it to its own server, which checks it with Passport. It grants nothing by itself. */
export function withContext(url: string, contextId: string): string {
  const u = new URL(url);
  u.searchParams.set('kx_workspace_context', contextId);
  return u.toString();
}

/** Workspace switcher: choosing one asks Passport for a fresh context (re-checked there) and then opens that product. */
export function WorkspacesPage({ open = (url: string) => window.location.assign(url) }: { open?: (url: string) => void }) {
  const { api } = useApp();
  const { t } = useI18n();
  const toast = useToast();
  const { busy, run } = useAction();
  const list = useAsync(() => api.workspaces(), []);
  const choose = (w: Workspace) => run(async () => {
    try {
      return await api.selectWorkspace(w.id);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) { list.reload(); toast.ok(t('ws.stale')); return null; }
      throw e;
    }
  }, (context) => { if (context) open(withContext(context.workspace.product_url, context.context_id)); });
  return (
    <>
      <h1>{t('nav.workspaces')}</h1>
      <p className="lead">{t('ws.lead')}</p>
      <Card title={t('ws.personal')} id="personal-workspace">
        <div className="row">
          <p className="hint">{t('ws.personalHint')}</p>
          <Button variant="secondary" disabled={busy} onClick={() => void run(() => api.selectWorkspace('personal'), (context) => open(withContext(context.workspace.product_url, context.context_id)))}>{t('ws.personalOpen')}</Button>
        </div>
      </Card>
      <Card title={t('nav.workspaces')} id="workspaces">
        <Async state={list}>{(d) => d.length === 0 ? <Empty>{t('ws.empty')}</Empty> : (
          <ul className="stack">{d.map((w) => (
            <li key={w.id} className="card inner" aria-label={`${w.org_name} - ${w.edition === 'NURSE' ? 'nurse' : w.product}`}>
              <div className="row">
                <div><h3><bdi>{w.org_name}</bdi></h3><p className="hint"><bdi>{`Kiorly ${w.edition === 'NURSE' ? 'Nurse' : w.product[0]!.toUpperCase() + w.product.slice(1)}`}</bdi> · {t('ws.role', { role: w.role })}</p></div>
                <Button variant="secondary" disabled={busy} onClick={() => void choose(w)} aria-label={`${t('ws.open')} - ${w.org_name} ${w.product}`}>{t('ws.open')}</Button>
              </div>
            </li>
          ))}</ul>
        )}</Async>
      </Card>
    </>
  );
}
