import { useEffect, useState } from 'react';
import { Button, DrawerRow, EmptyState, Section, Segmented, TextField } from '@syn/design-system';
import { FlowTextAction, PanelDrawer } from '@sam/shared';
import { categories, countStates, setState, stateOf, visibilities, widgets, type View, type WidgetCategory } from './data';
import { StateBadge, VisibilityControl } from './VisibilityControl';

interface Props {
  open: boolean;
  /** "Organization" or the role's name. */
  viewName: string;
  view: View;
  /** Submit: the states set here go into the draft (which Save or Discard settles). */
  onChange: (view: View) => void;
  onClose: () => void;
}

/**
 * Manage widgets for a view (the organization's or a role's): the Equipment Profile's Manage Widgets drawer, with
 * the three states in place of the on/off switch. Works on a copy: Submit puts it into the draft, Discard drops it.
 */
export function RoleWidgetsDrawer({ open, viewName, view, onChange, onClose }: Props) {
  const [draft, setDraft] = useState(view);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WidgetCategory | 'all'>('all');
  // Each opening starts from the view as it is.
  useEffect(() => { if (open) { setDraft(view); setQuery(''); setType('all'); } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const q = query.trim().toLowerCase();
  const groups = categories
    .filter((c) => type === 'all' || c.id === type)
    .map((c) => ({ ...c, items: widgets.filter((w) => w.category === c.id && (!q || w.label.toLowerCase().includes(q))) }))
    .filter((g) => g.items.length > 0);
  const counts = countStates(draft);

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      title={`Manage widgets: ${viewName}`}
      width={1280}
      className="ad-widgets"
      footer={(
        <>
          <FlowTextAction kind="discard" onClick={onClose}>Discard</FlowTextAction>
          <Button className="ep-panel-drawer__submit" onClick={() => { onChange(draft); onClose(); }}>Submit</Button>
        </>
      )}
    >
      <div className="ad-widgets__intro">
        <ul className="ad-widgets__legend" aria-label="Visibility states">
          {visibilities.map((v) => (
            <li key={v.id}><StateBadge value={v.id} /> <span className="ad-widgets__count">{counts[v.id]}</span> <span className="ad-widgets__meaning">{v.meaning}</span></li>
          ))}
        </ul>
        <div className="ad-tools">
          <TextField
            label="Search widgets" hideLabel placeholder="Search" size="sm" iconStart="search"
            value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="ad-tools__search"
          />
          <Segmented
            label="Widget type" value={type} onChange={(v) => setType(v as WidgetCategory | 'all')} className="ad-tools__type"
            options={[{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c.id, label: c.label }))]}
          />
        </div>
      </div>
      {groups.length === 0 && <EmptyState>No widgets match “{query.trim()}”.</EmptyState>}
      {groups.map((g) => (
        <Section key={g.id} title={g.id === 'overview' ? 'Overview Custom Widgets' : g.label}>
          {g.items.map((w) => (
            <DrawerRow
              key={w.id}
              label={w.label}
              end={<VisibilityControl value={stateOf(draft, w.id)} label={w.label} onChange={(v) => setDraft((d) => setState(d, w.id, v))} />}
            >
              {w.description && <span className="ad-widgets__desc">{w.description}</span>}
            </DrawerRow>
          ))}
        </Section>
      ))}
    </PanelDrawer>
  );
}
