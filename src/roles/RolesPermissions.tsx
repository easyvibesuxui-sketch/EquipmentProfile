import { useMemo, useState } from 'react';
import { Button, Checkbox, Icon, IconButton, Switch, TextField, type IconName } from '@syn/design-system';
import { isGroup, permissionTree, roles, type PermLeaf, type PermNode } from './permissions';
import './RolesPermissions.css';

type Grants = Record<string, boolean[]>;
type State = 'full' | 'partial' | 'off';

const leavesOf = (n: PermNode): PermLeaf[] => (isGroup(n) ? n.children.flatMap(leavesOf) : [n]);
const allLeaves = permissionTree.flatMap(leavesOf);
const initialGrants = (): Grants => Object.fromEntries(allLeaves.map((l) => [l.key, [...l.grants].map((c) => c === '1')]));
const groupIds = (nodes: PermNode[], path = ''): string[] =>
  nodes.flatMap((n) => (isGroup(n) ? [path + n.label, ...groupIds(n.children, `${path}${n.label}/`)] : []));

/** Figma "Roles and Permissions" secondary navigation of the Administration module. */
const adminNav: { title: string; items: { label: string; icon: IconName; current?: boolean }[] }[] = [
  { title: 'Organization Setting', items: [
    { label: 'Company Details', icon: 'id' }, { label: 'Organizational Units', icon: 'categories' }, { label: 'Localization', icon: 'find-globe' },
  ] },
  { title: 'User management', items: [{ label: 'Users', icon: 'person-2' }, { label: 'Roles & Permissions', icon: 'admin', current: true }] },
  { title: 'Workflows', items: [{ label: 'Rules', icon: 'list' }, { label: 'Template Builder', icon: 'template' }] },
  { title: 'Integrations', items: [{ label: 'Webhooks', icon: 'share' }] },
];

function AdminNav() {
  return (
    <nav className="rp-subnav" aria-label="Administration">
      {adminNav.map((g) => (
        <div key={g.title} className="rp-subnav__group">
          <p className="rp-subnav__title syn-title-text">{g.title}</p>
          <ul>
            {g.items.map((i) => (
              <li key={i.label}>
                <a href={`#${i.label}`} className="rp-subnav__item" aria-current={i.current ? 'page' : undefined}>
                  <Icon name={i.icon} size={16} />
                  <span className="syn-title-text">{i.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Syn Checkbox with the matrix's third state: a dash when only some of the rows below are allowed. */
function Cell({ state, label, onToggle }: { state: State; label: string; onToggle: () => void }) {
  return (
    <Checkbox
      label={null}
      aria-label={label}
      className={`rp-check rp-check--${state}`}
      checked={state === 'full'}
      ref={(el) => { if (el) el.indeterminate = state === 'partial'; }}
      onChange={onToggle}
    />
  );
}

export function RolesPermissions() {
  const [grants, setGrants] = useState<Grants>(initialGrants);
  const [open, setOpen] = useState<Set<string>>(() => new Set(groupIds(permissionTree)));
  const [query, setQuery] = useState('');
  const [showKeys, setShowKeys] = useState(false);
  const term = query.trim().toLowerCase();

  const stateOf = (n: PermNode, r: number): State => {
    const ls = leavesOf(n);
    const on = ls.filter((l) => grants[l.key][r]).length;
    return on === 0 ? 'off' : on === ls.length ? 'full' : 'partial';
  };
  const toggle = (n: PermNode, r: number) => {
    const to = stateOf(n, r) !== 'full';
    setGrants((g) => {
      const next = { ...g };
      for (const l of leavesOf(n)) next[l.key] = next[l.key].map((v, i) => (i === r ? to : v));
      return next;
    });
  };
  const toggleOpen = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const hits = (n: PermNode): boolean => `${n.label} ${isGroup(n) ? '' : n.key}`.toLowerCase().includes(term);
  const visible = (n: PermNode): boolean => !term || hits(n) || (isGroup(n) && n.children.some(visible));
  const counts = useMemo(() => roles.map((_, r) => allLeaves.filter((l) => grants[l.key][r]).length), [grants]);

  /** trail: for each ancestor below the module, whether it was the last child (no line continues past it). */
  const renderRows = (nodes: PermNode[], trail: boolean[], path: string, ancestorHit: boolean): JSX.Element[] =>
    nodes.flatMap((n, idx) => {
      const hit = ancestorHit || !term || hits(n);
      if (!hit && !visible(n)) return [];
      const id = path + n.label;
      const depth = path ? path.split('/').length - 1 : 0;
      const last = idx === nodes.length - 1;
      const group = isGroup(n);
      const expanded = group && (term ? true : open.has(id));
      const name = [...path.split('/').filter(Boolean), n.label].join(' › ');
      const row = (
        <div key={id} className={`rp-row ${depth === 0 ? 'rp-row--module' : 'rp-row--item'}`} role="row">
          <div className="rp-row__perm" role="rowheader">
            {depth > 0 && (
              <span className="rp-tree" aria-hidden>
                {trail.slice(1).map((wasLast, i) => <span key={i} className={`rp-tree__seg ${wasLast ? '' : 'is-pass'}`} />)}
                <span className={`rp-tree__seg ${last ? 'is-last' : 'is-mid'}`} />
              </span>
            )}
            <span className="rp-row__label">
              {group && (
                <button
                  type="button"
                  className={`rp-chevron ${expanded ? 'is-open' : ''}`}
                  aria-expanded={expanded}
                  aria-label={`${expanded ? 'Collapse' : 'Expand'} ${n.label}`}
                  onClick={() => toggleOpen(id)}
                >
                  <Icon name={expanded ? 'up' : 'down'} size={12} />
                </button>
              )}
              <span className={depth === 0 ? 'rp-row__module syn-title-text' : 'rp-row__name'}>{n.label}</span>
              {showKeys && !group && <code className="rp-key">{(n as PermLeaf).key}</code>}
            </span>
          </div>
          {roles.map((role, r) => (
            <div key={role.id} className="rp-row__cell" role="cell">
              <Cell state={stateOf(n, r)} label={`${name} for ${role.name}`} onToggle={() => toggle(n, r)} />
            </div>
          ))}
        </div>
      );
      return [row, ...(group && expanded ? renderRows(n.children, [...trail, last], `${id}/`, hit) : [])];
    });

  const rows = renderRows(permissionTree, [], '', false);
  const allOpen = open.size > 0;

  return (
    <div className="rp-page">
      <AdminNav />
      <section className="rp-card" aria-labelledby="rp-title">
        <h1 id="rp-title" className="rp-card__title syn-title-text">Roles and Permissions</h1>
        <div className="rp-toolbar">
          <TextField
            className="rp-search" label="Search permissions" hideLabel placeholder="Search" size="sm" iconStart="search"
            value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')}
          />
          <Switch label="Show keys" hideLabel={false} size={20} checked={showKeys} onChange={(e) => setShowKeys(e.target.checked)} />
          <span className="rp-toolbar__spacer" />
          <Button variant="secondary" size="sm" onClick={() => setOpen(allOpen ? new Set() : new Set(groupIds(permissionTree)))}>
            {allOpen ? 'Collapse all' : 'Expand all'}
          </Button>
          <IconButton icon="settings" label="Matrix settings" variant="outline" size="sm" />
          <Button variant="primary" size="sm" iconStart="plus-in-circle">Role</Button>
        </div>

        <div className="rp-scroll">
          <div className="rp-matrix" role="table" aria-label="Permissions by role">
            <div className="rp-row rp-row--head" role="row">
              <div className="rp-head rp-head--perm syn-title-text" role="columnheader">Permissions</div>
              {roles.map((role, r) => (
                <div key={role.id} className="rp-head" role="columnheader">
                  <span className="rp-head__text">
                    <span className="rp-head__name syn-title-text">{role.name}</span>
                    <span className="rp-head__meta">
                      <Icon name="person" size={10} />{role.users} users
                      <span className="rp-head__count">{counts[r]}/{allLeaves.length}</span>
                    </span>
                  </span>
                  <IconButton icon="dotvertical" label={`${role.name} options`} size="xs" />
                </div>
              ))}
            </div>
            {rows.length ? rows : <p className="rp-empty">No permission matches “{query}”.</p>}
          </div>
        </div>

        <footer className="rp-footer">
          <span>Count <strong>{allLeaves.length}</strong></span>
          <span className="rp-footer__note">Role ticks are sample data</span>
          <Button variant="text" size="sm" onClick={() => { setGrants(initialGrants()); setQuery(''); }}>Reset</Button>
        </footer>
      </section>
    </div>
  );
}

