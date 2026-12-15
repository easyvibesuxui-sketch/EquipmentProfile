import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Button, ColorDot, Icon, Notification, Switch, TextField } from '@syn/design-system';
import { PanelDrawer } from '@sam/shared';
import { DependenceWidget } from '@ep/overview/widgets';
import { connectedIdOf, minSizeLabel, type WidgetDef } from '@ep/widgets/registry';
import { categoryIds, rowsToHeight } from '@ep/widgets/layout';
import '@ep/widgets/ManageWidgets.css';
import {
  categories, countStates, setState, stateOf, visibilities, visibilityById, widgetById, widgets, type View, type Visibility, type WidgetCategory,
} from './data';
import { IconBadge, stateColor } from './states';

/** As in the profile's Manage Widgets. */
const groupTitle = (id: WidgetCategory, label: string) => (id === 'overview' ? 'Overview Custom Widgets' : label);
const typeLabel = (id: WidgetCategory, label: string) => (id === 'connected' ? 'Connected Entities' : label);

/** The profile drawer's preview card (Figma 560 x 320) and its page-size thumbnail of wide widgets. */
const PREVIEW_W = 560;
const PREVIEW_H = 320;
const pageWidth = (span: number) => span * ((1816 - 11 * 24) / 12) + (span - 1) * 24;
function PreviewBody({ span, rows, children }: { span: number; rows: number; children: ReactNode }) {
  const w = pageWidth(span);
  if (w <= PREVIEW_W * 1.25) return <div className="ep-sized" style={{ '--ep-h': '100%' } as CSSProperties}>{children}</div>;
  const h = rowsToHeight(rows);
  const scale = Math.min(PREVIEW_W / w, PREVIEW_H / h);
  return (
    <div className="ep-widgets-preview__thumb" style={{ width: w * scale, height: h * scale }}>
      <div className="ep-sized" style={{ width: w, '--ep-h': `${h}px`, transform: `scale(${scale})` } as CSSProperties}>{children}</div>
    </div>
  );
}
function Preview({ w }: { w: WidgetDef }) {
  return (
    <div className="ep-widgets-preview__card" {...{ inert: '' }}>
      {w.preview ? w.preview() : (
        <PreviewBody span={w.size.span} rows={w.size.rows ?? 2}>
          {w.render ? w.render() : <DependenceWidget rows={[connectedIdOf(w.id)]} />}
        </PreviewBody>
      )}
    </div>
  );
}

/**
 * The three states of a widget, in the pills of the drawer's Type filter (a radio group: arrow keys move and choose).
 * App-level, as Syn's Segmented has no coloured key (it could move to Syn later).
 */
function StatePicker({ value, onChange, labelledBy }: { value: Visibility; onChange: (v: Visibility) => void; labelledBy: string }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + visibilities.length) % visibilities.length;
    onChange(visibilities[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="ad-states" role="radiogroup" aria-labelledby={labelledBy}>
      {visibilities.map((v, i) => (
        <button
          key={v.id}
          ref={(el) => { refs.current[i] = el; }}
          type="button" role="radio" aria-checked={value === v.id} tabIndex={value === v.id ? 0 : -1}
          className="ep-widgets-filter__option ad-states__option"
          onClick={() => onChange(v.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          <ColorDot color={stateColor[v.id]} variant="plain" size={8} />
          {v.short}
        </button>
      ))}
    </div>
  );
}

interface Props {
  open: boolean;
  /** `manage`: the admin sets each widget's state for the role. `user`: Manage Your Widgets as the role's users get it. */
  mode: 'manage' | 'user';
  /** The role's name, or "Organization default". */
  name: string;
  view: View;
  /** The organization default, to mark a role's differences; null on the organization default itself. */
  org: View | null;
  onChange?: (view: View) => void;
  onClose: () => void;
}

/**
 * The profile's "Manage Widgets" drawer (Figma 17386:48732), here for a role: the same 1280px drawer, search, Type
 * filter, groups, rows and live previews. In `manage`, each row sets the role's state instead of a switch: Visible
 * by default, Optional or Unavailable. Submit puts the states into the Edit Mode draft. In `user`, it is the drawer
 * as the role's users see it: switches that start on for Visible by default, off for Optional, and no row for
 * Unavailable; nothing there is saved.
 */
export function RoleWidgetsDrawer({ open, mode, name, view, org, onChange, onClose }: Props) {
  const [draft, setDraft] = useState(view);
  const [on, setOn] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  const [collapsed, setCollapsed] = useState<Set<WidgetCategory>>(new Set());
  const [previews, setPreviews] = useState<Set<string>>(new Set());
  const toggleIn = <T,>(set: Set<T>, id: T, add: boolean) => { const next = new Set(set); if (add) next.add(id); else next.delete(id); return next; };

  useEffect(() => {
    if (!open) return;
    setDraft(view); setQuery(''); setType('all'); setPreviews(new Set());
    setOn(new Set(widgets.filter((w) => stateOf(view, w.id) === 'default').map((w) => w.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const user = mode === 'user';
  const listed = (id: string) => !user || stateOf(view, id) !== 'unavailable';
  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () => categories
      .filter((c) => type === 'all' || c.id === type)
      // Rows keep the order the drawer opened with, so a row never moves under the pointer.
      .map((c) => ({ ...c, ids: categoryIds(view.layout, c.id).filter((id) => listed(id) && (!q || widgetById.get(id)!.label.toLowerCase().includes(q))) }))
      .filter((g) => g.ids.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [view, type, q, user],
  );
  const filters = [{ id: 'all' as const, label: 'All', ids: widgets.filter((w) => listed(w.id)) }, ...categories.map((c) => ({ id: c.id, label: typeLabel(c.id, c.label), ids: widgets.filter((w) => w.category === c.id && listed(w.id)) }))];
  const counts = countStates(draft);
  const unavailable = widgets.filter((w) => stateOf(view, w.id) === 'unavailable');

  const discard = () => { setDraft(view); onClose(); };
  const submit = () => { onChange?.(draft); onClose(); };

  return (
    <PanelDrawer
      open={open}
      onClose={discard}
      title={user ? 'Manage Your Widgets' : `Manage Widgets: ${name}`}
      width={1280}
      className="ep-widgets-drawer ad-widgets-drawer"
      footer={user ? <Button className="ep-panel-drawer__submit" onClick={onClose}>Close preview</Button> : (
        <>
          <button type="button" className="ep-widgets-discard" onClick={discard}>Discard</button>
          <Button className="ep-panel-drawer__submit" onClick={submit}>Submit</Button>
        </>
      )}
    >
      <div className="ep-widgets-tools">
        {user ? (
          <Notification tone="info" title={`Preview: a user with ${name === 'Organization default' ? 'a role that follows the organization default' : `the ${name} role`}`}>
            {`What they see in Manage Widgets on an equipment profile. Try the switches; nothing here is saved.${unavailable.length ? ` Unavailable for them and not listed: ${unavailable.map((w) => w.label).join(', ')}.` : ''}`}
          </Notification>
        ) : (
          <ul className="ad-states-key" aria-label="States">
            {visibilities.map((v) => (
              <li key={v.id}>
                <span className="ad-value"><ColorDot color={stateColor[v.id]} variant="plain" size={8} />{v.label}<span className="ad-states-key__count">{counts[v.id]}</span></span>
                <span className="ad-states-key__meaning">{v.meaning}</span>
              </li>
            ))}
          </ul>
        )}
        <TextField
          label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
          value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ep-widgets-search"
        />
        <div className="ep-widgets-type">
          <span className="ep-widgets-type__label" id="ad-drawer-type">Type</span>
          <div className="ep-widgets-filter" role="radiogroup" aria-labelledby="ad-drawer-type">
            {filters.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={type === f.id} className="ep-widgets-filter__option" onClick={() => setType(f.id)}>
                {f.label}
                <span className="ep-widgets-filter__count" aria-label={`${f.ids.length} widgets`}>{f.ids.length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {groups.length === 0 && (
        <div className="ep-widgets-empty" role="status">
          <p className="ep-widgets-empty__title">No widgets match “{query.trim()}”</p>
          <p className="ep-widgets-empty__hint">Check the spelling, or search all types.</p>
          <Button variant="secondary" size="sm" onClick={() => { setQuery(''); setType('all'); }}>Clear search</Button>
        </div>
      )}

      {groups.map((cat) => {
        const isOpen = !collapsed.has(cat.id) || !!q;
        const panelId = `ad-widgets-${mode}-${cat.id}`;
        return (
          <section key={cat.id} className="ep-widgets-group" aria-label={groupTitle(cat.id, cat.label)}>
            <h3 className="ep-widgets-group__title">
              <button type="button" className="ep-widgets-group__head" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setCollapsed((c) => toggleIn(c, cat.id, !c.has(cat.id)))}>
                <span className="syn-title-text">{groupTitle(cat.id, cat.label)}</span>
                <Icon name={isOpen ? 'up' : 'down'} size={24} />
              </button>
            </h3>
            {isOpen && (
              <ul id={panelId} className="ep-widgets-group__list">
                {cat.ids.map((id) => {
                  const w = widgetById.get(id)!;
                  const state = stateOf(draft, id);
                  const orgState = org ? stateOf(org, id) : null;
                  const differs = !!orgState && orgState !== state;
                  const isOn = user ? on.has(id) : state !== 'unavailable';
                  // Every widget can show its preview here, whatever its state: the admin is choosing.
                  const canOpen = user ? isOn : true;
                  const expanded = canOpen && previews.has(id);
                  const labelId = `ad-w-${mode}-${id}`;
                  const previewId = `ad-wp-${mode}-${id}`;
                  return (
                    <li key={id} className={['ep-widgets-row has-preview', canOpen && 'can-open', isOn && 'is-on', expanded && 'is-expanded'].filter(Boolean).join(' ')}>
                      <div
                        className="ep-widgets-row__line"
                        onClick={canOpen ? (e) => { if (!(e.target as Element).closest('.syn-switch, button')) setPreviews((p) => toggleIn(p, id, !expanded)); } : undefined}
                      >
                        <span className="ep-widgets-row__label" id={labelId}>
                          {w.label}
                          {differs && <span className="ep-widgets-row__note ad-diffnote"><IconBadge name="edit" />Organization default: {visibilityById.get(orgState!)!.short}</span>}
                        </span>
                        <span className="ep-widgets-row__controls">
                          <button
                            type="button"
                            className="ep-widgets-row__more"
                            aria-expanded={expanded}
                            aria-controls={expanded ? previewId : undefined}
                            aria-label={canOpen ? `${expanded ? 'Hide' : 'Show'} preview of ${w.label}` : `Switch ${w.label} on to see its preview`}
                            aria-disabled={!canOpen}
                            tabIndex={canOpen ? 0 : -1}
                            onClick={() => { if (canOpen) setPreviews((p) => toggleIn(p, id, !expanded)); }}
                          >
                            <Icon name={expanded ? 'up' : 'down'} size={24} />
                          </button>
                          {user ? (
                            <Switch
                              label={w.label} hideLabel aria-labelledby={labelId} size={24} checked={isOn}
                              onChange={(e) => { const c = e.currentTarget.checked; setOn((s) => toggleIn(s, id, c)); setPreviews((p) => toggleIn(p, id, c)); }}
                            />
                          ) : (
                            <StatePicker value={state} labelledBy={labelId} onChange={(v) => setDraft((d) => setState(d, id, v))} />
                          )}
                        </span>
                      </div>
                      {expanded && (
                        <div className="ep-widgets-preview" id={previewId}>
                          <div className="ep-widgets-preview__stage"><Preview w={w} /></div>
                          <div className="ep-widgets-preview__foot">
                            <span>{w.description}</span>
                            <span className="ep-widgets-preview__min">Min Size {minSizeLabel(w.minSize)}</span>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </PanelDrawer>
  );
}
