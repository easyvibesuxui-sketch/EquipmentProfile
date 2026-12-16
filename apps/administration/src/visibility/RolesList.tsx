import { useState, type ReactNode } from 'react';
import { Button, ColorDot, TextField } from '@syn/design-system';
import { MaskIcon } from '@sam/shared';
import '@ep/widgets/ManageWidgets.css';
import organizationIcon from '../settings/icons/organization.svg';
import usersIcon from '../settings/icons/users.svg';
import { RowMenu } from '../settings/RowMenu';
import {
  countStates, roles, viewOf, visibilities, type OverviewSettings, type Scope,
} from './data';
import { hrefOf, type ListTab } from './route';
import { stateColor } from './states';
import { WidgetsByRole } from './WidgetsByRole';

interface Props {
  settings: OverviewSettings;
  tab: ListTab;
  /** Opens the Manage Widgets drawer of a role, or of the organization default (null). */
  onOpen: (scope: Scope) => void;
  /** Puts a role back on the organization default (saved at once, with Undo). */
  onFollow: (roleId: string) => void;
}

interface Row { scope: Scope; name: string; description: string; users: number | null }

/**
 * The two views of Equipment Profile, as the switcher of Manage Widgets' "Type" filter (label above, Light Smoke
 * track, white options, the chosen one Eerie Black). Each view has its own address, so the options are links.
 */
const views: Array<{ id: ListTab; label: string }> = [
  { id: 'roles', label: 'Overview by role' },
  { id: 'widgets', label: 'Widgets by role' },
];
function ViewSwitcher({ current }: { current: ListTab }) {
  return (
    <div className="ep-widgets-type ad-view ad-card">
      <span className="ep-widgets-type__label" id="ad-view-label">View</span>
      <nav className="ep-widgets-filter ad-view__options" aria-labelledby="ad-view-label">
        {views.map((v) => (
          <a key={v.id} className="ep-widgets-filter__option" href={hrefOf({ tab: v.id })} aria-current={v.id === current ? 'page' : undefined}>{v.label}</a>
        ))}
      </nav>
    </div>
  );
}

/**
 * Settings → Equipment Profile, built as Figma's Settings lists ("Roles and permisions", 18676:62143):
 * the View switcher, a search with the page action at the right, a header row and a white card per row on the Light Smoke list, "…" at
 * the end of each row and the Count at the bottom. Each row is one Overview: the organization default first, then
 * every role. A row opens the role's Manage Widgets drawer.
 */
export function RolesList({ settings, tab, onOpen, onFollow }: Props) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const all: Row[] = [
    { scope: null, name: 'Organization default', description: 'For every role without its own Overview', users: null },
    ...roles.map((r) => ({ scope: r.id, name: r.name, description: r.description, users: r.users })),
  ];
  const rows = all.filter((r) => !q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));

  const content: ReactNode = tab === 'widgets' ? <WidgetsByRole settings={settings} onOpen={onOpen} /> : (
    <>
      <div className="ad-toolbar">
        <TextField
          label="Search roles" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-toolbar__search"
        />
        <div className="ad-toolbar__actions">
          <Button size="sm" iconStart="edit" onClick={() => onOpen(null)}>Edit default Overview</Button>
        </div>
      </div>

      <div className="ad-list" role="region" aria-label="Overviews by role">
        {rows.length === 0 ? (
          <div className="ad-list__empty" role="status">
            <p className="ad-list__empty-title">No role matches “{query.trim()}”</p>
            <Button variant="secondary" size="sm" onClick={() => setQuery('')}>Clear search</Button>
          </div>
        ) : (
          <table className="ad-table ad-table--roles">
            <caption className="syn-visually-hidden">Equipment Overview of each role</caption>
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Users</th>
                {visibilities.map((v) => (
                  <th key={v.id} scope="col" className="ad-table__num">
                    <span className="ad-value"><ColorDot color={stateColor[v.id]} />{v.short}</span>
                  </th>
                ))}
                <th scope="col"><span className="syn-visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const n = countStates(viewOf(settings, row.scope));
                const own = !!row.scope && !!settings.roles[row.scope];
                return (
                  <tr key={row.scope ?? 'org'} className="ad-table__row" onClick={() => onOpen(row.scope)}>
                    <td>
                      <span className="ad-identity">
                        <span className="ad-avatar" aria-hidden><MaskIcon src={row.scope ? usersIcon : organizationIcon} size={24} /></span>
                        <span className="ad-identity__text">
                          <button type="button" className="ad-identity__name" onClick={(e) => { e.stopPropagation(); onOpen(row.scope); }}>{row.name}</button>
                          <span className="ad-identity__meta">{row.description}</span>
                        </span>
                      </span>
                    </td>
                    <td className="ad-table__users">{row.users === null ? <span className="ad-muted">All others</span> : row.users}</td>
                    {visibilities.map((v) => (
                      <td key={v.id} className="ad-table__num" data-label={v.short}>{n[v.id]}</td>
                    ))}
                    <td className="ad-table__more">
                      <RowMenu
                        label={`More actions for ${row.name}`}
                        items={[
                          { label: 'Manage widgets', icon: 'edit', onSelect: () => onOpen(row.scope) },
                          ...(own ? [{ label: 'Use organization default', icon: 'undo' as const, tone: 'danger' as const, onSelect: () => onFollow(row.scope!) }] : []),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <p className="ad-count">Count <span>{rows.length}</span></p>
    </>
  );

  return (
    <div className="ad-listpage">
      <ViewSwitcher current={tab} />
      <div className="ad-card ad-card--table">{content}</div>
    </div>
  );
}
