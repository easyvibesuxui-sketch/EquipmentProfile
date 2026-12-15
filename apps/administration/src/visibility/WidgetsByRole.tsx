import { useState } from 'react';
import { Button, Switch, TextField } from '@syn/design-system';
import '@ep/widgets/ManageWidgets.css';
import { categories, categoryById, roles, stateOf, viewOf, widgets, type OverviewSettings, type Scope, type WidgetCategory } from './data';
import { hrefOf } from './route';
import { DiffMark, IconBadge, StateValue } from './states';

/** Type filter labels, as in Manage Widgets. */
const typeLabel = (id: WidgetCategory, label: string) => (id === 'connected' ? 'Connected Entities' : label);

/**
 * "Widgets by role": every widget down, the organization default and each role across, in the same Settings list
 * as the roles. A role's state that differs from the default carries the edited icon. The Type filter is the
 * one of Manage Widgets.
 */
export function WidgetsByRole({ settings, onOpen }: { settings: OverviewSettings; onOpen: (scope: Scope) => void }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  const [onlyDiff, setOnlyDiff] = useState(false);
  const q = query.trim().toLowerCase();

  const org = (id: string) => stateOf(settings.org, id);
  const state = (roleId: string, id: string) => stateOf(viewOf(settings, roleId), id);
  const differs = (id: string) => roles.some((r) => state(r.id, id) !== org(id));
  const rows = widgets.filter((w) => (type === 'all' || w.category === type) && (!q || w.label.toLowerCase().includes(q)) && (!onlyDiff || differs(w.id)));
  const filters = [{ id: 'all' as const, label: 'All', count: widgets.length }, ...categories.map((c) => ({ id: c.id, label: typeLabel(c.id, c.label), count: widgets.filter((w) => w.category === c.id).length }))];

  return (
    <>
      <div className="ad-toolbar ad-toolbar--wrap">
        <TextField
          label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-toolbar__search"
        />
        <div className="ad-toolbar__actions">
          <Switch label="Differences only" hideLabel={false} size={20} checked={onlyDiff} onChange={(e) => setOnlyDiff(e.currentTarget.checked)} />
        </div>
        <div className="ep-widgets-type ad-toolbar__type">
          <span className="ep-widgets-type__label" id="ad-widgets-type">Type</span>
          <div className="ep-widgets-filter" role="radiogroup" aria-labelledby="ad-widgets-type">
            {filters.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={type === f.id} className="ep-widgets-filter__option" onClick={() => setType(f.id)}>
                {f.label}
                <span className="ep-widgets-filter__count" aria-label={`${f.count} widgets`}>{f.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ad-list ad-list--scroll" role="region" aria-label="Widgets by role" tabIndex={0}>
        {rows.length === 0 ? (
          <div className="ad-list__empty" role="status">
            <p className="ad-list__empty-title">{onlyDiff && !q ? 'Every role shows these widgets as the default does' : `No widget matches “${query.trim()}”`}</p>
            <Button variant="secondary" size="sm" onClick={() => { setQuery(''); setType('all'); setOnlyDiff(false); }}>Show all widgets</Button>
          </div>
        ) : (
          <table className="ad-table ad-table--matrix">
            <caption className="syn-visually-hidden">Widget visibility of each role</caption>
            <thead>
              <tr>
                <th scope="col">Widget</th>
                <th scope="col"><a className="ad-colhead" href={hrefOf({ page: 'role', scope: null, edit: false })} onClick={(e) => { e.preventDefault(); onOpen(null); }}>Organization default</a></th>
                {roles.map((r) => (
                  <th key={r.id} scope="col">
                    <a className="ad-colhead" href={hrefOf({ page: 'role', scope: r.id, edit: false })} onClick={(e) => { e.preventDefault(); onOpen(r.id); }}>{r.name}</a>
                    {!settings.roles[r.id] && <span className="ad-colhead__meta">Follows default</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} className="ad-table__row is-static">
                  <th scope="row">
                    <span className="ad-identity__text">
                      <span className="ad-identity__name">{w.label}</span>
                      <span className="ad-identity__meta">{categoryById.get(w.category)!.label}</span>
                    </span>
                  </th>
                  <td><StateValue value={org(w.id)} short /></td>
                  {roles.map((r) => {
                    const v = state(r.id, w.id);
                    const diff = v !== org(w.id);
                    return (
                      <td key={r.id} className={diff ? 'is-diff' : undefined}>
                        <span className="ad-statecell">
                          <StateValue value={v} short />
                          {diff && <DiffMark orgDefault={org(w.id)} />}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="ad-count">
        Count <span>{rows.length}</span>
        <span className="ad-count__key"><IconBadge name="edit" />Differs from the organization default</span>
      </p>
    </>
  );
}
