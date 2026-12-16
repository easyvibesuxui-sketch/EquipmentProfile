import { useEffect, useState } from 'react';
import { Button, Notification } from '@syn/design-system';
import { loadSettings, roleById, saveSettings, viewOf, type OverviewSettings, type Scope, type View } from './data';
import { RolesList } from './RolesList';
import { RoleWidgetsDrawer } from './RoleWidgetsDrawer';
import { hrefOf, isSectionHash, linkedScope, parseRoute, type Route } from './route';
import './Visibility.css';

const scopeName = (s: Scope) => (s ? roleById.get(s)!.name : 'Organization default');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

interface Toast { text: string; undo?: () => void }
type Drawer = { mode: 'manage' | 'user'; scope: Scope; open: boolean };

/**
 * Settings → Equipment Profile: the Overviews by role (and the widgets by role). Editing a role, or the
 * organization default, opens the Manage Widgets drawer over the list; Submit saves it at once, with Undo in the
 * message. There is no equipment profile preview page.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<OverviewSettings>(loadSettings);
  const [route, setRoute] = useState<Route>(parseRoute);
  const [drawer, setDrawer] = useState<Drawer | null>(() => {
    const s = linkedScope();
    return s === undefined ? null : { mode: 'manage', scope: s, open: true };
  });
  const [toast, setToast] = useState<Toast | null>(null);

  // An older link to a role's page opened its drawer above; the address goes back to the list.
  useEffect(() => {
    if (linkedScope() !== undefined) window.history.replaceState(null, '', hrefOf(parseRoute()));
  }, []);

  // Back, Forward and links move between the two views.
  useEffect(() => {
    const onHash = () => {
      if (!isSectionHash()) return;
      const s = linkedScope();
      if (s !== undefined) { setDrawer({ mode: 'manage', scope: s, open: true }); window.history.replaceState(null, '', hrefOf(parseRoute())); }
      setRoute(parseRoute());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [toast]);

  /** Saves a new settings object, with Undo back to the one before. */
  const commit = (next: OverviewSettings, text: string) => {
    const before = saved;
    saveSettings(next);
    setSaved(next);
    setToast({ text, undo: () => { saveSettings(before); setSaved(before); setToast(null); } });
  };

  /** Submit in the drawer: the role's states (a role that followed the default gets its own copy, unless nothing changed). */
  const submit = (scope: Scope, view: View) => {
    const current = viewOf(saved, scope);
    if (same(view, current)) return;
    const next = scope ? { ...saved, roles: { ...saved.roles, [scope]: view } } : { ...saved, org: view };
    commit(next, `${scopeName(scope)} saved. Equipment profiles show it the next time they open.`);
  };

  const followNow = (roleId: string) => commit(
    { ...saved, roles: { ...saved.roles, [roleId]: null } },
    `${scopeName(roleId)} uses the organization default now.`,
  );

  const open = (mode: Drawer['mode'], scope: Scope) => setDrawer({ mode, scope, open: true });
  const drawerScope = drawer?.scope ?? null;

  return (
    <div className="ad-page">
      <RolesList
        settings={saved}
        tab={route.tab}
        onOpen={(s) => open('manage', s)}
        onUserPreview={(s) => open('user', s)}
        onFollow={followNow}
      />

      {drawer && (
        <RoleWidgetsDrawer
          open={drawer.open}
          mode={drawer.mode}
          name={scopeName(drawerScope)}
          view={viewOf(saved, drawerScope)}
          org={drawerScope ? saved.org : null}
          onChange={(view) => submit(drawerScope, view)}
          // Closed, it stays mounted so the drawer can return focus to the button that opened it.
          onClose={() => setDrawer((d) => (d ? { ...d, open: false } : d))}
        />
      )}

      {toast && (
        <div className="ad-toast">
          <Notification variant="toast" tone="success" title="Equipment Overview saved" onClose={() => setToast(null)}>
            {toast.text}
            {toast.undo && <> <Button variant="text" size="sm" onClick={toast.undo}>Undo</Button></>}
          </Notification>
        </div>
      )}
    </div>
  );
}
