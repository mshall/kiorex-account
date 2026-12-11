// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError, type Workspace } from '../src/api';
import { WorkspacesPage } from '../src/pages/Workspaces';
import { a11yViolations, fakeApi, renderApp } from './harness';

const ws = (o: Partial<Workspace>): Workspace => ({ id: 'o1:clinic', product: 'clinic', edition: 'CLINIC', org_id: 'o1', org_name: 'Own Clinic', role: 'owner', product_url: 'http://localhost:5174', membership_id: 'm1', ...o });
const two = [ws({}), ws({ id: 'o2:lab', product: 'lab', edition: null, org_id: 'o2', org_name: 'City Lab', role: 'staff', product_url: 'http://localhost:5190' })];

describe('workspaces page', () => {
  it('opens a product only after Passport grants a context', async () => {
    const open = vi.fn();
    const select = vi.fn(async () => ({ context_id: 'c1', workspace: two[1]!, expires_at: '' }));
    const { container } = renderApp(<WorkspacesPage open={open} />, { api: fakeApi({ workspaces: async () => two, selectWorkspace: select }) });
    await userEvent.click(await screen.findByRole('button', { name: /Open - City Lab/ }));
    await waitFor(() => expect(open).toHaveBeenCalledWith('http://localhost:5190/?kx_workspace_context=c1'));
    expect(select).toHaveBeenCalledWith('o2:lab');
    expect(await a11yViolations(container)).toEqual([]);
  });

  it('does not open anything when access was removed since the list was read', async () => {
    const open = vi.fn();
    renderApp(<WorkspacesPage open={open} />, { api: fakeApi({ workspaces: async () => two, selectWorkspace: async () => { throw new ApiError(404, 'workspace_not_found'); } }) });
    await userEvent.click(await screen.findByRole('button', { name: /Open - Own Clinic/ }));
    await screen.findByText(/Your access changed/);
    expect(open).not.toHaveBeenCalled();
  });

  it('offers the personal patient account, which carries no organisation', async () => {
    const open = vi.fn();
    const select = vi.fn(async () => ({ context_id: 'c2', workspace: ws({ id: 'personal', org_id: '', role: 'self', product_url: 'http://localhost:5180' }), expires_at: '' }));
    renderApp(<WorkspacesPage open={open} />, { api: fakeApi({ workspaces: async () => [], selectWorkspace: select }) });
    await userEvent.click(await screen.findByRole('button', { name: 'Open my personal account' }));
    await waitFor(() => expect(open).toHaveBeenCalledWith('http://localhost:5180/?kx_workspace_context=c2'));
    expect(select).toHaveBeenCalledWith('personal');
  });

  it('shows an empty state in Arabic', async () => {
    renderApp(<WorkspacesPage />, { api: fakeApi({ workspaces: async () => [] }), lang: 'ar' });
    expect(await screen.findByText('لا توجد مساحات عمل نشطة.')).toBeTruthy();
  });
});
