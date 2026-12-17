import { useEffect, useState } from 'react';
import { Button, Notification } from '@syn/design-system';
import { loadSettings, roleById, saveSettings, viewOf, type OverviewSettings, type Scope, type View } from './data';
import { RolesList } from './RolesList';
import { RoleWidgetsDrawer } from './RoleWidgetsDrawer';
import { isOlderLink, isSectionHash, LIST_HREF, linkedScope } from './route';
import './Visibility.css';

const scopeName = (s: Scope) => (s ? roleById.get(s)!.name : 'Organization default');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

interface Toast { text: string; undo?: () => void; tone?: 'success' | 'error'; title?: string }

/**
 * Prototype only: `?state=loading | error | empty | save-error` in the page address shows a state that the sample data
 * never reaches (the list loading, the list failing to load, an organization without roles, every save failing).
 */
const demo = new URLSearchParams(window.location.search).get('state');
type Drawer = { scope: Scope; open: boolean };

/**
 * Settings → Equipment Profile: the Overviews by role. Editing a role, or the
 * organization default, opens the Manage Widgets drawer over the list; Submit saves it at once, with Undo in the
 * message. There is no equipment profile preview page.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<OverviewSettings>(loadSettings);
  const [drawer, setDrawer] = useState<Drawer | null>(() => {
    const s = linkedScope();
    return s === undefined ? null : { scope: s, open: true };
  });
  const [toast, setToast] = useState<Toast | null>(null);
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>(demo === 'loading' ? 'loading' : demo === 'error' ? 'error' : 'ready');
  const failSaves = demo === 'save-error';
  const retry = () => { setStatus('loading'); window.setTimeout(() => setStatus('ready'), 900); };

  // An older link (a role's page, or the removed Widgets by role view) opens the list; a role's link opened its drawer above.
  useEffect(() => {
    if (isOlderLink()) window.history.replaceState(null, '', LIST_HREF);
  }, []);

  // The same for an older link followed while the page is open.
  useEffect(() => {
    const onHash = () => {
      if (!isSectionHash() || !isOlderLink()) return;
      const s = linkedScope();
      if (s !== undefined) setDrawer({ scope: s, open: true });
      window.history.replaceState(null, '', LIST_HREF);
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
    if (same(view, current)) return true;
    if (failSaves) return false;
    const next = scope ? { ...saved, roles: { ...saved.roles, [scope]: view } } : { ...saved, org: view };
    commit(next, `${scopeName(scope)} saved. Equipment profiles show it the next time they open.`);
    return true;
  };

  const followNow = (roleId: string) => {
    if (failSaves) {
      setToast({ tone: 'error', title: 'Couldn’t change the Overview', text: `${scopeName(roleId)} still has its own Overview. Check your connection and try again.` });
      return;
    }
    commit({ ...saved, roles: { ...saved.roles, [roleId]: null } }, `${scopeName(roleId)} uses the organization default now.`);
  };

  const open = (scope: Scope) => setDrawer({ scope, open: true });
  const drawerScope = drawer?.scope ?? null;

  return (
    <div className="ad-page">
      <RolesList
        settings={saved}
        onOpen={open}
        onFollow={followNow}
        status={status}
        onRetry={retry}
        roleList={demo === 'empty' ? [] : undefined}
      />

      {drawer && (
        <RoleWidgetsDrawer
          open={drawer.open}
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
          <Notification variant="toast" tone={toast.tone ?? 'success'} title={toast.title ?? 'Equipment Overview saved'} onClose={() => setToast(null)}>
            {toast.text}
            {toast.undo && <> <Button variant="text" size="sm" onClick={toast.undo}>Undo</Button></>}
          </Notification>
        </div>
      )}
    </div>
  );
}
