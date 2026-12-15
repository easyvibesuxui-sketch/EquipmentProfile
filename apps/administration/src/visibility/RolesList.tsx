import { useState, type ReactNode } from 'react';
import { Button, ColorDot, Icon, TextField } from '@syn/design-system';
import '@ep/widgets/ManageWidgets.css';
import { RowMenu } from '../settings/RowMenu';
import {
  changedIds, countStates, layoutDiffers, roles, viewOf, visibilities, type OverviewSettings, type Scope,
} from './data';
import { hrefOf, type ListTab } from './route';
import { stateColor } from './states';
import { WidgetsByRole } from './WidgetsByRole';

interface Props {
  settings: OverviewSettings;
  tab: ListTab;
  onOpen: (scope: Scope, edit: boolean) => void;
  onUserPreview: (scope: Scope) => void;
  /** Puts a role back on the organization default (saved at once, with Undo). */
  onFollow: (roleId: string) => void;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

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
          <a key={v.id} className="ep-widgets-filter__option" href={hrefOf({ page: 'list', tab: v.id })} aria-current={v.id === current ? 'page' : undefined}>{v.label}</a>
        ))}
      </nav>
    </div>
  );
}

/**
 * Settings → Resources → Equipment Profile, built as Figma's Settings lists ("Roles and permisions", 18676:62143):
 * the View switcher, a search with the page action at the right, a header row and a white card per row on the Light Smoke list, "…" at
 * the end of each row and the Count at the bottom. Each row is one Overview: the organization default first, then
 * every role. A row opens the role's equipment profile.
 */
export function RolesList({ settings, tab, onOpen, onUserPreview, onFollow }: Props) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const following = roles.filter((r) => !settings.roles[r.id]);

  const all: Row[] = [
    { scope: null, name: 'Organization default', description: 'For every role without its own Overview', users: null },
    ...roles.map((r) => ({ scope: r.id, name: r.name, description: r.description, users: r.users })),
  ];
  const rows = all.filter((r) => !q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));

  const overviewOf = (row: Row): { label: string; meta: string; own: boolean } => {
    if (!row.scope) {
      return { label: 'Default', meta: following.length ? `Used by ${plural(following.length, 'role')}` : 'No role uses it now', own: true };
    }
    if (!settings.roles[row.scope]) return { label: 'Organization default', meta: 'Follows the default', own: false };
    const n = changedIds(settings, row.scope).length;
    const meta = [n ? `${plural(n, 'widget')} differ` : 'Same widgets', layoutDiffers(settings, row.scope) && 'own layout'].filter(Boolean).join(' · ');
    return { label: 'Own Overview', meta, own: true };
  };

  const content: ReactNode = tab === 'widgets' ? <WidgetsByRole settings={settings} onOpen={(s) => onOpen(s, false)} /> : (
    <>
      <div className="ad-toolbar">
        <TextField
          label="Search roles" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-toolbar__search"
        />
        <div className="ad-toolbar__actions">
          <Button size="sm" iconStart="edit" onClick={() => onOpen(null, true)}>Edit default Overview</Button>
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
                <th scope="col">Overview</th>
                {visibilities.map((v) => (
                  <th key={v.id} scope="col" className="ad-table__num">
                    <span className="ad-value"><ColorDot color={stateColor[v.id]} variant="plain" size={8} />{v.short}</span>
                  </th>
                ))}
                <th scope="col"><span className="syn-visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const ov = overviewOf(row);
                const n = countStates(viewOf(settings, row.scope));
                const own = !!row.scope && !!settings.roles[row.scope];
                return (
                  <tr key={row.scope ?? 'org'} className="ad-table__row" onClick={() => onOpen(row.scope, false)}>
                    <td>
                      <span className="ad-identity">
                        <span className="ad-avatar" aria-hidden><Icon name={row.scope ? 'person-2' : 'admin'} size={20} /></span>
                        <span className="ad-identity__text">
                          <a className="ad-identity__name" href={hrefOf({ page: 'role', scope: row.scope, edit: false })} onClick={(e) => e.stopPropagation()}>{row.name}</a>
                          <span className="ad-identity__meta">{row.description}</span>
                        </span>
                      </span>
                    </td>
                    <td className="ad-table__users">{row.users === null ? <span className="ad-muted">All others</span> : row.users}</td>
                    <td>
                      <span className="ad-identity__text">
                        <span className="ad-value"><ColorDot color={ov.own ? 'var(--syn-action-brand)' : 'var(--syn-action-disabled)'} variant="plain" size={8} />{ov.label}</span>
                        <span className="ad-identity__meta">{ov.meta}</span>
                      </span>
                    </td>
                    {visibilities.map((v) => (
                      <td key={v.id} className="ad-table__num" data-label={v.short}>{n[v.id]}</td>
                    ))}
                    <td className="ad-table__more">
                      <RowMenu
                        label={`More actions for ${row.name}`}
                        items={[
                          { label: 'Open', icon: 'eye', onSelect: () => onOpen(row.scope, false) },
                          { label: 'Edit Overview', icon: 'edit', onSelect: () => onOpen(row.scope, true) },
                          { label: 'Preview a user’s Manage Widgets', icon: 'person', onSelect: () => onUserPreview(row.scope) },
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
