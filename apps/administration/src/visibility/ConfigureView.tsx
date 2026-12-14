import { useMemo, useState } from 'react';
import { Button, Icon, IconButton, Switch, TextField } from '@syn/design-system';
import { MaskIcon } from '@sam/shared';
import organizationIcon from '../settings/icons/organization.svg';
import {
  categories, changedIds, countStates, effective, roles, roleById, setVisibility, visibilities, visibilityById, widgets,
  type VisibilitySettings, type WidgetCategory,
} from './data';
import { StateDot, VisibilityControl } from './VisibilityControl';

interface Props {
  draft: VisibilitySettings;
  /** Scopes with unsaved changes (null = the organization default). */
  dirty: Array<string | null>;
  /** null = Organization default, else a role id. */
  scope: string | null;
  onScope: (scope: string | null) => void;
  onChange: (next: VisibilitySettings) => void;
  onPreview: (roleId: string | null) => void;
  onReset: (roleId: string) => void;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The scopes: the organization default first, then every SAM role with what it changes. */
function ScopeList({ draft, dirty, scope, onScope }: Pick<Props, 'draft' | 'dirty' | 'scope' | 'onScope'>) {
  return (
    <nav className="ad-scopes" aria-label="Applies to">
      <p className="ad-scopes__title" id="ad-scopes-org">Organization</p>
      <ul className="ad-scopes__list" aria-labelledby="ad-scopes-org">
        <li>
          <button type="button" className="ad-scope" aria-current={scope === null ? 'true' : undefined} onClick={() => onScope(null)}>
            <span className="ad-scope__icon"><MaskIcon src={organizationIcon} size={20} /></span>
            <span className="ad-scope__text">
              <span className="ad-scope__name">Organization default</span>
              <span className="ad-scope__meta">Everyone, unless their role differs</span>
            </span>
            {dirty.includes(null) && <span className="ad-scope__unsaved">Unsaved</span>}
          </button>
        </li>
      </ul>
      <p className="ad-scopes__title" id="ad-scopes-roles">Roles <span className="ad-scopes__count">{roles.length}</span></p>
      <ul className="ad-scopes__list" aria-labelledby="ad-scopes-roles">
        {roles.map((r) => {
          const n = changedIds(draft, r.id).length;
          return (
            <li key={r.id}>
              <button type="button" className="ad-scope" aria-current={scope === r.id ? 'true' : undefined} onClick={() => onScope(r.id)}>
                <span className="ad-scope__icon"><Icon name="person" size={20} /></span>
                <span className="ad-scope__text">
                  <span className="ad-scope__name">{r.name}</span>
                  <span className="ad-scope__meta">
                    {plural(r.users, 'user')} · <span className={n ? 'ad-scope__changes' : undefined}>{n ? plural(n, 'change') : 'Follows default'}</span>
                  </span>
                </span>
                {dirty.includes(r.id) && <span className="ad-scope__unsaved">Unsaved</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Settings → Equipment Profile → Widget visibility: one scope at a time, every widget with its state. */
export function ConfigureView({ draft, dirty, scope, onScope, onChange, onPreview, onReset }: Props) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  const [onlyChanges, setOnlyChanges] = useState(false);

  const role = scope ? roleById.get(scope)! : null;
  const config = effective(draft, scope);
  const changed = new Set(scope ? changedIds(draft, scope) : []);
  const counts = countStates(config);
  const q = query.trim().toLowerCase();

  /** Organization view: which roles set a widget differently. */
  const differingRoles = (id: string) => roles.filter((r) => changedIds(draft, r.id).includes(id));

  const groups = useMemo(() => categories
    .filter((c) => type === 'all' || c.id === type)
    .map((c) => ({
      ...c,
      items: widgets.filter((w) => w.category === c.id
        && (!q || w.label.toLowerCase().includes(q))
        && (!onlyChanges || !scope || changed.has(w.id))),
    }))
    .filter((g) => g.items.length > 0),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [type, q, onlyChanges, scope, draft]);

  const clearFilters = () => { setQuery(''); setType('all'); setOnlyChanges(false); };

  return (
    <div className="ad-config">
      <ScopeList draft={draft} dirty={dirty} scope={scope} onScope={onScope} />

      <section className="ad-editor" aria-labelledby="ad-editor-title">
        <header className="ad-editor__head">
          <div className="ad-editor__heading">
            <p className="ad-editor__eyebrow">{role ? 'Role' : 'All roles'}</p>
            <h2 className="ad-editor__title syn-title-text" id="ad-editor-title">{role ? role.name : 'Organization default'}</h2>
            <p className="ad-editor__sub">
              {role
                ? `${role.description} · ${plural(role.users, 'user')}. Widgets this role doesn't change follow the organization default.`
                : 'Applies to everyone in the organization. A role keeps only what it changes; everything else follows this default.'}
            </p>
          </div>
          <div className="ad-editor__actions">
            <Button variant="secondary" size="sm" iconStart="eye" onClick={() => onPreview(scope)}>Preview as user</Button>
            {role && (
              <Button variant="secondary" size="sm" iconStart="undo" disabled={changed.size === 0} onClick={() => onReset(role.id)}>
                Reset to organization default
              </Button>
            )}
          </div>
        </header>

        {/* What the three states mean, with how many widgets are in each for this scope. */}
        <ul className="ad-legend" aria-label="Visibility states">
          {visibilities.map((v) => (
            <li key={v.id} className="ad-legend__item">
              <span className="ad-legend__top">
                <StateDot value={v.id} />
                <span className="ad-legend__label">{v.label}</span>
                <span className="ad-legend__count">{counts[v.id]}</span>
              </span>
              <span className="ad-legend__meaning">{v.meaning}</span>
            </li>
          ))}
        </ul>

        <div className="ad-tools">
          <TextField
            label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
            value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
          />
          <div className="ad-filter" role="radiogroup" aria-label="Type">
            {[{ id: 'all' as const, label: 'All', count: widgets.length }, ...categories.map((c) => ({ id: c.id, label: c.label, count: widgets.filter((w) => w.category === c.id).length }))].map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={type === f.id} className="ad-filter__option" onClick={() => setType(f.id)}>
                {f.label}
                <span className="ad-filter__count" aria-label={`${f.count} widgets`}>{f.count}</span>
              </button>
            ))}
          </div>
          {role && (
            <Switch label={`Only changes (${changed.size})`} hideLabel={false} size={20} checked={onlyChanges} onChange={(e) => setOnlyChanges(e.currentTarget.checked)} className="ad-tools__switch" />
          )}
        </div>

        {groups.length === 0 && (
          <div className="ad-empty" role="status">
            <p className="ad-empty__title">{onlyChanges && !q ? `${role?.name} has no changes` : `No widgets match “${query.trim()}”`}</p>
            <p className="ad-empty__hint">{onlyChanges && !q ? 'Every widget follows the organization default.' : 'Check the spelling, or search all types.'}</p>
            <Button variant="secondary" size="sm" onClick={clearFilters}>Show all widgets</Button>
          </div>
        )}

        {groups.map((g) => {
          const gc = { default: 0, optional: 0, unavailable: 0 };
          g.items.forEach((w) => { gc[config[w.id]] += 1; });
          return (
            <section key={g.id} className="ad-group" aria-labelledby={`ad-g-${g.id}`}>
              <h3 className="ad-group__head" id={`ad-g-${g.id}`}>
                <span className="syn-title-text">{g.label}</span>
                <span className="ad-group__counts">
                  {visibilities.filter((v) => gc[v.id]).map((v) => (
                    <span key={v.id} className="ad-group__count"><StateDot value={v.id} />{gc[v.id]} {v.short.toLowerCase()}</span>
                  ))}
                </span>
              </h3>
              <ul className="ad-group__list">
                {g.items.map((w) => {
                  const value = config[w.id];
                  const isChanged = changed.has(w.id);
                  const others = scope ? [] : differingRoles(w.id);
                  return (
                    <li key={w.id} className={['ad-row', isChanged && 'is-changed'].filter(Boolean).join(' ')}>
                      <div className="ad-row__text">
                        <span className="ad-row__label" id={`ad-w-${w.id}`}>{w.label}</span>
                        <span className="ad-row__desc">{w.description}</span>
                        {isChanged && (
                          <span className="ad-row__note">
                            <span className="ad-row__changed">Changed</span>
                            Organization default: {visibilityById.get(draft.org[w.id])!.label}
                          </span>
                        )}
                        {others.length > 0 && (
                          <span className="ad-row__note ad-row__note--muted">
                            Different in {others.map((r) => r.name).join(', ')}
                          </span>
                        )}
                      </div>
                      <div className="ad-row__controls">
                        {isChanged && (
                          <IconButton
                            icon="undo" size="sm" variant="outline"
                            label={`${w.label}: use the organization default`}
                            onClick={() => onChange(setVisibility(draft, scope, w.id, draft.org[w.id]))}
                          />
                        )}
                        <VisibilityControl value={value} labelledBy={`ad-w-${w.id}`} onChange={(v) => onChange(setVisibility(draft, scope, w.id, v))} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </section>
    </div>
  );
}
