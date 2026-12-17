import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Checkbox, Dialog, Icon, IconButton, Notification, TextField } from '@syn/design-system';
import { PanelDrawer } from '@sam/shared';
import {
  applyPlan, failOnce, keysOf, loadOrg, loadPlans, loadTree, planName, plans, saveOrg, savePlans,
  type Access, type Node, type Org, type PlanId, type Role,
} from './access';
import { KeyLabel } from './KeyLabel';
import './Access.css';

type Snapshot = { org: Org; plans: Record<PlanId, Access> };
interface Toast { text: string; undo: Snapshot | null; retry?: { next: Snapshot; text: string } }
type RoleDrawer = { id: string | null; name: string; from: string } | null;

/**
 * Organizations → Roles & Permissions, and Plans: the same table. Rows are the Permission Structure; the eye says
 * whether the organization's Administration shows a row; each role column ticks what the role may do. On an
 * organization, "Select plan" sets its default roles, eyes and checkboxes from the plan. On Plans, the switcher
 * chooses which plan is edited. Every change is saved at once, with Undo.
 */
export function AccessPage({ mode }: { mode: 'org' | 'plans' }) {
  const isOrg = mode === 'org';
  const [tree] = useState(loadTree);
  const [org, setOrg] = useState<Org>(loadOrg);
  const [all, setAll] = useState<Record<PlanId, Access>>(loadPlans);
  const [tab, setTab] = useState<PlanId>('basic');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(() => new Set(tree.map((n) => n.id)));
  const [drawer, setDrawer] = useState<RoleDrawer>(null);
  const [nameError, setNameError] = useState<string | undefined>();
  const [confirm, setConfirm] = useState<Role | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [loadError, setLoadError] = useState(() => failOnce('load'));
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 8000);
    return () => window.clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  });

  const access: Access = isOrg ? org : all[tab];
  const who = isOrg ? org.name : `the ${planName(tab)} plan`;
  const save = (next: Snapshot) => {
    if (failOnce('save')) throw new Error('save failed');
    saveOrg(next.org); savePlans(next.plans); setOrg(next.org); setAll(next.plans);
  };
  // A change that could not be saved is not shown as made: the toast says so and offers to try it again.
  const commit = (next: Snapshot, text: string) => {
    const before = { org, plans: all };
    try {
      save(next);
      setToast({ text, undo: before });
    } catch {
      setToast({ text: `Your change to ${who} wasn’t saved. Check your connection and try again.`, undo: null, retry: { next, text } });
    }
  };
  const put = (patch: Partial<Access>, text: string) =>
    commit(isOrg ? { org: { ...org, ...patch }, plans: all } : { org, plans: { ...all, [tab]: { ...all[tab], ...patch } } }, text);
  const undo = () => { if (toast?.undo) { save(toast.undo); setToast({ text: 'Undone.', undo: null }); } };

  const choosePlan = (id: PlanId) => {
    if (!isOrg) { setTab(id); return; }
    if (org.plan === id) return;
    const r = applyPlan(org, id, all, tree);
    commit({ org: r.org, plans: all }, r.text);
  };

  const setHidden = (n: Node, hide: boolean) =>
    put({ hidden: hide ? [...access.hidden, n.id] : access.hidden.filter((x) => x !== n.id) },
      `${n.name} is ${hide ? 'hidden' : 'visible'} in Administration for ${who}.`);
  const setGrant = (role: Role, n: Node, on: boolean) => {
    const ks = keysOf(n);
    const had = access.grants[role.id] ?? [];
    const next = on ? [...new Set([...had, ...ks])] : had.filter((k) => !ks.includes(k));
    const what = ks.length === 1 ? ks[0] : `all ${ks.length} permissions in ${n.name}`;
    put({ grants: { ...access.grants, [role.id]: next } }, `${role.name} ${on ? 'can now use' : 'no longer has'} ${what} in ${who}.`);
  };

  const saveRole = () => {
    if (!drawer) return;
    const name = drawer.name.trim();
    const clash = access.roles.some((r) => r.id !== drawer.id && r.name.toLowerCase() === name.toLowerCase());
    if (!name || clash) { setNameError(!name ? 'Enter a role name.' : 'A role with this name already exists.'); return; }
    if (!drawer.id) {
      const id = `r-${Date.now().toString(36)}`;
      put({ roles: [...access.roles, { id, name }], grants: { ...access.grants, [id]: [] } }, `Created role ${name} in ${who}.`);
      focusNext.current = `ac-role-${id}`;
    } else {
      const old = access.roles.find((r) => r.id === drawer.id)!;
      if (old.name !== name) put({ roles: access.roles.map((r) => (r.id === drawer.id ? { ...r, name } : r)) }, `Renamed role ${old.name} to ${name}.`);
      focusNext.current = drawer.from;
    }
    setDrawer(null);
  };
  const deleteRole = (role: Role) => {
    const grants = { ...access.grants };
    delete grants[role.id];
    put({ roles: access.roles.filter((r) => r.id !== role.id), grants }, `Deleted role ${role.name} from ${who}.`);
    setConfirm(null);
    focusNext.current = 'ac-add-role';
  };
  const openDrawer = (d: NonNullable<RoleDrawer>) => { setNameError(undefined); setDrawer(d); };

  // Rows: a search shows every match with the groups around it, opened.
  const q = query.trim().toLowerCase();
  const hit = (n: Node): boolean => !q || n.name.toLowerCase().includes(q) || n.key.toLowerCase().includes(q) || n.kids.some(hit);
  const rows: Array<{ n: Node; depth: number; blockedBy: string | null }> = [];
  const walk = (nodes: Node[], depth: number, blockedBy: string | null) => nodes.filter(hit).forEach((n) => {
    rows.push({ n, depth, blockedBy });
    if (n.kids.length && (q || open.has(n.id))) walk(n.kids, depth + 1, blockedBy ?? (access.hidden.includes(n.id) ? n.kind : null));
  });
  walk(tree, 0, null);
  const visible = tree.filter((n) => !access.hidden.includes(n.id)).length;
  const current = isOrg ? org.plan : tab;

  return (
    <div className="ps-page">
      <header className="ps-page__head">
        {isOrg && <p className="ac-crumb">Organizations <span aria-hidden>/</span> <span className="ac-crumb__org">{org.name}</span></p>}
        <h1 className="ps-page__title syn-title-text">{isOrg ? 'Roles & Permissions' : 'Plans'}</h1>
      </header>

      {loadError ? (
        <div className="ac-state" role="alert">
          <Icon name="no-connection" size={32} className="ac-state__icon" />
          <h2 className="ac-state__title">Roles and permissions couldn’t load</h2>
          <p className="ac-state__text">Check your connection and try again.</p>
          <Button variant="secondary" size="sm" iconStart="refresh-change" onClick={() => setLoadError(false)}>Try again</Button>
        </div>
      ) : (<>
      <div className="ac-head">
        <div className="ac-plan">
          <span id="ac-plan-label" className="ac-plan__label">Select plan</span>
          <PlanSwitch value={current} onChange={choosePlan} />
        </div>
        <Button iconStart="plus" id="ac-add-role" onClick={() => openDrawer({ id: null, name: '', from: 'ac-add-role' })}>Add Role</Button>
      </div>

      <div className="ps-tools">
        <TextField label="Search permissions" hideLabel placeholder="Search by name or key" size="sm" iconStart="search" value={query} onChange={(e) => setQuery(e.currentTarget.value)} onClear={() => setQuery('')} className="ps-tools__search" />
        <Button variant="text" size="sm" onClick={() => setOpen(new Set(tree.flatMap(function ids(n: Node): string[] { return [n.id, ...n.kids.flatMap(ids)]; })))}>Expand all</Button>
        <Button variant="text" size="sm" onClick={() => setOpen(new Set())}>Collapse all</Button>
        <span className="ps-tools__count" aria-live="polite">{visible} of {tree.length} groups visible · {access.roles.length} {access.roles.length === 1 ? 'role' : 'roles'}</span>
      </div>

      {access.roles.length === 0 && (
        <div className="ac-state ac-state--inline">
          <Icon name="empty-state" size={32} className="ac-state__icon" />
          <h2 className="ac-state__title">No roles yet</h2>
          <p className="ac-state__text">{isOrg
            ? `Select a plan to give ${org.name} its default roles, or add a role.`
            : `Organizations that choose ${planName(tab)} get no roles. Add a role.`}</p>
        </div>
      )}

      <div className="ac-scroll">
        <table className="ac-table" aria-label={`Permissions of ${isOrg ? org.name : planName(tab)}`}>
          <thead>
            <tr>
              <th scope="col" className="ac-th ac-th--name">Permission</th>
              <th scope="col" className="ac-th ac-th--eye">Visibility</th>
              {access.roles.map((r) => (
                <th scope="col" key={r.id} className="ac-th ac-th--role">
                  <span className="ac-role">
                    <button type="button" id={`ac-role-${r.id}`} className="ac-role__name" title={r.name} onClick={() => openDrawer({ id: r.id, name: r.name, from: `ac-role-${r.id}` })}>{r.name}</button>
                    <IconButton icon="trash-bin" label={`Delete role ${r.name}`} id={`ac-del-${r.id}`} onClick={() => setConfirm(r)} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={2 + access.roles.length} className="ac-empty">Nothing matches “{query.trim()}”. <Button variant="text" size="sm" onClick={() => setQuery('')}>Clear search</Button></td></tr>
            )}
            {rows.map(({ n, depth, blockedBy }) => {
              const hidden = access.hidden.includes(n.id);
              const off = hidden || !!blockedBy;
              const ks = keysOf(n);
              const isOpen = !!q || open.has(n.id);
              return (
                <tr key={n.id} className={['ac-row', `ac-row--${n.kind}`, off && 'is-off'].filter(Boolean).join(' ')}>
                  <th scope="row" className="ac-cell ac-cell--name" style={{ paddingLeft: 8 + depth * 28 }}>
                    <span className="ac-name">
                      {n.kids.length > 0 ? (
                        <IconButton
                          icon="chevron-down"
                          label={`${isOpen ? 'Collapse' : 'Expand'} ${n.name}`}
                          aria-expanded={isOpen}
                          className={isOpen ? 'ac-chev is-open' : 'ac-chev'}
                          onClick={() => setOpen((o) => { const s = new Set(o); if (s.has(n.id)) s.delete(n.id); else s.add(n.id); return s; })}
                        />
                      ) : <span className="ac-chev-space" />}
                      <span className="ac-name__text">{n.name}</span>
                      {n.key && <KeyLabel k={n.key} />}
                    </span>
                  </th>
                  <td className="ac-cell ac-cell--eye">
                    {blockedBy ? <span className="ac-blocked">Hidden by {blockedBy}</span> : (
                      <IconButton
                        icon={hidden ? 'eye-closed' : 'eye'}
                        label={`${hidden ? 'Show' : 'Hide'} ${n.name} in Administration`}
                        aria-pressed={!hidden}
                        className={hidden ? 'ac-eye is-hidden' : 'ac-eye'}
                        onClick={() => setHidden(n, !hidden)}
                      />
                    )}
                  </td>
                  {access.roles.map((r) => {
                    const g = access.grants[r.id] ?? [];
                    const c = ks.filter((k) => g.includes(k)).length;
                    const on = c > 0 && c === ks.length;
                    return (
                      <td key={r.id} className="ac-cell ac-cell--grant">
                        <Checkbox
                          label={<span className="ac-sr">{r.name}: {n.name}{n.key ? ` (${n.key})` : ''}</span>}
                          className="ac-grant"
                          checked={on}
                          ref={(el) => { if (el) el.indeterminate = c > 0 && !on; }}
                          disabled={off || ks.length === 0}
                          onChange={() => setGrant(r, n, !on)}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </>)}

      <div className="ps-toast" role="status" aria-live="polite">
        {toast && (
          <Notification variant="toast" tone={toast.retry ? 'error' : 'success'} title={toast.retry ? 'Not saved' : toast.undo ? 'Saved' : undefined} onClose={() => setToast(null)}>
            <span className="ps-toast__text">{toast.text}</span>
            {toast.undo && <span className="ps-toast__undo"><Button variant="text" size="sm" iconStart="undo" onClick={undo}>Undo</Button></span>}
            {toast.retry && <span className="ps-toast__undo"><Button variant="text" size="sm" iconStart="refresh-change" onClick={() => commit(toast.retry!.next, toast.retry!.text)}>Try again</Button></span>}
          </Notification>
        )}
      </div>

      <PanelDrawer
        open={!!drawer}
        onClose={() => { focusNext.current = drawer?.from ?? null; setDrawer(null); }}
        title={drawer?.id ? 'Edit role' : 'Add role'}
        width={480}
        footer={(
          <div className="ps-drawer__footer">
            <span className="ps-drawer__spacer" />
            <Button variant="secondary" onClick={() => { focusNext.current = drawer?.from ?? null; setDrawer(null); }}>Cancel</Button>
            <Button onClick={saveRole}>{drawer?.id ? 'Save' : 'Create role'}</Button>
          </div>
        )}
      >
        {drawer && (
          <form className="ps-form" onSubmit={(e) => { e.preventDefault(); saveRole(); }}>
            <TextField label="Role name" value={drawer.name} autoFocus error={nameError} onChange={(e) => { setNameError(undefined); setDrawer({ ...drawer, name: e.currentTarget.value }); }} />
          </form>
        )}
      </PanelDrawer>

      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        icon="warning"
        title={confirm ? `Delete role “${confirm.name}”?` : ''}
        description={isOrg
          ? `Users of ${org.name} who have this role lose its permissions.`
          : `Organizations that choose ${planName(tab)} from now on don’t get this role.`}
        actions={confirm && (
          <>
            <Button variant="secondary" autoFocus onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="brand" iconStart="trash-bin" onClick={() => deleteRole(confirm)}>Delete role</Button>
          </>
        )}
      />
    </div>
  );
}

/**
 * Basic / Pro / Enterprise on Syn's switcher look, as a radio group: one choice, arrow keys move it. With no plan
 * chosen yet the first one takes the Tab stop.
 */
function PlanSwitch({ value, onChange }: { value: PlanId | null; onChange: (id: PlanId) => void }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + plans.length) % plans.length;
    onChange(plans[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby="ac-plan-label" className="syn-segmented ac-plans">
      {plans.map((p, i) => (
        <button
          key={p.id}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={value === p.id}
          tabIndex={value === p.id || (!value && i === 0) ? 0 : -1}
          className="syn-segmented__option"
          onClick={() => onChange(p.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
