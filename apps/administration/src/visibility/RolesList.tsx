import { useState } from 'react';
import { Button, ColorDot, TextField } from '@syn/design-system';
import { MaskIcon } from '@sam/shared';
import '@ep/widgets/ManageWidgets.css';
import organizationIcon from '../settings/icons/organization.svg';
import usersIcon from '../settings/icons/users.svg';
import { ListState } from '../settings/ListState';
import { RowMenu } from '../settings/RowMenu';
import {
  countStates, roles, viewOf, visibilities, type OverviewSettings, type Scope,
} from './data';
import { stateColor } from './states';

interface Props {
  settings: OverviewSettings;
  /** Opens the Manage Widgets drawer of a role, or of the organization default (null). */
  onOpen: (scope: Scope) => void;
  /** Puts a role back on the organization default (saved at once, with Undo). */
  onFollow: (roleId: string) => void;
  /** loading: skeleton rows; error: the list could not load (with Try again). */
  status?: 'ready' | 'loading' | 'error';
  onRetry?: () => void;
  /** The organization's roles; an organization without any shows only the default and a hint. */
  roleList?: typeof roles;
}

interface Row { scope: Scope; name: string; description: string; users: number | null }

/**
 * Settings → Equipment Profile, built as Figma's Settings lists ("Roles and permisions", 18676:62143):
 * a search, a header row and a white card per row on the Light Smoke list, "…" at
 * the end of each row and the Count at the bottom. Each row is one Overview: the organization default first, then
 * every role. A row opens the role's Manage Widgets drawer.
 */
export function RolesList({ settings, onOpen, onFollow, status = 'ready', onRetry, roleList = roles }: Props) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const all: Row[] = [
    { scope: null, name: 'Organization default', description: 'For every role without its own Overview', users: null },
    ...roleList.map((r) => ({ scope: r.id, name: r.name, description: r.description, users: r.users })),
  ];
  const rows = all.filter((r) => !q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));

  return (
    <div className="ad-listpage">
      <div className="ad-card ad-card--table">
      <div className="ad-toolbar">
        <TextField
          label="Search roles" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-toolbar__search"
        />
      </div>

      <div className="ad-list ad-list--scroll" role="region" aria-label="Overviews by role" tabIndex={0}>
        {status === 'error' ? (
          <ListState
            tone="error" icon="warning" title="Couldn’t load the roles"
            text="Check your connection and try again. Nothing you saved is lost."
            action={<Button variant="secondary" size="sm" iconStart="refresh-change" onClick={onRetry}>Try again</Button>}
          />
        ) : status === 'loading' ? (
          <table className="ad-table ad-table--roles" aria-busy="true">
            <caption className="syn-visually-hidden">Loading the roles</caption>
            <tbody>
              {[0, 1, 2, 3, 4].map((i) => (
                <tr key={i} className="ad-table__row is-static">
                  <td><span className="ad-identity"><span className="ad-skeleton ad-skeleton--avatar" /><span className="ad-identity__text"><span className="ad-skeleton" style={{ width: 140 }} /><span className="ad-skeleton" style={{ width: 200, height: 10 }} /></span></span></td>
                  <td className="ad-table__users"><span className="ad-skeleton" style={{ width: 24 }} /></td>
                  {visibilities.map((v) => <td key={v.id} className="ad-table__num"><span className="ad-skeleton" style={{ width: 20, margin: '0 auto' }} /></td>)}
                  <td className="ad-table__more" />
                </tr>
              ))}
            </tbody>
          </table>
        ) : rows.length === 0 ? (
          <ListState
            icon="search" title={<>No role matches “{query.trim()}”</>}
            text="Check the spelling, or search by what the role does."
            action={<Button variant="secondary" size="sm" onClick={() => setQuery('')}>Clear search</Button>}
          />
        ) : (<>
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
          {roleList.length === 0 && !q && (
            <ListState
              icon="person" title="No roles yet"
              text="Every user sees the organization default. Roles are created in User Management; each one then gets its own row here."
              action={<a className="syn-button syn-button--secondary syn-button--sm" href="#users">Go to User Management</a>}
            />
          )}
        </>)}
      </div>
      <p className="ad-count">Count <span>{status === 'ready' ? rows.length : '–'}</span></p>
      </div>
    </div>
  );
}
