import { useEffect, useRef } from 'react';
import { Button, Icon, Tabs } from '@syn/design-system';
import { ProfileHeader } from '@ep/profile/ProfileHeader';
import { OverviewTab } from '@ep/overview/OverviewTab';
import type { WidgetLayout } from '@ep/widgets/layout';
import { changedIds, layoutDiffers, roleById, roles, viewOf, type OverviewSettings, type Scope, type Visibility } from './data';
import { RoleWidgetsTable } from './RoleWidgetsTable';
import { hrefOf, listRoute, type DetailTab } from './route';

interface Props {
  settings: OverviewSettings;
  scope: Scope;
  tab: DetailTab;
  onTab: (tab: DetailTab) => void;
  /** Preview's layout editing (the Equipment Profile's own Edit Mode). */
  editing: boolean;
  onEditing: (on: boolean) => void;
  onState: (id: string, v: Visibility) => void;
  onLayout: (layout: WidgetLayout) => void;
  /** Gives a role that follows the organization default its own copy. */
  onOwn: () => void;
  /** Puts a role back on the organization default. */
  onFollow: () => void;
  onUserPreview: () => void;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Settings → Equipment Profile → one role (or the organization default). Its widgets as a table to manage, and a
 * preview of the equipment profile as the role's users get it, where the layout can be edited as in the profile.
 */
export function RoleView({ settings, scope, tab, onTab, editing, onEditing, onState, onLayout, onOwn, onFollow, onUserPreview }: Props) {
  const role = scope ? roleById.get(scope)! : null;
  const own = scope ? settings.roles[scope] : null;
  const view = viewOf(settings, scope);
  const name = role ? role.name : 'Organization default';
  const following = roles.filter((r) => !settings.roles[r.id]);
  const changed = scope ? changedIds(settings, scope).length : 0;
  // Opening a role's page moves focus to its name, so keyboard and screen reader users start there.
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [scope]);

  const status = !role
    ? (following.length
      ? `Used by ${plural(following.length, 'role')} without their own Overview: ${following.map((r) => r.name).join(', ')} (${plural(following.reduce((n, r) => n + r.users, 0), 'user')}).`
      : 'Every role has its own Overview, so no one uses the organization default right now.')
    : own
      ? `Own Overview · ${changed ? `${plural(changed, 'widget')} set differently from the organization default` : 'the same widgets as the organization default'}${layoutDiffers(settings, role.id) ? ' · own layout' : ''}.`
      : 'Uses the organization default. Change a widget, or create its own Overview, to set it for this role only.';

  const preview = (
    <div className="ad-rolepreview">
      <div className="ad-rolepreview__bar">
        <p className="ad-rolepreview__text">
          {editing
            ? 'Move, resize or remove widgets as in the equipment profile’s Edit Mode. A removed widget becomes Optional.'
            : `The Overview ${role ? `${role.name} users see` : 'users see'} the first time they open an equipment profile.`}
        </p>
        {!editing && (
          <div className="ad-rolepreview__actions">
            <Button variant="secondary" size="sm" iconStart="person" onClick={onUserPreview}>User’s Manage Widgets</Button>
            <Button variant="secondary" size="sm" iconStart="edit" onClick={() => onEditing(true)}>Edit layout</Button>
          </div>
        )}
      </div>
      <div className={editing ? 'ad-canvas ep-profile is-editing' : 'ad-canvas ep-profile'}>
        <ProfileHeader />
        <div className="ep-profile__panel">
          <OverviewTab
            key={`${scope ?? 'org'}-${editing}`}
            layout={view.layout}
            editing={editing}
            onChange={onLayout}
            onEdit={() => onEditing(true)}
            onAddWidget={() => { onEditing(false); onTab('widgets'); }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="ad-detail">
      <a className="ad-back" href={hrefOf(listRoute)}><Icon name="back" size={16} />Equipment Overview</a>

      <header className="ad-detail__head">
        <div className="ad-detail__text">
          <h2 ref={title} tabIndex={-1} className="ad-detail__title">{name}</h2>
          <p className="ad-detail__meta">{role ? `${role.description} · ${plural(role.users, 'user')}` : 'The Overview for every role without its own'}</p>
        </div>
        {role && (own
          ? <Button variant="secondary" size="sm" iconStart="undo" onClick={onFollow}>Use organization default</Button>
          : <Button variant="secondary" size="sm" iconStart="copy" onClick={onOwn}>Create own Overview</Button>)}
      </header>
      <p className="ad-detail__status" role="status">{status}</p>

      <Tabs
        label={`${name} Overview`}
        size="md"
        value={tab}
        onChange={(id) => onTab(id as DetailTab)}
        className="ad-detail__tabs"
        items={[
          { id: 'widgets', label: 'Widgets', content: <RoleWidgetsTable view={view} org={role ? settings.org : null} onChange={onState} /> },
          { id: 'preview', label: 'Preview', content: preview },
        ]}
      />
    </div>
  );
}
