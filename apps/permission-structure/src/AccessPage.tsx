import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Dialog, Drawer, Icon, TextField, Toast } from './ui';
import {
  applyPlan, failOnce, keysOf, loadOrg, loadPlans, loadTree, planName, plans, saveOrg, savePlans,
  type Access, type Node, type Org, type PlanId, type Role,
} from './access';
import './Access.css';

type Snapshot = { org: Org; plans: Record<PlanId, Access> };
interface ToastState { text: string; undo: Snapshot | null; retry?: { next: Snapshot; text: string } }
type RoleDrawer = { id: string | null; name: string; from: string } | null;

/**
 * Organizations → an organization → Roles And Permissions, and Plans: the same table. Rows are the Permission
 * Structure; Visibility says whether the organization's Administration shows a row; each role column ticks what the
 * role may do. On an organization, "Select plan" sets its default roles, eyes and checkboxes from the plan. On Plans,
 * the switch chooses which plan is edited. Every change is saved at once, with Undo.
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
  const [toast, setToast] = useState<ToastState | null>(null);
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
  // A change that could not be saved is not shown as made: the message says so and offers to try it again.
  const commit = (next: Snapshot, text: string) => {
    const before = { org, plans: all };
    try {
      save(next);
      setToast({ text: `${text} Saved.`, undo: before });
    } catch {
      setToast({ text: `Not saved: your change to ${who} didn’t go through. Check your connection and try again.`, undo: null, retry: { next, text } });
    }
  };
  const put = (patch: Partial<Access>, text: string) =>
    commit(isOrg ? { org: { ...org, ...patch }, plans: all } : { org, plans: { ...all, [tab]: { ...all[tab], ...patch } } }, text);
  const undo = () => { if (toast?.undo) { save(toast.undo); setToast({ text: 'Undone. Saved.', undo: null }); } };

  const choosePlan = (id: PlanId) => {
    if (!isOrg) { setTab(id); setQuery(''); return; }
    if (org.plan === id) return;
    const r = applyPlan(org, id, all, tree);
    commit({ org: r.org, plans: all }, r.text);
  };

  const setHidden = (n: Node, hide: boolean) => {
    if (access.hidden.includes(n.id) === hide) return;
    put({ hidden: hide ? [...access.hidden, n.id] : access.hidden.filter((x) => x !== n.id) },
      `${n.name}${n.kind === 'permission' ? ` (${n.key})` : ''} is ${hide ? 'hidden' : 'visible'} for ${who}.`);
  };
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
    if (!name || clash) { setNameError(!name ? 'Add a role name.' : 'A role with this name already exists.'); return; }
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
  const allIds = (ns: Node[]): string[] => ns.flatMap((n) => (n.kids.length ? [n.id, ...allIds(n.kids)] : []));

  return (
    <div className="ac-card">
      <div className="ac-head">
        <div className="ac-head__main">
          <h1 className="ac-title">{isOrg ? 'Roles & Permissions' : 'Plans'}</h1>
          {!loadError && (
            <div className="ac-plan">
              <span id="ac-plan-label" className="ac-plan__label">Select plan</span>
              <PlanSwitch value={current} onChange={choosePlan} />
            </div>
          )}
        </div>
        {!loadError && <Button id="ac-add-role" onClick={() => openDrawer({ id: null, name: '', from: 'ac-add-role' })}>Add Role</Button>}
      </div>

      {loadError ? (
        <div className="ac-state" role="alert">
          <Icon name="no-connection" size={32} className="ac-state__icon" />
          <h2 className="ac-state__title">Roles and permissions couldn’t load</h2>
          <p className="ac-state__text">Check your connection and try again.</p>
          <Button variant="secondary" iconStart="refresh-change" onClick={() => setLoadError(false)}>Try again</Button>
        </div>
      ) : (<>
        <div className="ac-legend">
          <span className="ac-legend__item ac-legend__item--on"><Icon name="eye" size={16} /><span>Visible: shown in Administration</span></span>
          <span className="ac-legend__item"><Icon name="eye-closed" size={16} />Hidden: not shown, no effect</span>
          <span className="ac-legend__count" aria-live="polite">{visible} of {tree.length} groups visible · {access.roles.length} {access.roles.length === 1 ? 'role' : 'roles'}</span>
        </div>

        <div className="ac-tools">
          <TextField label="Search permissions" hideLabel size="sm" placeholder="Search by name or key" value={query} onChange={(e) => setQuery(e.currentTarget.value)} onClear={() => setQuery('')} className="ac-tools__search" />
          <Button variant="text" size="sm" onClick={() => setOpen(new Set(allIds(tree)))}>Expand all</Button>
          <Button variant="text" size="sm" onClick={() => setOpen(new Set())}>Collapse all</Button>
        </div>

        {access.roles.length === 0 && (
          <div className="ac-state ac-state--inline">
            <Icon name="empty-state" size={28} className="ac-state__icon" />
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
                <th scope="col" className="ac-th ac-th--vis">Visibility</th>
                {access.roles.map((r) => (
                  <th scope="col" key={r.id} className="ac-th ac-th--role">
                    <span className="ac-role">
                      <button type="button" id={`ac-role-${r.id}`} className="ac-role__name" title={r.name} onClick={() => openDrawer({ id: r.id, name: r.name, from: `ac-role-${r.id}` })}>{r.name}</button>
                      <button type="button" id={`ac-del-${r.id}`} className="ac-role__del" aria-label={`Delete role ${r.name}`} title="Delete role" onClick={() => setConfirm(r)}><Icon name="trash-bin" size={16} /></button>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={2 + access.roles.length} className="ac-empty">No permission matches “{query.trim()}”. <Button variant="text" size="sm" onClick={() => setQuery('')}>Clear search</Button></td></tr>
              )}
              {rows.map(({ n, depth, blockedBy }) => {
                const hidden = access.hidden.includes(n.id);
                const off = hidden || !!blockedBy;
                const ks = keysOf(n);
                const isOpen = !!q || open.has(n.id);
                return (
                  <tr key={n.id} className={['ac-row', depth === 0 && 'ac-row--top', off && 'is-off'].filter(Boolean).join(' ')}>
                    <th scope="row" className="ac-cell ac-cell--name" style={{ paddingLeft: 16 + depth * 28 }}>
                      <span className="ac-name">
                        {n.kids.length > 0 ? (
                          <button
                            type="button"
                            className="ac-chev"
                            aria-expanded={isOpen}
                            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${n.name}`}
                            onClick={() => setOpen((o) => { const s = new Set(o); if (s.has(n.id)) s.delete(n.id); else s.add(n.id); return s; })}
                          ><Icon name="right" size={16} className={isOpen ? 'is-open' : undefined} /></button>
                        ) : <span className="ac-chev-space" />}
                        <span className={n.kind === 'permission' ? 'ac-name__text' : 'ac-name__text ac-name__text--head'}>{n.name}</span>
                        {n.key && <code className="ac-key">{n.key}</code>}
                      </span>
                    </th>
                    <td className="ac-cell ac-cell--vis">
                      {blockedBy ? <span className="ac-blocked">Hidden by {blockedBy}</span> : (
                        <span className="ac-seg" role="group" aria-label={`Visibility of ${n.name}${n.key ? ` (${n.key})` : ''}`}>
                          <button type="button" aria-label="Visible" title="Visible: shown in Administration" aria-pressed={!hidden} className={!hidden ? 'is-visible' : undefined} onClick={() => setHidden(n, false)}><Icon name="eye" size={16} /></button>
                          <button type="button" aria-label="Hidden" title="Hidden: not shown, no effect" aria-pressed={hidden} className={hidden ? 'is-hidden' : undefined} onClick={() => setHidden(n, true)}><Icon name="eye-closed" size={16} /></button>
                        </span>
                      )}
                    </td>
                    {access.roles.map((r) => {
                      const g = access.grants[r.id] ?? [];
                      const c = ks.filter((k) => g.includes(k)).length;
                      const on = c > 0 && c === ks.length;
                      const mixed = c > 0 && !on;
                      return (
                        <td key={r.id} className="ac-cell ac-cell--grant">
                          <button
                            type="button"
                            role="checkbox"
                            className={['ac-cb', (on || mixed) && 'is-on'].filter(Boolean).join(' ')}
                            aria-checked={on ? true : mixed ? 'mixed' : false}
                            aria-disabled={off || ks.length === 0 || undefined}
                            aria-label={`${r.name}: ${n.name}${n.key ? ` (${n.key})` : ''}`}
                            title={off ? 'Hidden: no effect' : undefined}
                            onClick={() => { if (!off && ks.length) setGrant(r, n, !on); }}
                          >
                            {on && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                            {mixed && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>}
                          </button>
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

      <div className="ac-toast" role="status" aria-live="polite">
        {toast && (
          <Toast
            text={toast.text}
            tone={toast.retry ? 'error' : 'default'}
            action={toast.retry ? { label: 'Try again', icon: 'refresh-change', onClick: () => commit(toast.retry!.next, toast.retry!.text) }
              : toast.undo ? { label: 'Undo', onClick: undo } : undefined}
            onClose={() => setToast(null)}
          />
        )}
      </div>

      <Drawer
        open={!!drawer}
        onClose={() => { focusNext.current = drawer?.from ?? null; setDrawer(null); }}
        title={drawer?.id ? 'Edit role' : 'Add role'}
        footer={(
          <div className="ac-drawer__foot">
            <Button variant="secondary" size="sm" onClick={() => { focusNext.current = drawer?.from ?? null; setDrawer(null); }}>Cancel</Button>
            <Button size="sm" onClick={saveRole}>{drawer?.id ? 'Save' : 'Create role'}</Button>
          </div>
        )}
      >
        {drawer && (
          <form className="ac-form" onSubmit={(e) => { e.preventDefault(); saveRole(); }}>
            <TextField label="Role name" value={drawer.name} autoFocus error={nameError} onChange={(e) => { setNameError(undefined); setDrawer({ ...drawer, name: e.currentTarget.value }); }} />
          </form>
        )}
      </Drawer>

      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm ? `Delete role “${confirm.name}”?` : ''}
        description={`${isOrg
          ? `Users of ${org.name} who have this role lose its permissions.`
          : `Organizations that choose ${planName(tab)} from now on don’t get this role.`} You can undo it right after.`}
        actions={confirm && (
          <>
            <Button variant="secondary" size="sm" autoFocus onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={() => deleteRole(confirm)}>Delete role</Button>
          </>
        )}
      />
    </div>
  );
}

/** Basic / Pro / Enterprise: one choice, arrow keys move it. With no plan chosen yet the first one takes the Tab stop. */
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
    <div role="radiogroup" aria-labelledby="ac-plan-label" className="ac-plans">
      {plans.map((p, i) => (
        <button
          key={p.id}
          id={`ac-plan-${p.id}`}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={value === p.id}
          tabIndex={value === p.id || (!value && i === 0) ? 0 : -1}
          className="ac-plans__option"
          onClick={() => onChange(p.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
