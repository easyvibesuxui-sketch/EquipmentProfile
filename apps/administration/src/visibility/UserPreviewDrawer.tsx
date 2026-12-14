import { useEffect, useState } from 'react';
import { Button, Notification, Switch } from '@syn/design-system';
import { PanelDrawer } from '@sam/shared';
import { categories, effective, roleById, widgets, type VisibilitySettings } from './data';

interface Props {
  open: boolean;
  draft: VisibilitySettings;
  /** null = a user whose role follows the organization default. */
  scope: string | null;
  onClose: () => void;
}

/**
 * "Manage Your Widgets" as a user with this role sees it (the drawer of the Equipment Profile's Edit Mode):
 * Visible by default widgets start on, Optional ones off, and Unavailable ones are not listed. The switches only try
 * the boundaries out; nothing here is saved.
 */
export function UserPreviewDrawer({ open, draft, scope, onClose }: Props) {
  const config = effective(draft, scope);
  const startOn = () => new Set(widgets.filter((w) => config[w.id] === 'default').map((w) => w.id));
  const [on, setOn] = useState<Set<string>>(startOn);
  // Each opening starts from the role's own defaults.
  useEffect(() => { if (open) setOn(startOn()); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, scope]);

  const roleName = scope ? roleById.get(scope)!.name : 'Organization default';
  const unavailable = widgets.filter((w) => config[w.id] === 'unavailable');
  const groups = categories
    .map((c) => ({ ...c, items: widgets.filter((w) => w.category === c.id && config[w.id] !== 'unavailable') }))
    .filter((g) => g.items.length > 0);

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      title="Manage Your Widgets"
      className="ad-preview"
      footer={<Button className="ep-panel-drawer__submit" onClick={onClose}>Close preview</Button>}
    >
      <div className="ad-preview__intro">
        <Notification tone="info" title={`Preview: ${scope ? `a ${roleName}` : 'a user who follows the organization default'}`}>
          What this user sees in Manage Widgets on an equipment profile. Try the switches; nothing here is saved.
        </Notification>
        <p className="ad-preview__summary">
          {on.size} of {widgets.length - unavailable.length} widgets on.
          {unavailable.length > 0 && ` ${unavailable.length} unavailable for this role and not listed: ${unavailable.map((w) => w.label).join(', ')}.`}
        </p>
      </div>
      {groups.map((g) => (
        <section key={g.id} className="ep-widgets-group ad-preview__group" aria-labelledby={`ad-p-${g.id}`}>
          <h3 className="ep-widgets-group__title ad-preview__head" id={`ad-p-${g.id}`}><span className="syn-title-text">{g.id === 'overview' ? 'Overview Custom Widgets' : g.label}</span></h3>
          <ul className="ad-preview__list">
            {g.items.map((w) => (
              <li key={w.id} className="ad-preview__row">
                <span className="ad-preview__label" id={`ad-pw-${w.id}`}>
                  {w.label}
                  {config[w.id] === 'optional' && <span className="ad-preview__note">Optional</span>}
                </span>
                <Switch
                  label={w.label} hideLabel aria-labelledby={`ad-pw-${w.id}`} size={24} checked={on.has(w.id)}
                  onChange={(e) => {
                    const checked = e.currentTarget.checked;
                    setOn((s) => { const next = new Set(s); if (checked) next.add(w.id); else next.delete(w.id); return next; });
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PanelDrawer>
  );
}
