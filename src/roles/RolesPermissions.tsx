import { useMemo, useState } from 'react';
import { Button, Checkbox, TextField } from '@syn/design-system';
import { initiallyOpen, isGroup, permissionTree, roles, usersOfRole, type PermLeaf, type PermNode } from './permissions';
import infoIcon from './assets/info.svg';
import moreIcon from './assets/more.svg';
import chevronOpenIcon from './assets/chevronOpen.svg';
import chevronClosedIcon from './assets/chevronClosed.svg';
import branchMiddle from './assets/branchMiddle.svg';
import branchLast from './assets/branchLast.svg';
import branchPass from './assets/branchPass.svg';
import settingsIcon from './assets/settings.svg';
import subnavIcon from './assets/subnav.svg';
import subnavSelectedIcon from './assets/subnavSelected.svg';
import './RolesPermissions.css';

type Grants = Record<string, boolean[]>;
type State = 'full' | 'partial' | 'off';

const leavesOf = (n: PermNode): PermLeaf[] => (isGroup(n) ? n.children.flatMap(leavesOf) : [n]);
const allLeaves = permissionTree.flatMap(leavesOf);
const initialGrants = (): Grants => Object.fromEntries(allLeaves.map((l) => [l.key, [...l.grants].map((c) => c === '1')]));
const rowsOfFour = <T,>(xs: T[]): T[][] => Array.from({ length: Math.ceil(xs.length / 4) }, (_, i) => xs.slice(i * 4, i * 4 + 4));
const branchOf = { mid: branchMiddle, last: branchLast, pass: branchPass } as const;

/** Figma "Secondary navigation" of the Administration module (texts as in the frame). */
const adminNav: { title: string; items: { label: string; current?: boolean }[] }[] = [
  { title: 'Organization Setting', items: [{ label: 'Company Details' }, { label: 'Organizational Units' }, { label: 'Localization' }] },
  { title: 'User management', items: [{ label: 'Users' }, { label: 'Roles & Permissions', current: true }] },
  { title: 'Workflows', items: [{ label: 'Rules' }, { label: 'Template Bulder' }] },
  { title: 'Integrations', items: [{ label: 'Webhooks' }] },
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
                  <img src={i.current ? subnavSelectedIcon : subnavIcon} width={18} height={18} alt="" />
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
  const [open, setOpen] = useState<Set<string>>(() => new Set(initiallyOpen));
  const [query, setQuery] = useState('');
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

  /** Count: ticks changed since the page loaded (0 until something changes, as in the frame). */
  const changed = useMemo(() => {
    const start = initialGrants();
    return allLeaves.reduce((sum, l) => sum + grants[l.key].filter((v, i) => v !== start[l.key][i]).length, 0);
  }, [grants]);

  const hits = (n: PermNode): boolean => n.label.toLowerCase().includes(term);
  const visible = (n: PermNode): boolean => !term || hits(n) || (isGroup(n) && n.children.some(visible));

  /** trail: for each ancestor below the module, whether it was the last child (no line continues past it). */
  const renderRows = (nodes: PermNode[], trail: boolean[], path: string, ancestorHit: boolean): JSX.Element[] => {
    const shown = nodes.filter((n) => ancestorHit || visible(n));
    return shown.flatMap((n, idx) => {
      const hit = ancestorHit || !term || hits(n);
      const id = path + n.label;
      const depth = trail.length;
      const last = idx === shown.length - 1;
      const group = isGroup(n);
      const expanded = group && (term ? true : open.has(id));
      const name = [...path.split('/').filter(Boolean), n.label].join(' › ');
      const row = (
        <div key={id} className={`rp-row ${depth === 0 ? 'rp-row--module' : 'rp-row--item'}`} role="row">
          <div className="rp-row__perm" role="rowheader">
            {depth > 0 && (
              <span className="rp-tree" aria-hidden>
                {trail.slice(1).map((wasLast, i) => (
                  <span key={i} className="rp-tree__seg" style={wasLast ? undefined : { backgroundImage: `url("${branchOf.pass}")` }} />
                ))}
                <span className="rp-tree__seg" style={{ backgroundImage: `url("${branchOf[last ? 'last' : 'mid']}")` }} />
              </span>
            )}
            {group && (
              <button
                type="button"
                className="rp-chevron"
                aria-expanded={expanded}
                aria-label={`${expanded ? 'Collapse' : 'Expand'} ${n.label}`}
                onClick={() => toggleOpen(id)}
              >
                <img src={expanded ? chevronOpenIcon : chevronClosedIcon} width={24} height={24} alt="" />
              </button>
            )}
            <span className={depth === 0 || group ? 'rp-row__module syn-title-text' : 'rp-row__name'}>{n.label}</span>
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
  };

  const rows = renderRows(permissionTree, [], '', false);

  return (
    <div className="rp-page">
      <AdminNav />
      <section className="rp-card" aria-labelledby="rp-title">
        <div className="rp-label">
          <h1 id="rp-title" className="rp-label__tab syn-title-text">Roles and Permissions</h1>
        </div>
        <div className="rp-toolbar">
          <TextField
            className="rp-search" label="Search permissions" hideLabel placeholder="Search" size="sm" iconStart="search"
            value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')}
          />
          <div className="rp-toolbar__end">
            <button type="button" className="rp-settings" aria-label="Matrix settings">
              <img src={settingsIcon} width={20} height={20} alt="" />
            </button>
            <Button variant="primary" size="sm" iconStart="plus-in-circle" className="rp-add">Role</Button>
          </div>
        </div>

        <div className="rp-scroll">
          <div className="rp-matrix" role="table" aria-label="Permissions by role">
            <div className="rp-row rp-row--head" role="row">
              <div className="rp-head rp-head--perm syn-title-text" role="columnheader">Permissions</div>
              {roles.map((role, r) => (
                <div key={role.id} className="rp-head" role="columnheader">
                  <span className="rp-head__text">
                    <span className="rp-head__name syn-title-text">{role.name}</span>
                    <span className="rp-users">
                      <button type="button" className="rp-users__trigger" aria-describedby={`rp-users-${role.id}`}>
                        <img src={infoIcon} width={12} height={12} alt="" />
                        {role.users} users
                      </button>
                      <span role="tooltip" id={`rp-users-${role.id}`} className={`rp-users__pop${r >= roles.length - 2 ? ' is-end' : ''}`}>
                        {rowsOfFour(usersOfRole(r, role.users)).map((line) => (
                          <span key={line[0]} className="rp-users__line">
                            {line.map((person) => <span key={person} className="rp-users__chip">{person}</span>)}
                          </span>
                        ))}
                      </span>
                    </span>
                  </span>
                  <button type="button" className="rp-more" aria-label={`${role.name} options`}>
                    <img src={moreIcon} width={25} height={24} alt="" />
                  </button>
                </div>
              ))}
            </div>
            {rows.length ? rows : <p className="rp-empty">No permission matches “{query}”.</p>}
          </div>
        </div>

        <footer className="rp-footer">
          <span>Count</span>
          <span aria-live="polite">{changed}</span>
        </footer>
      </section>
    </div>
  );
}
