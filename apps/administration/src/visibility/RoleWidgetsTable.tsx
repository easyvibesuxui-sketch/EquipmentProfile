import { useState } from 'react';
import { ColorDot, EmptyState, Segmented, Switch, Table, TextField, type TableColumn } from '@syn/design-system';
import type { WidgetDef as Widget } from '@ep/widgets/registry';
import { categories, categoryById, countStates, stateOf, visibilities, widgets, type View, type Visibility, type WidgetCategory } from './data';
import { StateBadge, VisibilityControl, stateColor } from './VisibilityControl';

interface Props {
  /** The Overview being managed (the role's own, or the organization default it follows). */
  view: View;
  /** The organization default, for a role; null when managing the organization default itself. */
  org: View | null;
  onChange: (id: string, v: Visibility) => void;
}

/**
 * A role's widgets as one table: each widget with its three-state switch and, for a role, the organization default
 * beside it. Rows that differ from the default carry the Candy Apple marker; "Differences only" keeps just those.
 */
export function RoleWidgetsTable({ view, org, onChange }: Props) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  const [onlyDiff, setOnlyDiff] = useState(false);
  const q = query.trim().toLowerCase();

  const differs = (id: string) => !!org && stateOf(view, id) !== stateOf(org, id);
  const totalDiff = widgets.filter((w) => differs(w.id)).length;
  const rows = widgets.filter((w) => (type === 'all' || w.category === type)
    && (!q || w.label.toLowerCase().includes(q))
    && (!onlyDiff || differs(w.id)));
  const counts = countStates(view);

  const columns: Array<TableColumn<Widget>> = [
    {
      key: 'widget',
      header: 'Widget',
      render: (w) => (
        <span className={differs(w.id) ? 'ad-widget ad-widget--diff' : 'ad-widget'}>
          <span className="ad-widget__label">
            {w.label}
            {differs(w.id) && <span className="syn-visually-hidden"> (differs from the organization default)</span>}
          </span>
          <span className="ad-widget__desc">{categoryById.get(w.category)!.label}{w.description ? ` · ${w.description}` : ''}</span>
        </span>
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility',
      width: '280px',
      render: (w) => <VisibilityControl short value={stateOf(view, w.id)} label={w.label} onChange={(v) => onChange(w.id, v)} />,
    },
    ...(org ? [{
      key: 'org',
      header: 'Organization',
      width: '120px',
      render: (w: Widget) => <StateBadge value={stateOf(org, w.id)} short />,
    }] : []),
  ];

  return (
    <div className="ad-widgets-tab">
      <ul className="ad-legend" aria-label="Visibility states">
        {visibilities.map((v) => (
          <li key={v.id}>
            <ColorDot color={stateColor[v.id]} variant="plain" size={8} />
            <span className="ad-legend__name">{v.label}</span> <span className="ad-legend__count">{counts[v.id]}</span>
            <span className="ad-legend__meaning">{v.meaning}</span>
          </li>
        ))}
      </ul>

      <div className="ad-tools">
        <TextField
          label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
        />
        <Segmented
          label="Widget type" value={type} onChange={(v) => setType(v as WidgetCategory | 'all')} className="ad-tools__type"
          options={[{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c.id, label: c.label }))]}
        />
        {org && (
          <Switch label={`Differences only (${totalDiff})`} hideLabel={false} size={20} checked={onlyDiff} onChange={(e) => setOnlyDiff(e.currentTarget.checked)} />
        )}
      </div>

      {rows.length === 0 ? (
        <EmptyState>{onlyDiff && !q ? 'No differences: every widget is set as in the organization default.' : `No widgets match “${query.trim()}”.`}</EmptyState>
      ) : (
        <Table<Widget>
          caption="Widgets and their visibility"
          className="ad-table ad-matrix ad-widgets-table"
          rows={rows}
          rowKey={(w) => w.id}
          columns={columns}
          footer={org ? (
            <span className="ad-matrix__footer">
              <span className="ad-diff ad-diff--key" aria-hidden />
              Differs from the organization default · {totalDiff} of {widgets.length} widgets
            </span>
          ) : undefined}
        />
      )}
    </div>
  );
}
