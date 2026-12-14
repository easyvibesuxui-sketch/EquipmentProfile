import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Notification } from '@syn/design-system';
import { FlowTextAction } from '@sam/shared';
import { changedIds, dirtyScopes, loadSettings, resetRole, roleById, saveSettings, type VisibilitySettings } from './data';
import { ConfigureView } from './ConfigureView';
import { CompareView } from './CompareView';
import { UserPreviewDrawer } from './UserPreviewDrawer';
import './Visibility.css';

type Tab = 'visibility' | 'compare';
const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'visibility', label: 'Widget visibility' },
  { id: 'compare', label: 'Compare roles' },
];

const scopeName = (s: string | null) => (s ? roleById.get(s)!.name : 'Organization default');

/**
 * Settings → Equipment Profile. Every change goes into one draft across the organization default and all roles; the
 * bar at the bottom saves or discards it.
 */
export function EquipmentProfileSettings() {
  const [saved, setSaved] = useState<VisibilitySettings>(loadSettings);
  const [draft, setDraft] = useState<VisibilitySettings>(saved);
  const [tab, setTab] = useState<Tab>('visibility');
  const [scope, setScope] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ scope: string | null } | null>(null);
  const [resetting, setResetting] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const dirty = dirtyScopes(saved, draft);

  // The toast closes on its own after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Leaving the page with unsaved changes asks first.
  useEffect(() => {
    if (!dirty.length) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  const save = () => {
    saveSettings(draft);
    setSaved(draft);
    setToast(`Saved for ${dirty.map(scopeName).join(', ')}. Equipment profiles use the new settings from the next time they open.`);
  };
  const discard = () => setDraft(saved);

  const openScope = (s: string | null) => { setScope(s); setTab('visibility'); };

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    setTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  const resetRoleObj = resetting ? roleById.get(resetting)! : null;
  const resetCount = resetting ? changedIds(draft, resetting).length : 0;

  return (
    <div className="ad-page">
      <div className="ad-tabs" role="tablist" aria-label="Equipment Profile settings">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`ad-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="ad-tabpanel"
            tabIndex={tab === t.id ? 0 : -1}
            className="ad-tabs__tab syn-title-text"
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ad-page__body" role="tabpanel" id="ad-tabpanel" aria-labelledby={`ad-tab-${tab}`}>
        {tab === 'visibility' ? (
          <ConfigureView
            draft={draft}
            dirty={dirty}
            scope={scope}
            onScope={setScope}
            onChange={setDraft}
            onPreview={(s) => setPreview({ scope: s })}
            onReset={setResetting}
          />
        ) : (
          <CompareView draft={draft} onEdit={openScope} />
        )}
      </div>

      {dirty.length > 0 && (
        <div className="ad-savebar" role="region" aria-label="Unsaved changes">
          <p className="ad-savebar__text">
            <strong>Unsaved changes</strong>
            <span>{dirty.map(scopeName).join(', ')}</span>
          </p>
          <div className="ad-savebar__actions">
            <FlowTextAction kind="discard" onClick={discard}>Discard</FlowTextAction>
            <Button onClick={save}>Save</Button>
          </div>
        </div>
      )}

      {toast && (
        <div className="ad-toast" role="status">
          <Notification tone="success" title="Widget visibility saved" onClose={() => setToast(null)}>{toast}</Notification>
        </div>
      )}

      <UserPreviewDrawer open={!!preview} draft={draft} scope={preview?.scope ?? null} onClose={() => setPreview(null)} />

      <Dialog
        open={!!resetting}
        onClose={() => setResetting(null)}
        icon="undo"
        title={resetRoleObj ? `Reset ${resetRoleObj.name}?` : 'Reset role'}
        description={resetRoleObj
          ? `Its ${resetCount === 1 ? 'change is' : `${resetCount} changes are`} removed, and ${resetRoleObj.name} follows the organization default for every widget, including later changes to the default. Users keep their own layouts within the new limits.`
          : undefined}
        actions={(
          <>
            <Button variant="secondary" onClick={() => setResetting(null)}>Cancel</Button>
            <Button onClick={() => { if (resetting) setDraft(resetRole(draft, resetting)); setResetting(null); }}>Reset</Button>
          </>
        )}
      />
    </div>
  );
}
