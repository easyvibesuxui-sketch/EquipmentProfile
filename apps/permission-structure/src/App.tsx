import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { Button, Dialog, Icon, IconButton, Notification, Tabs, TextField } from '@syn/design-system';
import { AppShell } from '@sam/shared';
import {
  ORGS, countIn, deleteGroup, findKey, groupById, load, moveGroup, pathOf, persist, place, subGroups, topGroups, unplace,
  type Group, type Permission, type Structure,
} from './model';
import { KeyLabel } from './KeyLabel';
import { GroupDrawer, PermissionDrawer, type DrawerState } from './Drawers';
import { AccessPage } from './AccessPage';
import './PermissionStructure.css';

type Drag = { type: 'perm'; key: string } | { type: 'group'; id: string } | null;
interface Toast { text: string; undo: Structure | null }

/** Rows are matched by name and key; a group matches by its names and own key. */
const hit = (q: string, ...texts: string[]) => texts.some((t) => t.toLowerCase().includes(q));

type Page = 'structure' | 'organizations' | 'plans';
const PAGES: Array<{ id: Page; label: string }> = [
  { id: 'structure', label: 'Permission Structure' },
  { id: 'organizations', label: 'Organizations' },
  { id: 'plans', label: 'Plans' },
];
const pageOf = (hash: string): Page => PAGES.find((p) => `#${p.id}` === hash)?.id ?? 'structure';

/**
 * Three super admin pages on one route each: the structure every organization shares, an organization's roles
 * and permissions, and the plans that seed them. The hash keeps the page on reload and Back.
 */
export function App() {
  const [page, setPage] = useState<Page>(() => pageOf(window.location.hash));
  useEffect(() => {
    const onHash = () => setPage(pageOf(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (id: string) => { window.location.hash = id; };

  return (
    <div className="ps-app">
      <AppShell module="Super Admin" current="settings">
        <div className="ps-pages">
          <Tabs items={PAGES} value={page} onChange={go} size="md" label="Super admin pages" className="ps-nav" />
          {page === 'structure' && <PermissionStructure />}
          {page === 'organizations' && <AccessPage key="org" mode="org" />}
          {page === 'plans' && <AccessPage key="plans" mode="plans" />}
        </div>
      </AppShell>
    </div>
  );
}

function PermissionStructure() {
  const [s, setS] = useState<Structure>(load);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [confirm, setConfirm] = useState<Group | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [drag, setDrag] = useState<Drag>(null);
  const [over, setOver] = useState<string | null>(null);
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 8000);
    return () => window.clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  });

  /** Every action saves at once; the message says what changed and offers Undo. */
  const commit = (next: Structure, text: string) => {
    if (next === s) return;
    persist(next);
    setToast({ text, undo: s });
    setS(next);
  };
  const undo = () => {
    if (!toast?.undo) return;
    persist(toast.undo);
    setS(toast.undo);
    setToast({ text: 'Undone.', undo: null });
  };

  const q = query.trim().toLowerCase();
  const tops = topGroups(s);
  const permCount = s.groups.reduce((n, g) => n + g.items.length, 0);
  const isOpen = (id: string) => !!q || open.has(id);
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const view = useMemo(() => {
    const items = (g: Group) => (q ? g.items.filter((p) => hit(q, p.en, p.de, p.key)) : g.items);
    return tops.map((g) => {
      const subs = subGroups(s, g.id).map((sg) => ({ g: sg, items: items(sg), match: !!q && hit(q, sg.en, sg.de, sg.key) }));
      const match = !q || hit(q, g.en, g.de, g.key) || items(g).length > 0 || subs.some((x) => x.match || x.items.length > 0);
      return { g, items: items(g), subs: q ? subs.filter((x) => x.match || x.items.length > 0) : subs, match };
    }).filter((x) => x.match);
  }, [s, q, tops]);

  // ---- Drag and drop -------------------------------------------------------------------------------------------
  const startDrag = (e: DragEvent, d: NonNullable<Drag>) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', d.type === 'perm' ? d.key : d.id);
    setDrag(d);
  };
  const endDrag = () => { setDrag(null); setOver(null); };
  const target = (id: string, accepts: boolean) => ({
    onDragOver: (e: DragEvent) => { if (!accepts) return; e.preventDefault(); e.stopPropagation(); if (over !== id) setOver(id); },
    onDragLeave: (e: DragEvent) => { if (!(e.currentTarget as Node).contains(e.relatedTarget as Node) && over === id) setOver(null); },
  });
  const nameOf = (key: string) => { const f = findKey(s, key); return f ? f.group.items[f.index].en : key; };

  /** A permission or Unsorted key dropped on a group, a sub-group or before a row. */
  const dropPerm = (e: DragEvent, groupId: string, at?: number) => {
    e.preventDefault(); e.stopPropagation();
    if (drag?.type === 'perm') {
      const from = findKey(s, drag.key)?.group.id;
      commit(place(s, [drag.key], groupId, at), `${from ? 'Moved' : 'Added'} ${from ? nameOf(drag.key) : drag.key} to ${pathOf(s, groupId)}.`);
    }
    endDrag();
  };
  /** A group dropped on another group (or a sub-group on a sibling) takes its place. */
  const dropGroup = (e: DragEvent, onto: Group) => {
    e.preventDefault(); e.stopPropagation();
    if (drag?.type === 'group' && drag.id !== onto.id) {
      const g = groupById(s, drag.id)!;
      if (g.parent === onto.parent) {
        const siblings = s.groups.filter((x) => x.parent === g.parent);
        const to = siblings.findIndex((x) => x.id === onto.id);
        commit(moveGroup(s, g.id, to), `Moved ${g.en} to position ${to + 1} of ${siblings.length}.`);
      }
    }
    endDrag();
  };
  const groupAccepts = (g: Group) => drag?.type === 'perm' || (drag?.type === 'group' && drag.id !== g.id && groupById(s, drag.id)?.parent === g.parent);
  const onGroupDrop = (e: DragEvent, g: Group) => (drag?.type === 'group' ? dropGroup(e, g) : dropPerm(e, g.id));

  // ---- Keyboard moves on the handles ---------------------------------------------------------------------------
  const keyStep = (e: KeyboardEvent, i: number, n: number): number | null => {
    const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
    if (to === null) return null;
    e.preventDefault();
    return to < 0 || to >= n || to === i ? null : to;
  };
  const groupKey = (e: KeyboardEvent, g: Group) => {
    const siblings = s.groups.filter((x) => x.parent === g.parent);
    const to = keyStep(e, siblings.indexOf(g), siblings.length);
    if (to === null) return;
    focusNext.current = `ps-hdl-${g.id}`;
    commit(moveGroup(s, g.id, to), `Moved ${g.en} to position ${to + 1} of ${siblings.length}.`);
  };
  const permKey = (e: KeyboardEvent, g: Group, p: Permission) => {
    const i = g.items.indexOf(p);
    const to = keyStep(e, i, g.items.length);
    if (to === null) return;
    focusNext.current = `ps-hdl-${p.key}`;
    commit(place(s, [p.key], g.id, to > i ? to + 1 : to), `Moved ${p.en} to position ${to + 1} of ${g.items.length} in ${pathOf(s, g.id)}.`);
  };

  // ---- Pieces --------------------------------------------------------------------------------------------------
  const handle = (id: string, label: string, onStart: (e: DragEvent) => void, onKey: (e: KeyboardEvent) => void) => (
    <button type="button" id={`ps-hdl-${id}`} className="ps-handle" draggable aria-label={label} title="Drag to move, or use the arrow keys" onDragStart={onStart} onDragEnd={endDrag} onKeyDown={onKey}>
      <Icon name="dragable" size={20} />
    </button>
  );

  const row = (g: Group, p: Permission) => {
    const i = g.items.indexOf(p);
    const id = `row-${p.key}`;
    return (
      <li
        key={p.key}
        className={['ps-row', over === id && 'is-over', drag?.type === 'perm' && drag.key === p.key && 'is-dragging'].filter(Boolean).join(' ')}
        {...target(id, drag?.type === 'perm' && drag.key !== p.key)}
        onDrop={(e) => dropPerm(e, g.id, i)}
      >
        {handle(p.key, `Move ${p.en}, position ${i + 1} of ${g.items.length} in ${pathOf(s, g.id)}`, (e) => startDrag(e, { type: 'perm', key: p.key }), (e) => permKey(e, g, p))}
        <button type="button" className="ps-row__open" onClick={() => setDrawer({ kind: 'perm', key: p.key })}>
          <span className="ps-row__name">{p.en}</span>
          <KeyLabel k={p.key} />
        </button>
      </li>
    );
  };

  const head = (g: Group, sub?: boolean) => {
    const siblings = s.groups.filter((x) => x.parent === g.parent);
    const n = countIn(s, g.id);
    const subs = subGroups(s, g.id).length;
    return (
      <div className={['ps-head', sub && 'ps-head--sub', over === g.id && 'is-over'].filter(Boolean).join(' ')} {...target(g.id, groupAccepts(g))} onDrop={(e) => onGroupDrop(e, g)}>
        {handle(g.id, `Move ${sub ? 'sub-group' : 'group'} ${g.en}, position ${siblings.indexOf(g) + 1} of ${siblings.length}`, (e) => startDrag(e, { type: 'group', id: g.id }), (e) => groupKey(e, g))}
        <IconButton icon={isOpen(g.id) ? 'up' : 'down'} label={`${isOpen(g.id) ? 'Collapse' : 'Expand'} ${g.en}`} size="sm" aria-expanded={isOpen(g.id)} aria-controls={`ps-panel-${g.id}`} onClick={() => toggle(g.id)} />
        <button type="button" className="ps-head__open" id={`ps-open-${g.id}`} onClick={() => setDrawer({ kind: 'group', id: g.id, parent: g.parent })}>
          <span className={sub ? 'ps-head__name ps-head__name--sub' : 'ps-head__name'}>{g.en}</span>
          <span className="ps-head__meta">
            {n} {n === 1 ? 'permission' : 'permissions'}{!sub && subs > 0 && ` · ${subs} ${subs === 1 ? 'sub-group' : 'sub-groups'}`}
            {g.key && <KeyLabel k={g.key} />}
          </span>
        </button>
        {!sub && (
          <Button variant="text" size="sm" iconStart="plus" onClick={() => setDrawer({ kind: 'group', id: null, parent: g.id })}>New permission Sub-Group</Button>
        )}
      </div>
    );
  };

  const placed = (key: string) => !!findKey(s, key);
  const unsortedAccepts = drag?.type === 'perm' && placed(drag.key);
  const unsorted = q ? s.unsorted.filter((k) => k.includes(q)) : s.unsorted;

  return (
    <div className="ps-page">
      <header className="ps-page__head">
        <h1 className="ps-page__title syn-title-text">Permission Structure</h1>
        <p className="ps-page__lead">One structure for all {ORGS} organizations. Every change is saved at once.</p>
      </header>

      <div className="ps-tools">
        <TextField label="Search permissions" hideLabel placeholder="Search by name or key" size="sm" iconStart="search" value={query} onChange={(e) => setQuery(e.currentTarget.value)} onClear={() => setQuery('')} className="ps-tools__search" />
        <Button variant="text" size="sm" onClick={() => setOpen(new Set(s.groups.map((g) => g.id)))}>Expand all</Button>
        <Button variant="text" size="sm" onClick={() => setOpen(new Set())}>Collapse all</Button>
        <span className="ps-tools__count">{tops.length} groups · {permCount} permissions</span>
        <Button variant="secondary" size="sm" iconStart="plus" id="ps-new-group" onClick={() => setDrawer({ kind: 'group', id: null, parent: null })}>New permission Group</Button>
      </div>

      <div className="ps-columns">
        <div className="ps-groups">
          {tops.length === 0 && (
            <div className="ps-empty">
              <p className="ps-empty__title">No permission groups yet</p>
              <Button size="sm" iconStart="plus" onClick={() => setDrawer({ kind: 'group', id: null, parent: null })}>New permission Group</Button>
            </div>
          )}
          {tops.length > 0 && view.length === 0 && (
            <div className="ps-empty" role="status">
              <p className="ps-empty__title">Nothing matches “{query.trim()}”</p>
              <Button variant="secondary" size="sm" onClick={() => setQuery('')}>Clear search</Button>
            </div>
          )}
          {view.map(({ g, items, subs }) => (
            <section key={g.id} aria-label={g.en} className={['ps-group', drag?.type === 'group' && drag.id === g.id && 'is-dragging'].filter(Boolean).join(' ')}>
              {head(g)}
              {isOpen(g.id) && (
                <div id={`ps-panel-${g.id}`} className="ps-group__body">
                  {items.length > 0 && <ul className="ps-rows">{items.map((p) => row(g, p))}</ul>}
                  {subs.map(({ g: sg, items: sItems }) => (
                    <div key={sg.id} className={['ps-sub', drag?.type === 'group' && drag.id === sg.id && 'is-dragging'].filter(Boolean).join(' ')} role="group" aria-label={sg.en}>
                      {head(sg, true)}
                      {isOpen(sg.id) && (
                        <div id={`ps-panel-${sg.id}`}>
                          {sItems.length > 0 ? <ul className="ps-rows ps-rows--sub">{sItems.map((p) => row(sg, p))}</ul> : (
                            <p className={['ps-drop', over === `${sg.id}-empty` && 'is-over'].filter(Boolean).join(' ')} {...target(`${sg.id}-empty`, drag?.type === 'perm')} onDrop={(e) => dropPerm(e, sg.id)}>Empty. Drag keys here.</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  {items.length === 0 && subs.length === 0 && (
                    <p className={['ps-drop', over === `${g.id}-empty` && 'is-over'].filter(Boolean).join(' ')} {...target(`${g.id}-empty`, drag?.type === 'perm')} onDrop={(e) => dropPerm(e, g.id)}>Empty. Drag keys here.</p>
                  )}
                </div>
              )}
            </section>
          ))}
        </div>

        <aside
          className={['ps-unsorted', over === 'unsorted' && 'is-over'].filter(Boolean).join(' ')}
          aria-labelledby="ps-unsorted-title"
          {...target('unsorted', !!unsortedAccepts)}
          onDrop={(e) => {
            e.preventDefault();
            if (drag?.type === 'perm' && placed(drag.key)) commit(unplace(s, [drag.key]), `${nameOf(drag.key)} is back in Unsorted.`);
            endDrag();
          }}
        >
          <div className="ps-unsorted__head">
            <h2 id="ps-unsorted-title" className="ps-unsorted__title syn-title-text">Unsorted <span className="ps-unsorted__count">{s.unsorted.length}</span></h2>
            <p className="ps-unsorted__note">New keys have a default place in Administration until you move them.</p>
          </div>
          {s.unsorted.length === 0 ? <p className="ps-unsorted__empty">Every key has a place.</p> : (
            <ul className="ps-unsorted__list">
              {unsorted.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    className={['ps-ukey', drag?.type === 'perm' && drag.key === key && 'is-dragging'].filter(Boolean).join(' ')}
                    draggable
                    onDragStart={(e) => startDrag(e, { type: 'perm', key })}
                    onDragEnd={endDrag}
                    onClick={() => setDrawer({ kind: 'perm', key })}
                    aria-label={`${key}. Open to place it, or drag it into a group`}
                  >
                    <Icon name="dragable" size={20} className="ps-ukey__grip" />
                    <KeyLabel k={key} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      <div className="ps-toast" role="status" aria-live="polite">
        {toast && (
          <Notification variant="toast" tone="success" title={toast.undo ? 'Saved' : undefined} onClose={() => setToast(null)}>
            <span className="ps-toast__text">{toast.text}</span>
            {toast.undo && <span className="ps-toast__undo"><Button variant="text" size="sm" iconStart="undo" onClick={undo}>Undo</Button></span>}
          </Notification>
        )}
      </div>

      <GroupDrawer
        state={drawer?.kind === 'group' ? drawer : null}
        s={s}
        onClose={() => setDrawer(null)}
        onSave={(next, text) => { commit(next, text); setDrawer(null); }}
        onDelete={(g) => setConfirm(g)}
      />
      <PermissionDrawer
        state={drawer?.kind === 'perm' ? drawer : null}
        s={s}
        onClose={() => setDrawer(null)}
        onSave={(next, text) => { commit(next, text); setDrawer(null); }}
      />

      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        icon="warning"
        title={confirm ? `Delete ${confirm.parent ? 'sub-group' : 'group'} “${confirm.en}”?` : ''}
        description={confirm && (confirm.parent
          ? `Its ${confirm.items.length} permissions move up into ${pathOf(s, confirm.parent)}.`
          : `Its ${countIn(s, confirm.id)} permissions and its keys go back to Unsorted.`)}
        actions={confirm && (
          <>
            <Button variant="secondary" autoFocus onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="brand" iconStart="trash-bin" onClick={() => {
              commit(deleteGroup(s, confirm.id), `Deleted ${confirm.parent ? 'sub-group' : 'group'} ${confirm.en}.`);
              setConfirm(null); setDrawer(null);
            }}>{confirm.parent ? 'Delete sub-group' : 'Delete group'}</Button>
          </>
        )}
      />
    </div>
  );
}
