import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Button, ColorDot, Icon, IconButton } from '@syn/design-system';
import { ProfileHeader } from '@ep/profile/ProfileHeader';
import { ProfileTabs } from '@ep/profile/ProfileTabs';
import { OverviewTab } from '@ep/overview/OverviewTab';
import { profileTabs } from '@ep/data/equipment';
import type { WidgetLayout } from '@ep/widgets/layout';
import { RowMenu } from '../settings/RowMenu';
import { changedIds, layoutDiffers, roleById, roles, viewOf, type OverviewSettings, type Scope } from './data';
import { hrefOf, listRoute } from './route';

type Source = 'default' | 'own';
const SOURCES: Array<{ id: Source; label: string }> = [
  { id: 'default', label: 'Organization default' },
  { id: 'own', label: 'Own for this role' },
];

/**
 * The profile's "View" switcher of Edit Mode (Organization | You), here choosing what the role's users get: the
 * organization default, or the role's own Overview. Same classes as the profile's (EditMode.css), so it looks and
 * moves the same; a radio group, arrow keys move.
 */
function SourceSwitcher({ value, onChange }: { value: Source; onChange: (s: Source) => void }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = (i + 1) % 2;
    onChange(SOURCES[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="ep-scope" role="radiogroup" aria-labelledby="ad-source-label" style={{ '--at': SOURCES.findIndex((s) => s.id === value) } as CSSProperties}>
      <span className="ep-scope__thumb" aria-hidden />
      {SOURCES.map((s, i) => (
        <button
          key={s.id} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={value === s.id}
          tabIndex={value === s.id ? 0 : -1} className="ep-scope__option" onClick={() => onChange(s.id)} onKeyDown={(e) => onKey(e, i)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

/** The profile's Edit Mode banner (Figma 17107:61461) for a role: its classes, art and Widgets button. */
function RoleEditBanner({ name, source, onSource, widgetCount, onWidgets }: {
  name: string;
  /** Roles only: what the role's users get. */
  source?: Source;
  onSource?: (s: Source) => void;
  widgetCount: number;
  onWidgets: () => void;
}) {
  return (
    <section className="ep-edit-banner" aria-labelledby="ep-edit-title">
      <div className="ep-edit-banner__text">
        <h2 id="ep-edit-title" className="ep-edit-banner__title">Edit Mode: {name}</h2>
        <p className="ep-edit-banner__hint">
          {source
            ? 'Set the Overview this role’s users get: which widgets, where and how big. Widgets sets what they may add or never see. Users can still hide widgets and add Optional ones.'
            : 'Set the Overview of every role without its own: which widgets, where and how big. Widgets sets what users may add or never see.'}
        </p>
        {source && onSource && (
          <div className="ep-edit-banner__status">
            <span id="ad-source-label" className="ep-edit-banner__label">Overview</span>
            <SourceSwitcher value={source} onChange={onSource} />
          </div>
        )}
      </div>
      <svg className="ep-edit-banner__art" width="116" height="116" viewBox="0 0 80 80" fill="none" aria-hidden>
        <rect x="20.5" y="20.5" width="39" height="11" rx="3" />
        <rect x="20.5" y="38.5" width="15" height="21" rx="3" />
        <path d="M44 59.5h-3.5V56l11-11a2.5 2.5 0 0 1 3.5 0v0a2.5 2.5 0 0 1 0 3.5l-11 11Z" />
        <path d="m49.5 47.5 3.5 3.5" />
      </svg>
      <button type="button" className="ep-edit-banner__widgets" onClick={onWidgets} aria-label={`Widgets, ${widgetCount} on the Overview`}>
        <Icon name="plus-in-circle" size={14} />
        Widgets
        <span className="ep-edit-banner__count" aria-hidden>{widgetCount}</span>
      </button>
    </section>
  );
}

interface Props {
  settings: OverviewSettings;
  scope: Scope;
  editing: boolean;
  onEdit: () => void;
  onLayout: (layout: WidgetLayout) => void;
  onSource: (s: Source) => void;
  onWidgets: () => void;
  onUserPreview: () => void;
  /** Saved at once from the "…" menu (outside Edit Mode). */
  onFollowNow: () => void;
  /** The Edit Mode bar (Discard, Reset, Save). */
  bar: ReactNode;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * One role's equipment profile, as its users get it: the profile's own header, tabs and Overview. The gear or
 * "Edit Overview" opens the profile's Edit Mode on it (banner, grid, Widgets drawer, bottom bar), the same as in an
 * equipment profile.
 */
export function RolePage({ settings, scope, editing, onEdit, onLayout, onSource, onWidgets, onUserPreview, onFollowNow, bar }: Props) {
  const [tab, setTab] = useState(profileTabs[0]);
  const role = scope ? roleById.get(scope)! : null;
  const own = scope ? !!settings.roles[scope] : true;
  const view = viewOf(settings, scope);
  const name = role ? role.name : 'Organization default';
  const following = roles.filter((r) => !settings.roles[r.id]);
  const changed = scope ? changedIds(settings, scope).length : 0;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [scope]);
  useEffect(() => { if (editing) setTab('Overview'); }, [editing]);

  const status = !role
    ? (following.length ? `Used by ${plural(following.length, 'role')}: ${following.map((r) => r.name).join(', ')}` : 'Every role has its own Overview; none uses the default now')
    : own
      ? ['Own Overview', changed ? `${plural(changed, 'widget')} set differently from the default` : 'the same widgets as the default', layoutDiffers(settings, role.id) && 'own layout'].filter(Boolean).join(' · ')
      : 'Uses the organization default';

  return (
    <div className="ad-rolepage">
      <header className="ad-rolehead ad-card">
        {/* SAM pages go back with a chevron before the title, not a breadcrumb. */}
        <IconButton
          icon="back" label="Back to Equipment Profile" size="sm" variant="outline" className="ad-rolehead__back"
          onClick={() => { window.location.hash = hrefOf(listRoute); }}
        />
        <span className="ad-avatar" aria-hidden><Icon name={role ? 'person-2' : 'admin'} size={20} /></span>
        <div className="ad-rolehead__text">
          <h1 ref={title} tabIndex={-1} className="ad-rolehead__title">{name}</h1>
          <p className="ad-rolehead__meta">{role ? `${role.description} · ${plural(role.users, 'user')}` : 'The Overview of every role without its own'}</p>
          <p className="ad-rolehead__status" role="status">
            <ColorDot color={own ? 'var(--syn-action-brand)' : 'var(--syn-action-disabled)'} variant="plain" size={8} />
            {status}
          </p>
        </div>
        {!editing && (
          <div className="ad-rolehead__actions">
            <RowMenu
              label={`More actions for ${name}`}
              items={[
                { label: 'Preview a user’s Manage Widgets', icon: 'person', onSelect: onUserPreview },
                ...(role && own ? [{ label: 'Use organization default', icon: 'undo' as const, tone: 'danger' as const, onSelect: onFollowNow }] : []),
              ]}
            />
            <Button size="sm" iconStart="edit" onClick={onEdit}>Edit Overview</Button>
          </div>
        )}
      </header>

      <div className={editing ? 'ad-canvas ep-profile is-editing' : 'ad-canvas ep-profile'}>
        <ProfileHeader />
        {editing ? (
          <RoleEditBanner
            name={name}
            source={role ? (own ? 'own' : 'default') : undefined}
            onSource={role ? onSource : undefined}
            widgetCount={view.layout.order.length - view.layout.hidden.length}
            onWidgets={onWidgets}
          />
        ) : (
          <ProfileTabs tabs={profileTabs} value={tab} onChange={setTab} onManage={tab === 'Overview' ? onEdit : undefined} />
        )}
        <div role="tabpanel" aria-label={tab} className="ep-profile__panel">
          {tab === 'Overview' ? (
            <OverviewTab
              key={`${scope ?? 'org'}-${editing}`}
              layout={view.layout}
              editing={editing}
              onChange={onLayout}
              onEdit={() => { onEdit(); onWidgets(); }}
              onAddWidget={onWidgets}
            />
          ) : (
            <p className="ep-profile__placeholder">{tab} is the same for every role. Roles set the Overview only.</p>
          )}
        </div>
        {editing && bar}
      </div>
    </div>
  );
}

export type { Source };
