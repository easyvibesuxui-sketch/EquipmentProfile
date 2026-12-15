import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Notification } from '@syn/design-system';
import { EditBar } from '@ep/widgets/EditMode';
import type { WidgetLayout } from '@ep/widgets/layout';
import {
  defaultView, dirtyScopes, loadSettings, roleById, saveSettings, setState, viewOf, type OverviewSettings, type Scope, type View, type Visibility,
} from './data';
import { RolesOverview } from './RolesOverview';
import { RoleView } from './RoleView';
import { UserPreviewDrawer } from './UserPreviewDrawer';
import { hrefOf, parseRoute, type DetailTab, type Route } from './route';
import './Visibility.css';

const scopeName = (s: Scope) => (s ? roleById.get(s)!.name : 'Organization default');

/**
 * Settings → Equipment Profile. First the roles and their Overviews as a table; a row opens that role's page with
 * its widgets to manage and a preview. Changes on a role's page are a draft that the bar at the bottom (Discard,
 * Reset, Save) settles; leaving the page with a draft asks first.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<OverviewSettings>(loadSettings);
  const [draft, setDraft] = useState<OverviewSettings | null>(null);
  const [route, setRoute] = useState<Route>(parseRoute);
  const [editing, setEditing] = useState(false);
  const [userPreview, setUserPreview] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  /** Where the user wanted to go while the page had unsaved changes. */
  const [pending, setPending] = useState<Route | null>(null);

  const shown = draft ?? saved;
  const dirty = draft ? dirtyScopes(saved, draft) : [];
  const scope = route.scope;

  // The latest route and draft, for the hashchange listener.
  const live = useRef({ route, dirty: dirty.length > 0 });
  live.current = { route, dirty: dirty.length > 0 };

  // Back, Forward and links move through the address; with unsaved changes, leaving the role's page asks first.
  useEffect(() => {
    const onHash = () => {
      if (!window.location.hash.startsWith('#equipment-profile')) return;
      const next = parseRoute();
      const { route: current, dirty: isDirty } = live.current;
      if (isDirty && next.scope !== current.scope) {
        window.history.pushState(null, '', hrefOf(current));
        setPending(next);
        return;
      }
      if (next.scope !== current.scope) setEditing(false);
      setRoute(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (next: Route) => {
    if (hrefOf(next) !== window.location.hash) window.location.hash = hrefOf(next);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Closing the window with unsaved changes asks first.
  useEffect(() => {
    if (!dirty.length) return undefined;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  /** Changes the open Overview; the first change to a role that follows the organization gives it its own copy. */
  const changeView = (next: (current: View) => View) => {
    if (scope === undefined) return;
    const base = draft ?? saved;
    const view = next(viewOf(base, scope));
    setDraft(scope ? { ...base, roles: { ...base.roles, [scope]: view } } : { ...base, org: view });
  };
  const changeState = (id: string, v: Visibility) => changeView((current) => setState(current, id, v));
  const changeLayout = (layout: WidgetLayout) => changeView((current) => ({ ...current, layout }));
  const own = () => changeView((current) => ({ layout: { ...current.layout }, unavailable: [...current.unavailable] }));
  const follow = () => {
    if (!scope) return;
    const base = draft ?? saved;
    setDraft({ ...base, roles: { ...base.roles, [scope]: null } });
  };

  const save = () => {
    if (draft) { saveSettings(draft); setSaved(draft); }
    setDraft(null);
    setEditing(false);
    setToast(dirty.length
      ? `${dirty.map(scopeName).join(', ')} saved. Equipment profiles use it the next time they open.`
      : 'Nothing had changed.');
  };
  const discard = () => { setDraft(null); setEditing(false); setConfirmDiscard(false); };
  const askDiscard = () => (dirty.length ? setConfirmDiscard(true) : discard());
  const leave = () => {
    if (!pending) return;
    const next = pending;
    discard();
    setPending(null);
    live.current = { route: next, dirty: false };
    setRoute(next);
    window.location.hash = hrefOf(next);
  };

  // Reset: a role goes back to the organization default; the organization default to the shipped one.
  const canReset = scope === undefined ? false : scope ? !!shown.roles[scope] : JSON.stringify(shown.org) !== JSON.stringify(defaultView());
  const reset = () => (scope ? follow() : setDraft({ ...shown, org: defaultView() }));

  return (
    <div className="ad-page">
      <div className="ad-page__body">
        {scope === undefined ? (
          <RolesOverview settings={shown} onOpen={(s) => go({ scope: s, tab: 'widgets' })} />
        ) : (
          <RoleView
            settings={shown}
            scope={scope}
            tab={route.tab}
            onTab={(tab: DetailTab) => go({ scope, tab })}
            editing={editing}
            onEditing={(on) => { setEditing(on); if (on && route.tab !== 'preview') go({ scope, tab: 'preview' }); }}
            onState={changeState}
            onLayout={changeLayout}
            onOwn={own}
            onFollow={follow}
            onUserPreview={() => setUserPreview(true)}
          />
        )}
      </div>

      {scope !== undefined && (dirty.length > 0 || editing) && (
        <div className="ad-page__bar">
          {dirty.length > 0 && <p className="ad-page__unsaved" role="status">Unsaved changes to {dirty.map(scopeName).join(', ')}</p>}
          <EditBar
            onDiscard={askDiscard} onSave={save} onReset={reset} canReset={canReset}
            resetLabel={scope ? `${scopeName(scope)}: use the organization default` : 'Reset the organization default to the shipped one'}
          />
        </div>
      )}

      {toast && (
        <div className="ad-toast">
          <Notification variant="toast" tone="success" title="Equipment Overview saved" onClose={() => setToast(null)}>{toast}</Notification>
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

      {scope !== undefined && <UserPreviewDrawer open={userPreview} draft={shown} scope={scope} onClose={() => setUserPreview(false)} />}
    </div>
  );
}
