import { Button, ColorDot, Icon, Segmented } from '@syn/design-system';
import { ProfileHeader } from '@ep/profile/ProfileHeader';
import { OverviewTab } from '@ep/overview/OverviewTab';
import type { WidgetLayout } from '@ep/widgets/layout';
import { changedIds, countStates, roleById, roles, visibilities, viewOf, type OverviewSettings, type Scope } from './data';
import { stateColor } from './VisibilityControl';

export type Mode = 'preview' | 'edit';

interface Props {
  /** The settings shown: the draft while there is one, else the saved ones. */
  settings: OverviewSettings;
  /** Views with unsaved changes (null = the organization's). */
  dirty: Scope[];
  scope: Scope;
  onScope: (scope: Scope) => void;
  mode: Mode;
  onMode: (mode: Mode) => void;
  /** An edit of the layout in view (Edit Mode's grid). */
  onLayout: (layout: WidgetLayout) => void;
  onWidgets: () => void;
  onUserPreview: () => void;
  onFollowOrg: (roleId: string) => void;
}

const ORG = 'org';
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Settings → Equipment Profile → Overview: the Equipment Profile's Edit Mode for every view at once. The View
 * switch has the organization's Overview and each SAM role (the profile itself offers Organization / You); Preview
 * shows the page as that role's users get it, Edit is the profile's own Edit Mode (move, resize, remove) with
 * Widgets for the three states.
 */
export function OverviewByRole({ settings, dirty, scope, onScope, mode, onMode, onLayout, onWidgets, onUserPreview, onFollowOrg }: Props) {
  const role = scope ? roleById.get(scope)! : null;
  const own = scope ? settings.roles[scope] : null;
  const view = viewOf(settings, scope);
  const counts = countStates(view);
  const editing = mode === 'edit';
  const following = roles.filter((r) => !settings.roles[r.id]);
  const changed = scope ? changedIds(settings, scope).length : 0;

  const viewOptions = [
    { id: ORG, name: 'Organization', isDirty: dirty.includes(null) },
    ...roles.map((r) => ({ id: r.id, name: r.name, isDirty: dirty.includes(r.id) })),
  ].map((o) => ({
    value: o.id,
    label: <>{o.name}{o.isDirty && <ColorDot color="var(--syn-status-warning)" variant="plain" size={6} label="unsaved changes" />}</>,
  }));

  return (
    <div className="ad-overview">
      <section className="ep-edit-banner ad-banner" aria-labelledby="ad-banner-title">
        <div className="ep-edit-banner__text">
          <h2 id="ad-banner-title" className="ep-edit-banner__title">{editing ? 'Edit Mode' : 'Equipment Overview by role'}</h2>
          <p className="ep-edit-banner__hint">
            {editing
              ? 'Move, resize or remove widgets, and use Widgets to make each one visible by default, optional or unavailable. Users can still change their own layout within these limits.'
              : 'The Overview of the equipment profile as each role gets it. Roles without their own Overview follow the organization’s.'}
          </p>
          <div className="ep-edit-banner__status ad-banner__views">
            <span className="ep-edit-banner__label" aria-hidden>View</span>
            <Segmented label="View" value={scope ?? ORG} onChange={(v) => onScope(v === ORG ? null : v)} options={viewOptions} className="ad-views" />
          </div>
        </div>
        <div className="ad-banner__actions">
          <Segmented
            label="Mode" value={mode} onChange={(m) => onMode(m as Mode)}
            options={[{ value: 'preview', label: <><Icon name="eye" size={14} />Preview</> }, { value: 'edit', label: <><Icon name="edit" size={14} />Edit</> }]}
            className="ad-mode"
          />
          {editing ? (
            <button type="button" className="ep-edit-banner__widgets" onClick={onWidgets} aria-label={`Widgets, ${counts.default} on`}>
              <Icon name="plus-in-circle" size={14} />
              Widgets
              <span className="ep-edit-banner__count" aria-hidden>{counts.default}</span>
            </button>
          ) : (
            <Button variant="secondary" size="sm" iconStart="person" onClick={onUserPreview}>User’s Manage Widgets</Button>
          )}
        </div>
      </section>

      {/* What this view is and who gets it. */}
      <div className="ad-viewbar" role="status">
        <p className="ad-viewbar__text">
          {!role && <><strong>Organization Overview.</strong> Used by everyone whose role has no Overview of its own{following.length ? `: ${following.map((r) => r.name).join(', ')}` : ''}.</>}
          {role && !own && <><strong>{role.name}</strong> follows the organization Overview · {plural(role.users, 'user')}. Edit to give the role its own.</>}
          {role && own && <><strong>{role.name}</strong> has its own Overview · {plural(role.users, 'user')} · {changed ? `${plural(changed, 'widget')} set differently from the organization` : 'the same widgets as the organization'}.</>}
        </p>
        <span className="ad-viewbar__counts">
          {visibilities.map((v) => <span key={v.id} className="ad-viewbar__count"><ColorDot color={stateColor[v.id]} variant="plain" size={8} />{counts[v.id]} {v.short.toLowerCase()}</span>)}
        </span>
        {role && own && <Button variant="secondary" size="sm" iconStart="undo" onClick={() => onFollowOrg(role.id)}>Use the organization Overview</Button>}
      </div>

      {/* The equipment profile as the role sees it (Preview) or in Edit Mode. */}
      <div className={editing ? 'ad-canvas ep-profile is-editing' : 'ad-canvas ep-profile'}>
        <ProfileHeader />
        <div className="ep-profile__panel">
          <OverviewTab
            key={`${scope ?? ORG}-${mode}`}
            layout={view.layout}
            editing={editing}
            onChange={onLayout}
            onEdit={() => { onMode('edit'); onWidgets(); }}
            onAddWidget={onWidgets}
          />
        </div>
      </div>
    </div>
  );
}
