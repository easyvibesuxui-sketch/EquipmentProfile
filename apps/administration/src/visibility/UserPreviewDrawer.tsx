import { useEffect, useState } from 'react';
import { Button, DrawerRow, Notification, Section, StatusBadge, Switch } from '@syn/design-system';
import { PanelDrawer } from '@sam/shared';
import { categories, roleById, stateOf, viewOf, widgets, type OverviewSettings } from './data';

interface Props {
  open: boolean;
  draft: OverviewSettings;
  /** null = a user whose role follows the organization default. */
  scope: string | null;
  onClose: () => void;
}

/**
 * "Manage Your Widgets" as a user with this role sees it (the drawer of the Equipment Profile's Edit Mode), on Syn's
 * Drawer, Section and DrawerRow: Visible by default widgets start on, Optional ones off, and Unavailable ones are not
 * listed. The switches only try the boundaries out; nothing here is saved.
 */
export function UserPreviewDrawer({ open, draft, scope, onClose }: Props) {
  const view = viewOf(draft, scope);
  const config = Object.fromEntries(widgets.map((w) => [w.id, stateOf(view, w.id)]));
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
        <Section key={g.id} title={g.id === 'overview' ? 'Overview Custom Widgets' : g.label}>
          {g.items.map((w) => (
            <DrawerRow
              key={w.id}
              label={w.label}
              end={(
                <Switch
                  label={w.label} size={24} checked={on.has(w.id)}
                  onChange={(e) => {
                    const checked = e.currentTarget.checked;
                    setOn((s) => { const next = new Set(s); if (checked) next.add(w.id); else next.delete(w.id); return next; });
                  }}
                />
              )}
            >
              {config[w.id] === 'optional' && <StatusBadge tone="info">Optional</StatusBadge>}
            </DrawerRow>
          ))}
        </Section>
      ))}
    </PanelDrawer>
  );
}
