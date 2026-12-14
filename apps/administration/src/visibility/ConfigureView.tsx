import { useMemo, useState } from 'react';
import {
  Avatar, Button, Card, EmptyState, IconButton, Section, Segmented, StatusBadge, Switch, Table, TextField,
} from '@syn/design-system';
import { MaskIcon } from '@sam/shared';
import organizationIcon from '../settings/icons/organization.svg';
import {
  categories, changedIds, countStates, effective, roles, roleById, setVisibility, visibilities, visibilityById, widgets,
  type Visibility, type VisibilitySettings, type Widget, type WidgetCategory,
} from './data';
import { StateBadge, VisibilityControl, stateTone } from './VisibilityControl';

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

/** The scopes in Syn Sections: the organization default first, then every SAM role with what it changes. */
function ScopeList({ draft, dirty, scope, onScope }: Pick<Props, 'draft' | 'dirty' | 'scope' | 'onScope'>) {
  const item = (id: string | null, icon: JSX.Element, name: string, meta: JSX.Element | string) => (
    <li key={id ?? 'org'}>
      <button type="button" className="ad-scope" aria-current={scope === id ? 'true' : undefined} onClick={() => onScope(id)}>
        {icon}
        <span className="ad-scope__text">
          <span className="ad-scope__name">{name}</span>
          <span className="ad-scope__meta">{meta}</span>
          {dirty.includes(id) && <StatusBadge tone="warning">Unsaved</StatusBadge>}
        </span>
      </button>
    </li>
  );
  return (
    <nav className="ad-scopes" aria-label="Applies to">
      <Section title="Organization" size="md">
        <ul className="ad-scopes__list">
          {item(null, <span className="ad-scope__org"><MaskIcon src={organizationIcon} size={16} /></span>, 'Organization default', 'Everyone, unless their role differs')}
        </ul>
      </Section>
      <Section title={`Roles (${roles.length})`} size="md">
        <ul className="ad-scopes__list">
          {roles.map((r) => {
            const n = changedIds(draft, r.id).length;
            return item(r.id, <Avatar size={32} name={r.name} />, r.name, (
              <>{plural(r.users, 'user')} · <span className={n ? 'ad-scope__changes' : undefined}>{n ? plural(n, 'change') : 'Follows default'}</span></>
            ));
          })}
        </ul>
      </Section>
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
  const set = (id: string, v: Visibility) => onChange(setVisibility(draft, scope, id, v));

  const typeOptions = [
    { value: 'all', label: <>All <span className="ad-count">{widgets.length}</span></> },
    ...categories.map((c) => ({ value: c.id, label: <>{c.label} <span className="ad-count">{widgets.filter((w) => w.category === c.id).length}</span></> })),
  ];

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
            <li key={v.id}>
              <Card title={<StateBadge value={v.id} />} actions={<span className="ad-legend__count" aria-label={`${counts[v.id]} widgets`}>{counts[v.id]}</span>}>
                <p className="ad-legend__meaning">{v.meaning}</p>
              </Card>
            </li>
          ))}
        </ul>

        <div className="ad-tools">
          <TextField
            label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
            value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
          />
          <Segmented label="Widget type" value={type} onChange={(v) => setType(v as WidgetCategory | 'all')} options={typeOptions} className="ad-tools__type" />
          {role && (
            <Switch label={`Only changes (${changed.size})`} hideLabel={false} size={20} checked={onlyChanges} onChange={(e) => setOnlyChanges(e.currentTarget.checked)} />
          )}
        </div>

        {groups.length === 0 && (
          <EmptyState action={<Button variant="secondary" size="sm" onClick={clearFilters}>Show all widgets</Button>}>
            {onlyChanges && !q ? `${role?.name} has no changes: every widget follows the organization default.` : `No widgets match “${query.trim()}”.`}
          </EmptyState>
        )}

        {groups.map((g) => {
          const gc: Record<Visibility, number> = { default: 0, optional: 0, unavailable: 0 };
          g.items.forEach((w) => { gc[config[w.id]] += 1; });
          return (
            <Section
              key={g.id}
              title={g.label}
              className="ad-group"
              actions={(
                <span className="ad-group__counts">
                  {visibilities.filter((v) => gc[v.id]).map((v) => (
                    <StatusBadge key={v.id} tone={stateTone[v.id]}>{gc[v.id]} {v.short.toLowerCase()}</StatusBadge>
                  ))}
                </span>
              )}
            >
              <Table<Widget>
                caption={`${g.label} widgets`}
                rows={g.items}
                rowKey={(w) => w.id}
                className="ad-table"
                columns={[
                  {
                    key: 'widget',
                    header: 'Widget',
                    render: (w) => {
                      const others = scope ? [] : differingRoles(w.id);
                      return (
                        <span className="ad-widget">
                          <span className="ad-widget__label">{w.label}</span>
                          <span className="ad-widget__desc">{w.description}</span>
                          {changed.has(w.id) && (
                            <span className="ad-widget__note">
                              <StatusBadge tone="warning">Changed</StatusBadge>
                              Organization default: {visibilityById.get(draft.org[w.id])!.label}
                            </span>
                          )}
                          {others.length > 0 && <span className="ad-widget__note">Different in {others.map((r) => r.name).join(', ')}</span>}
                        </span>
                      );
                    },
                  },
                  {
                    key: 'visibility',
                    header: 'Visibility',
                    align: 'end',
                    render: (w) => <VisibilityControl value={config[w.id]} label={w.label} onChange={(v) => set(w.id, v)} />,
                  },
                ]}
                rowActions={scope ? (w) => (changed.has(w.id) ? (
                  <IconButton
                    icon="undo" size="sm" variant="outline"
                    label={`${w.label}: use the organization default`}
                    onClick={() => set(w.id, draft.org[w.id])}
                  />
                ) : null) : undefined}
              />
            </Section>
          );
        })}
      </section>
    </div>
  );
}
