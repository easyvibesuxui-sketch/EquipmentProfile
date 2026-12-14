import { useEffect, useState } from 'react';
import { Button, Dialog, Notification, Tabs } from '@syn/design-system';
import { EditBar } from '@ep/widgets/EditMode';
import type { WidgetLayout } from '@ep/widgets/layout';
import {
  defaultView, dirtyScopes, loadSettings, roleById, saveSettings, viewOf, type OverviewSettings, type Scope, type View,
} from './data';
import { OverviewByRole, type Mode } from './OverviewByRole';
import { CompareView } from './CompareView';
import { RoleWidgetsDrawer } from './RoleWidgetsDrawer';
import { UserPreviewDrawer } from './UserPreviewDrawer';
import './Visibility.css';

type Tab = 'overview' | 'compare';
const scopeName = (s: Scope) => (s ? roleById.get(s)!.name : 'Organization');

/**
 * Settings → Equipment Profile. Like the profile's Edit Mode, every change goes into one draft across the
 * organization's Overview and the roles'; the bar at the bottom (Discard, Reset, Save) settles it.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<OverviewSettings>(loadSettings);
  const [draft, setDraft] = useState<OverviewSettings | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [scope, setScope] = useState<Scope>(null);
  const [mode, setMode] = useState<Mode>('preview');
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [userPreview, setUserPreview] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const shown = draft ?? saved;
  const dirty = draft ? dirtyScopes(saved, draft) : [];

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Leaving the page with unsaved changes asks first.
  useEffect(() => {
    if (!dirty.length) return undefined;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  /** Changes the view in scope; the first change to a role that follows the organization gives it its own copy. */
  const changeView = (next: (current: View) => View) => {
    const base = draft ?? saved;
    const current = viewOf(base, scope);
    const view = next(current);
    setDraft(scope ? { ...base, roles: { ...base.roles, [scope]: view } } : { ...base, org: view });
  };
  const changeLayout = (layout: WidgetLayout) => changeView((v) => ({ ...v, layout }));
  const followOrg = (roleId: string) => { const base = draft ?? saved; setDraft({ ...base, roles: { ...base.roles, [roleId]: null } }); };

  const changeMode = (m: Mode) => { setMode(m); setTab('overview'); };
  const save = () => {
    if (!draft) return;
    saveSettings(draft);
    setSaved(draft);
    setDraft(null);
    setMode('preview');
    setToast(dirty.length
      ? `Saved: ${dirty.map(scopeName).join(', ')}. Equipment profiles use it from the next time they open.`
      : 'Nothing had changed.');
  };
  const discard = () => { setDraft(null); setMode('preview'); setWidgetsOpen(false); setConfirmDiscard(false); };
  // One draft can hold several roles' changes, so Discard names them and asks first; with nothing changed it just leaves.
  const askDiscard = () => (dirty.length ? setConfirmDiscard(true) : discard());

  // Reset in the bar: a role goes back to the organization Overview; the organization's goes back to the shipped one.
  const canReset = scope ? !!shown.roles[scope] : JSON.stringify(shown.org) !== JSON.stringify(defaultView());
  const reset = () => (scope ? followOrg(scope) : setDraft({ ...shown, org: defaultView() }));

  const openScope = (s: Scope) => { setScope(s); setTab('overview'); };

  return (
    <div className="ad-page">
      <Tabs
        label="Equipment Profile settings"
        size="md"
        value={tab}
        onChange={(id) => setTab(id as Tab)}
        className="ad-page__tabs"
        items={[
          {
            id: 'overview',
            label: 'Overview by role',
            content: (
              <OverviewByRole
                settings={shown}
                dirty={dirty}
                scope={scope}
                onScope={setScope}
                mode={mode}
                onMode={changeMode}
                onLayout={changeLayout}
                onWidgets={() => setWidgetsOpen(true)}
                onUserPreview={() => setUserPreview(true)}
                onFollowOrg={followOrg}
              />
            ),
          },
          { id: 'compare', label: 'Compare roles', content: <CompareView draft={shown} onEdit={openScope} /> },
        ]}
      />

      {(draft || mode === 'edit') && (
        <div className="ad-page__bar">
          {dirty.length > 0 && <p className="ad-page__unsaved" role="status">Unsaved: {dirty.map(scopeName).join(', ')}</p>}
          <EditBar
            onDiscard={askDiscard} onSave={save} onReset={reset} canReset={canReset}
            resetLabel={scope ? `${scopeName(scope)}: use the organization Overview` : 'Reset the organization Overview to the shipped one'}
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
        description={`Changes to ${dirty.map(scopeName).join(', ')} will be lost. Saved Overviews stay as they are.`}
        actions={(
          <div className="ad-confirm__actions">
            <Button size="lg" variant="secondary" onClick={() => setConfirmDiscard(false)}>Keep editing</Button>
            <Button size="lg" variant="primary" onClick={discard}>Discard changes</Button>
          </div>
        )}
      />

      <RoleWidgetsDrawer
        open={widgetsOpen}
        viewName={scopeName(scope)}
        view={viewOf(shown, scope)}
        onChange={(v) => changeView(() => v)}
        onClose={() => setWidgetsOpen(false)}
      />
      <UserPreviewDrawer open={userPreview} draft={shown} scope={scope} onClose={() => setUserPreview(false)} />
    </div>
  );
}
