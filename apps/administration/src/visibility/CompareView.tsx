import { useState } from 'react';
import { Button, Checkbox, EmptyState, Segmented, Switch, Table, TextField, type TableColumn } from '@syn/design-system';
import type { WidgetDef as Widget } from '@ep/widgets/registry';
import {
  categories, categoryById, changedIds, layoutDiffers, roles, stateOf, viewOf, widgets, type OverviewSettings, type WidgetCategory,
} from './data';
import { StateBadge } from './VisibilityControl';

interface Props {
  draft: OverviewSettings;
  /** Open an Overview's page (null = the organization default). */
  onEdit: (scope: string | null) => void;
}

/**
 * Compare roles, as one Syn Table: every widget down, the organization and the chosen roles across. A cell
 * that differs from the default is marked; "Differences only" keeps the widgets where some chosen role differs.
 */
export function CompareView({ draft, onEdit }: Props) {
  const [shown, setShown] = useState<Set<string>>(() => new Set(roles.map((r) => r.id)));
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const cols = roles.filter((r) => shown.has(r.id));
  const org = (id: string) => stateOf(draft.org, id);
  const configs = Object.fromEntries(cols.map((r) => {
    const view = viewOf(draft, r.id);
    return [r.id, Object.fromEntries(widgets.map((w) => [w.id, stateOf(view, w.id)]))];
  }));
  const differs = (id: string) => cols.some((r) => configs[r.id][id] !== org(id));
  const toggle = (id: string, on: boolean) => setShown((s) => {
    const next = new Set(s);
    if (on) next.add(id); else next.delete(id);
    return next;
  });

  const rows = widgets.filter((w) => (type === 'all' || w.category === type)
    && (!q || w.label.toLowerCase().includes(q))
    && (!onlyDiff || differs(w.id)));
  const totalDiff = widgets.filter((w) => differs(w.id)).length;

  const head = (name: string, meta: string, scope: string | null) => (
    <span className="ad-col">
      <span className="ad-col__name">{name}</span>
      <span className="ad-col__meta">{meta}</span>
      <Button variant="text" size="sm" onClick={() => onEdit(scope)} aria-label={`Manage ${name}`}>Manage</Button>
    </span>
  );

  const columns: Array<TableColumn<Widget>> = [
    {
      key: 'widget',
      header: 'Widget',
      width: '16%',
      render: (w) => (
        <span className="ad-widget">
          <span className="ad-widget__label">{w.label}</span>
          <span className="ad-widget__desc">{categoryById.get(w.category)!.label}</span>
        </span>
      ),
    },
    { key: 'org', header: head('Organization', 'Default', null), render: (w) => <StateBadge value={org(w.id)} short /> },
    ...cols.map((r): TableColumn<Widget> => {
      const n = changedIds(draft, r.id).length;
      const meta = !draft.roles[r.id] ? 'Follows organization'
        : [n ? `${n} ${n === 1 ? 'change' : 'changes'}` : 'Same widgets', layoutDiffers(draft, r.id) && 'layout'].filter(Boolean).join(' · ');
      return {
        key: r.id,
        header: head(r.name, meta, r.id),
        render: (w) => {
          const v = configs[r.id][w.id];
          return v === org(w.id) ? <StateBadge value={v} short /> : (
            <span className="ad-diff">
              <StateBadge value={v} short />
              <span className="syn-visually-hidden"> (differs from the organization)</span>
            </span>
          );
        },
      };
    }),
  ];

  return (
    <div className="ad-compare">
      <div className="ad-tools">
        <TextField
          label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
        />
        <Segmented
          label="Widget type" value={type} onChange={(v) => setType(v as WidgetCategory | 'all')} className="ad-tools__type"
          options={[{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c.id, label: c.label }))]}
        />
        <Switch label={`Differences only (${totalDiff})`} hideLabel={false} size={20} checked={onlyDiff} onChange={(e) => setOnlyDiff(e.currentTarget.checked)} />
      </div>

      <fieldset className="ad-roles">
        <legend className="ad-roles__legend">Roles to compare</legend>
        {roles.map((r) => (
          <Checkbox key={r.id} label={r.name} size={20} checked={shown.has(r.id)} onChange={(e) => toggle(r.id, e.currentTarget.checked)} />
        ))}
      </fieldset>

      {cols.length === 0 ? (
        <EmptyState>Choose at least one role above to compare it with the organization.</EmptyState>
      ) : rows.length === 0 ? (
        <EmptyState>{onlyDiff && !q ? 'No differences: the chosen roles all follow the organization.' : `No widgets match “${query.trim()}”.`}</EmptyState>
      ) : (
        <Table<Widget>
          caption="Widget visibility by role"
          className="ad-table ad-matrix"
          rows={rows}
          rowKey={(w) => w.id}
          columns={columns}
          footer={(
            <span className="ad-matrix__footer">
              <span className="ad-diff ad-diff--key" aria-hidden />
              Differs from the organization · {rows.filter((w) => differs(w.id)).length} of {rows.length} widgets
            </span>
          )}
        />
      )}
    </div>
  );
}
