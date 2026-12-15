import { useState } from 'react';
import { ColorDot, IconButton, Segmented, Table, type TableColumn } from '@syn/design-system';
import { changedIds, countStates, layoutDiffers, roles, viewOf, visibilities, type OverviewSettings, type Scope } from './data';
import { CompareView } from './CompareView';
import { stateColor } from './VisibilityControl';
import { hrefOf } from './route';

interface Props {
  settings: OverviewSettings;
  onOpen: (scope: Scope) => void;
}

interface Row { scope: Scope; name: string; description: string; users: number; own: boolean }

type By = 'role' | 'widget';
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Settings → Equipment Profile, first level: who gets which Overview. One row for the organization default and one
 * per SAM role (as HubSpot lists its record views and Samsara its roles); a row opens that Overview's own page.
 * "By widget" turns the same settings into the widget × role table (as Procore's permission templates).
 */
export function RolesOverview({ settings, onOpen }: Props) {
  const [by, setBy] = useState<By>('role');
  const following = roles.filter((r) => !settings.roles[r.id]);
  const own = roles.length - following.length;

  const rows: Row[] = [
    {
      scope: null,
      name: 'Organization default',
      description: 'For every role without its own Overview',
      users: following.reduce((n, r) => n + r.users, 0),
      own: true,
    },
    ...roles.map((r) => ({ scope: r.id, name: r.name, description: r.description, users: r.users, own: !!settings.roles[r.id] })),
  ];

  const columns: Array<TableColumn<Row>> = [
    {
      key: 'role',
      header: 'Role',
      width: '28%',
      render: (row) => (
        <span className="ad-role">
          <a className="ad-role__name" href={hrefOf({ scope: row.scope, tab: 'widgets' })}>{row.name}</a>
          <span className="ad-role__desc">{row.description}</span>
        </span>
      ),
    },
    { key: 'users', header: 'Users', align: 'end', render: (row) => row.users },
    {
      key: 'overview',
      header: 'Overview',
      render: (row) => (
        <span className={row.own ? 'ad-source' : 'ad-source ad-source--follows'}>
          {row.scope === null ? 'Default' : row.own ? 'Own' : 'Uses default'}
        </span>
      ),
    },
    {
      key: 'widgets',
      header: (
        <span className="ad-count-head">
          {visibilities.map((v) => <span key={v.id} className="ad-count"><ColorDot color={stateColor[v.id]} variant="plain" size={8} />{v.short}</span>)}
        </span>
      ),
      render: (row) => {
        const n = countStates(viewOf(settings, row.scope));
        return (
          <span className="ad-count-head">
            {visibilities.map((v) => (
              <span key={v.id} className="ad-count ad-count--value">
                <ColorDot color={stateColor[v.id]} variant="plain" size={8} />{n[v.id]}
                <span className="syn-visually-hidden"> {v.short.toLowerCase()}</span>
              </span>
            ))}
          </span>
        );
      },
    },
    {
      key: 'differs',
      header: 'Differences',
      render: (row) => {
        if (row.scope === null || !row.own) return <span className="ad-muted">—</span>;
        const n = changedIds(settings, row.scope).length;
        return [n ? plural(n, 'widget') : 'Same widgets', layoutDiffers(settings, row.scope) && 'layout'].filter(Boolean).join(' · ');
      },
    },
  ];

  return (
    <div className="ad-list">
      <header className="ad-list__head">
        <div className="ad-list__text">
          <h2 className="ad-list__title">Equipment Overview</h2>
          <p className="ad-list__hint">
            Which widgets each role sees on the Overview of an equipment profile. Roles without their own Overview use the
            organization default. Users can still arrange their own Overview within these limits.
          </p>
        </div>
        <Segmented
          label="Show" value={by} onChange={(v) => setBy(v as By)} className="ad-list__by"
          options={[{ value: 'role', label: 'By role' }, { value: 'widget', label: 'By widget' }]}
        />
      </header>

      {by === 'role' ? (
        <>
          <p className="ad-list__summary">
            {own === 0
              ? 'Every role uses the organization default.'
              : `${own} of ${roles.length} roles have their own Overview.${following.length ? ` ${following.map((r) => r.name).join(', ')} ${following.length === 1 ? 'uses' : 'use'} the organization default.` : ''}`}
          </p>
          <Table<Row>
            caption="Equipment Overview by role"
            className="ad-table ad-matrix ad-roles-table"
            rows={rows}
            rowKey={(row) => row.scope ?? 'organization'}
            columns={columns}
            rowActions={(row) => (
              <IconButton icon="next" label={`Manage ${row.name}`} size="sm" variant="outline" onClick={() => onOpen(row.scope)} />
            )}
          />
        </>
      ) : (
        <CompareView draft={settings} onEdit={onOpen} />
      )}
    </div>
  );
}
