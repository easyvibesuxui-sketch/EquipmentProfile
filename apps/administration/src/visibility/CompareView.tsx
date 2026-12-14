import { Fragment, useState } from 'react';
import { Switch, TextField } from '@syn/design-system';
import {
  categories, changedIds, countStates, effective, roles, visibilities, visibilityById, widgets, type VisibilitySettings,
} from './data';
import { StateDot } from './VisibilityControl';

interface Props {
  draft: VisibilitySettings;
  /** Open a scope in the Widget visibility tab (null = Organization default). */
  onEdit: (scope: string | null) => void;
}

/**
 * Compare roles: every widget down, the organization default and the chosen roles across. A cell that differs from
 * the default is marked (Candy Apple edge); "Differences only" keeps the widgets where some chosen role differs.
 */
export function CompareView({ draft, onEdit }: Props) {
  const [shown, setShown] = useState<Set<string>>(() => new Set(roles.map((r) => r.id)));
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const cols = roles.filter((r) => shown.has(r.id));
  const configs = Object.fromEntries(cols.map((r) => [r.id, effective(draft, r.id)]));
  const differs = (id: string) => cols.some((r) => configs[r.id][id] !== draft.org[id]);
  const toggle = (id: string) => setShown((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const groups = categories
    .map((c) => ({ ...c, items: widgets.filter((w) => w.category === c.id && (!q || w.label.toLowerCase().includes(q)) && (!onlyDiff || differs(w.id))) }))
    .filter((g) => g.items.length > 0);
  const totalDiff = widgets.filter((w) => differs(w.id)).length;

  return (
    <div className="ad-compare">
      <div className="ad-compare__tools">
        <TextField
          label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
        />
        <div className="ad-compare__roles" role="group" aria-label="Roles to compare">
          <span className="ad-compare__roles-label">Roles</span>
          {roles.map((r) => (
            <button key={r.id} type="button" aria-pressed={shown.has(r.id)} className="ad-chip" onClick={() => toggle(r.id)}>
              {r.name}
            </button>
          ))}
        </div>
        <Switch label={`Differences only (${totalDiff})`} hideLabel={false} size={20} checked={onlyDiff} onChange={(e) => setOnlyDiff(e.currentTarget.checked)} />
        <ul className="ad-compare__legend" aria-label="Legend">
          {visibilities.map((v) => <li key={v.id}><StateDot value={v.id} />{v.label}</li>)}
          <li><span aria-hidden className="ad-compare__mark" />Differs from the organization default</li>
        </ul>
      </div>

      {cols.length === 0 ? (
        <div className="ad-empty" role="status">
          <p className="ad-empty__title">No roles chosen</p>
          <p className="ad-empty__hint">Choose at least one role above to compare it with the organization default.</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="ad-empty" role="status">
          <p className="ad-empty__title">{onlyDiff && !q ? 'No differences' : `No widgets match “${query.trim()}”`}</p>
          <p className="ad-empty__hint">{onlyDiff && !q ? 'The chosen roles all follow the organization default.' : 'Check the spelling.'}</p>
        </div>
      ) : (
        <div className="ad-compare__scroll" tabIndex={0} role="region" aria-label="Widget visibility by role">
          <table className="ad-matrix">
            <thead>
              <tr>
                <th scope="col" className="ad-matrix__corner">Widget</th>
                <th scope="col" className="ad-matrix__col ad-matrix__col--org">
                  <span className="ad-matrix__name">Organization default</span>
                  <span className="ad-matrix__meta">Everyone</span>
                  <button type="button" className="ad-matrix__edit" onClick={() => onEdit(null)}>Edit</button>
                </th>
                {cols.map((r) => {
                  const n = changedIds(draft, r.id).length;
                  return (
                    <th key={r.id} scope="col" className="ad-matrix__col">
                      <span className="ad-matrix__name">{r.name}</span>
                      <span className="ad-matrix__meta">{r.users} users · {n ? `${n} changes` : 'Follows default'}</span>
                      <button type="button" className="ad-matrix__edit" onClick={() => onEdit(r.id)} aria-label={`Edit ${r.name}`}>Edit</button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <Fragment key={g.id}>
                  <tr className="ad-matrix__group">
                    <th scope="colgroup" colSpan={cols.length + 2}>{g.label}</th>
                  </tr>
                  {g.items.map((w) => (
                    <tr key={w.id}>
                      <th scope="row" className="ad-matrix__widget">{w.label}</th>
                      <td className="ad-matrix__cell ad-matrix__cell--org">
                        <span className="ad-matrix__value"><StateDot value={draft.org[w.id]} />{visibilityById.get(draft.org[w.id])!.short}</span>
                      </td>
                      {cols.map((r) => {
                        const v = configs[r.id][w.id];
                        const diff = v !== draft.org[w.id];
                        return (
                          <td key={r.id} className={diff ? 'ad-matrix__cell is-diff' : 'ad-matrix__cell'}>
                            <span className="ad-matrix__value">
                              <StateDot value={v} />{visibilityById.get(v)!.short}
                              {diff && <span className="syn-visually-hidden"> (differs from the organization default)</span>}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="ad-matrix__widget">Total</th>
                {[draft.org, ...cols.map((r) => configs[r.id])].map((c, i) => {
                  const n = countStates(c);
                  return (
                    <td key={i} className="ad-matrix__cell ad-matrix__total">
                      {visibilities.map((v) => <span key={v.id} className="ad-matrix__value"><StateDot value={v.id} />{n[v.id]} {v.short.toLowerCase()}</span>)}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
