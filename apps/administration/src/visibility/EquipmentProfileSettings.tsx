import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Dialog, Notification } from '@syn/design-system';
import { EditBar } from '@ep/widgets/EditMode';
import type { WidgetLayout } from '@ep/widgets/layout';
import { defaultView, dirtyScopes, loadSettings, roleById, saveSettings, viewOf, type OverviewSettings, type Scope, type View } from './data';
import { RolesList } from './RolesList';
import { RolePage, type Source } from './RolePage';
import { RoleWidgetsDrawer } from './RoleWidgetsDrawer';
import { hrefOf, parseRoute, type Route } from './route';
import './Visibility.css';

const scopeName = (s: Scope) => (s ? roleById.get(s)!.name : 'Organization default');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isEdit = (r: Route) => r.page === 'role' && r.edit;
const scopeOf = (r: Route): Scope | undefined => (r.page === 'role' ? r.scope : undefined);

interface Toast { text: string; undo?: () => void }

/**
 * Settings → Equipment Profile. The Overviews by role (and the widgets by role); a row opens the role's equipment
 * profile, where Edit Mode works as in the profile: the banner, the grid, the Widgets drawer (with the three states)
 * and Discard / Reset / Save at the bottom, with Ctrl/Cmd+Z to undo. Leaving Edit Mode with unsaved changes asks first.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<OverviewSettings>(loadSettings);
  const [draft, setDraft] = useState<OverviewSettings | null>(null);
  const [route, setRoute] = useState<Route>(parseRoute);
  const [drawer, setDrawer] = useState<{ mode: 'manage' | 'user'; scope: Scope; open: boolean } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [pending, setPending] = useState<Route | null>(null);
  const [history, setHistory] = useState<OverviewSettings[]>([]);
  const [future, setFuture] = useState<OverviewSettings[]>([]);
  const lastChange = useRef(0);
  const refs = useRef({ draft, history, future });
  refs.current = { draft, history, future };

  const editing = isEdit(route);
  const scope = scopeOf(route);
  const shown = (editing && draft) || saved;
  const dirty = draft ? dirtyScopes(saved, draft) : [];

  const live = useRef({ route, dirty: false });
  live.current = { route, dirty: dirty.length > 0 };

  // Edit Mode starts from what is saved, also when opened from the address; leaving it drops the draft.
  useEffect(() => {
    if (editing && !draft) { setDraft(saved); setHistory([]); setFuture([]); lastChange.current = 0; }
    if (!editing && draft) setDraft(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, scope]);

  // Back, Forward and links move through the address; leaving Edit Mode with unsaved changes asks first.
  useEffect(() => {
    const onHash = () => {
      if (!window.location.hash.startsWith('#equipment-profile')) return;
      const next = parseRoute();
      const { route: current, dirty: isDirty } = live.current;
      const stays = isEdit(next) && scopeOf(next) === scopeOf(current);
      if (isEdit(current) && isDirty && !stays) {
        window.history.pushState(null, '', hrefOf(current));
        setPending(next);
        return;
      }
      setDrawer(null);
      setRoute(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (next: Route) => { if (hrefOf(next) !== window.location.hash) window.location.hash = hrefOf(next); };

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!dirty.length) return undefined;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  /** One edit of the draft. Changes less than 400ms apart (a drag, a resize) are one step for Undo. */
  const change = useCallback((next: OverviewSettings) => {
    const current = refs.current.draft;
    if (!current) return;
    const now = Date.now();
    if (now - lastChange.current > 400) setHistory((h) => [...h, current]);
    lastChange.current = now;
    setFuture([]);
    refs.current.draft = next;
    setDraft(next);
  }, []);
  const base = draft ?? saved;
  /** Changes the open Overview; the first change to a role that follows the default gives it its own copy. */
  const changeView = (fn: (v: View) => View) => {
    const current = refs.current.draft;
    if (scope === undefined || !current) return;
    const view = fn(viewOf(current, scope));
    change(scope ? { ...current, roles: { ...current.roles, [scope]: view } } : { ...current, org: view });
  };
  const changeLayout = (layout: WidgetLayout) => changeView((v) => ({ ...v, layout }));
  const changeSource = (s: Source) => {
    const current = refs.current.draft;
    if (!scope || !current) return;
    lastChange.current = 0;
    const view = viewOf(current, scope);
    change({ ...current, roles: { ...current.roles, [scope]: s === 'own' ? { layout: { ...view.layout }, unavailable: [...view.unavailable] } : null } });
  };

  /** Undo / Redo: back to the draft before the last edit, or forward again. */
  const step = useCallback((dir: 'undo' | 'redo') => {
    const { draft: current, history: h, future: f } = refs.current;
    const from = dir === 'undo' ? h : f;
    if (!current || !from.length) return;
    lastChange.current = 0;
    const target = from[from.length - 1];
    if (dir === 'undo') { setHistory(h.slice(0, -1)); setFuture([...f, current]); } else { setFuture(f.slice(0, -1)); setHistory([...h, current]); }
    refs.current.draft = target;
    setDraft(target);
  }, []);
  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest('input, textarea, dialog')) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) { e.preventDefault(); step('undo'); } else if ((key === 'z' && e.shiftKey) || key === 'y') { e.preventDefault(); step('redo'); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [editing, step]);

  const exitEdit = () => { if (scope !== undefined) go({ page: 'role', scope, edit: false }); };
  const save = () => {
    const changed = dirty;
    if (draft) { saveSettings(draft); setSaved(draft); }
    live.current = { route, dirty: false };
    setDraft(null);
    exitEdit();
    setToast({ text: changed.length ? `${changed.map(scopeName).join(', ')} saved. Equipment profiles show it the next time they open.` : 'Nothing had changed.' });
  };
  const discard = () => { setConfirmDiscard(false); live.current = { route, dirty: false }; setDraft(null); exitEdit(); };
  const askDiscard = () => (dirty.length ? setConfirmDiscard(true) : discard());
  const leave = () => {
    if (!pending) return;
    const next = pending;
    setPending(null);
    setDraft(null);
    live.current = { route: next, dirty: false };
    setRoute(next);
    window.location.hash = hrefOf(next);
  };

  const canReset = scope === undefined ? false : scope ? !!shown.roles[scope] : !same(shown.org, defaultView());
  const reset = () => {
    lastChange.current = 0;
    if (scope) changeSource('default'); else if (refs.current.draft) change({ ...refs.current.draft, org: defaultView() });
  };

  /** From a "…" menu, outside Edit Mode: saved at once, with Undo in the message. */
  const followNow = (roleId: string) => {
    const before = saved;
    const next = { ...saved, roles: { ...saved.roles, [roleId]: null } };
    saveSettings(next);
    setSaved(next);
    setToast({ text: `${scopeName(roleId)} uses the organization default now.`, undo: () => { saveSettings(before); setSaved(before); setToast(null); } });
  };

  const drawerScope = drawer?.scope ?? null;
  const drawerSettings = drawer?.mode === 'manage' ? base : shown;

  return (
    <div className="ad-page">
      {route.page === 'list' ? (
        <RolesList
          settings={saved}
          tab={route.tab}
          onOpen={(s, edit) => go({ page: 'role', scope: s, edit })}
          onUserPreview={(s) => setDrawer({ mode: 'user', scope: s, open: true })}
          onFollow={followNow}
        />
      ) : (
        <div className="ad-page__body">
          <RolePage
            settings={shown}
            scope={route.scope}
            editing={editing}
            onEdit={() => go({ page: 'role', scope: route.scope, edit: true })}
            onLayout={changeLayout}
            onSource={changeSource}
            onWidgets={() => setDrawer({ mode: 'manage', scope: route.scope, open: true })}
            onUserPreview={() => setDrawer({ mode: 'user', scope: route.scope, open: true })}
            onFollowNow={() => { if (route.scope) followNow(route.scope); }}
            bar={(
              <div className="ad-bar">
                {dirty.length > 0 && <p className="ad-bar__unsaved" role="status">Unsaved changes to {dirty.map(scopeName).join(', ')}</p>}
                <EditBar
                  onDiscard={askDiscard} onSave={save} onReset={reset} canReset={canReset}
                  resetLabel={scope ? `${scopeName(scope)}: use the organization default` : 'Reset the organization default to the shipped one'}
                />
              </div>
            )}
          />
        </div>
      )}

      {drawer && (
        <RoleWidgetsDrawer
          open={drawer.open}
          mode={drawer.mode}
          name={scopeName(drawerScope)}
          view={viewOf(drawerSettings, drawerScope)}
          org={drawerScope ? drawerSettings.org : null}
          onChange={(view) => { lastChange.current = 0; changeView(() => view); }}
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

      <Dialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Discard unsaved changes?"
        icon={null}
        description={`Changes to ${dirty.map(scopeName).join(', ')} will be lost. The saved Overview stays as it is.`}
        actions={(
          <div className="ad-confirm__actions">
            <Button size="lg" variant="secondary" onClick={() => setConfirmDiscard(false)}>Keep editing</Button>
            <Button size="lg" variant="primary" onClick={discard}>Discard changes</Button>
          </div>
        )}
      />
      <Dialog
        open={!!pending}
        onClose={() => setPending(null)}
        title="Leave without saving?"
        icon={null}
        description={`Changes to ${dirty.map(scopeName).join(', ')} are not saved and will be lost.`}
        actions={(
          <div className="ad-confirm__actions">
            <Button size="lg" variant="secondary" onClick={() => setPending(null)}>Keep editing</Button>
            <Button size="lg" variant="primary" onClick={leave}>Discard and leave</Button>
          </div>
        )}
      />
    </div>
  );
}
