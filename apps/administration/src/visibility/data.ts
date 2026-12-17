/**
 * Equipment Profile Overview by role: the organization's Overview and, for each SAM role, its own Overview or none
 * (then the role follows the organization's). A view is the Equipment Profile's own `WidgetLayout` (which widgets
 * show, in what order, how wide and how high) plus the widgets the role may not use at all.
 *
 * Three states per widget, read from the view:
 * - `default`      Shown: on the Overview; a user can hide it from their own layout.
 * - `optional`     Not shown: not on the Overview, but listed in the user's Manage Widgets to add.
 * - `unavailable`  No permission: the role may not see it, so it is never shown and not listed in Manage Widgets.
 */
import type { IconName } from '@syn/design-system';
import { widgetById, widgetCategories, widgets, type WidgetCategory } from '@ep/widgets/registry';
import { defaultLayout, setVisible, visibleCards, type WidgetLayout } from '@ep/widgets/layout';

export { widgets, widgetById, type WidgetCategory };
export const categories = widgetCategories;
export const categoryById = new Map(categories.map((c) => [c.id, c]));

export type Visibility = 'default' | 'optional' | 'unavailable';

export const visibilities: Array<{ id: Visibility; label: string; short: string; icon: IconName; meaning: string }> = [
  { id: 'default', label: 'Shown', short: 'Shown', icon: 'eye', meaning: 'Shown on the Overview. Users can hide it from their own layout.' },
  { id: 'optional', label: 'Not shown', short: 'Not shown', icon: 'plus-in-circle', meaning: 'Not on the Overview; users can add it themselves in Manage Widgets.' },
  { id: 'unavailable', label: 'No permission', short: 'No permission', icon: 'stop-in-circle', meaning: 'The role has no permission for it: it can’t be shown and isn’t listed in Manage Widgets.' },
];
export const visibilityById = new Map(visibilities.map((v) => [v.id, v]));

export interface Role { id: string; name: string; description: string; users: number }

/** Sample roles, as Settings → User Management → Roles and permissions would list them. */
export const roles: Role[] = [
  { id: 'administrator', name: 'Administrator', description: 'Full access to SAM and its settings', users: 3 },
  { id: 'fleet-manager', name: 'Fleet manager', description: 'Plans and runs the equipment fleet', users: 5 },
  { id: 'dispatcher', name: 'Dispatcher', description: 'Moves equipment between projects and warehouses', users: 8 },
  { id: 'workshop', name: 'Workshop technician', description: 'Repairs, maintenance and technical checks', users: 12 },
  { id: 'operator', name: 'Machine operator', description: 'Works with the equipment on site', users: 24 },
  { id: 'accounting', name: 'Accounting', description: 'Rental rates, invoicing and cost centers', users: 4 },
];
export const roleById = new Map(roles.map((r) => [r.id, r]));

export interface View { layout: WidgetLayout; unavailable: string[] }
/** `roles[id]` is the role's own Overview, or null: the role follows the organization's. */
export interface OverviewSettings { org: View; roles: Record<string, View | null> }
/** null = the organization's Overview, else a role id. */
export type Scope = string | null;

export const stateOf = (view: View, id: string): Visibility =>
  view.unavailable.includes(id) ? 'unavailable' : view.layout.hidden.includes(id) ? 'optional' : 'default';

/**
 * Sets one widget's state. Shown puts it on the Overview (at the end, as Manage Widgets does);
 * Not shown and No permission take it off.
 */
export function setState(view: View, id: string, v: Visibility): View {
  const unavailable = v === 'unavailable' ? [...new Set([...view.unavailable, id])] : view.unavailable.filter((x) => x !== id);
  if (v !== 'default') return { layout: setVisible(view.layout, [id], false), unavailable };
  if (!view.layout.hidden.includes(id)) return { layout: view.layout, unavailable };
  const next = setVisible(view.layout, [id], true);
  const shown = next.order.filter((x) => x !== id && !next.hidden.includes(x));
  return { layout: { ...next, order: [...shown, id, ...next.order.filter((x) => next.hidden.includes(x))] }, unavailable };
}

export const defaultView = (): View => ({ layout: defaultLayout(), unavailable: [] });

/** What a role's users get: the role's own Overview, else the organization's. */
export const viewOf = (s: OverviewSettings, scope: Scope): View => (scope ? s.roles[scope] ?? s.org : s.org);

/** Widgets whose state in the role differs from the organization's (none while the role follows it). */
export const changedIds = (s: OverviewSettings, roleId: string) => {
  const own = s.roles[roleId];
  return own ? widgets.filter((w) => stateOf(own, w.id) !== stateOf(s.org, w.id)).map((w) => w.id) : [];
};

const sameView = (a: View | null, b: View | null) => JSON.stringify(a) === JSON.stringify(b);
/** The role has its own Overview that is laid out differently (order, widths, heights) from the organization's. */
export const layoutDiffers = (s: OverviewSettings, roleId: string) => {
  const own = s.roles[roleId];
  if (!own) return false;
  const shape = (l: WidgetLayout) => JSON.stringify([visibleCards(l), l.spans, l.heights]);
  return shape(own.layout) !== shape(s.org.layout);
};

export const countStates = (view: View) => {
  const n: Record<Visibility, number> = { default: 0, optional: 0, unavailable: 0 };
  widgets.forEach((w) => { n[stateOf(view, w.id)] += 1; });
  return n;
};

/** Views with unsaved changes: null for the organization, else role ids. */
export function dirtyScopes(saved: OverviewSettings, draft: OverviewSettings): Scope[] {
  const out: Scope[] = [];
  if (!sameView(saved.org, draft.org)) out.push(null);
  roles.forEach((r) => { if (!sameView(saved.roles[r.id] ?? null, draft.roles[r.id] ?? null)) out.push(r.id); });
  return out;
}

/** Example data: the organization's Overview is the shipped one; some roles already have their own. */
export function initialSettings(): OverviewSettings {
  const own = (changes: Record<string, Visibility>) =>
    Object.entries(changes).reduce((view, [id, v]) => setState(view, id, v), defaultView());
  return {
    org: defaultView(),
    roles: {
      administrator: null,
      'fleet-manager': own({ 'telemetry-dashboard': 'default', telemetry: 'default', 'equipment-details': 'default' }),
      dispatcher: own({ 'connected-warehouse': 'default', 'connected-assigning': 'default', 'operation-hours-by-hour': 'optional', 'calculation-type': 'unavailable' }),
      workshop: own({
        maintenance: 'default', workshop: 'default', 'technical-checks': 'default', 'technical-documents': 'default',
        'calculation-type': 'unavailable', 'bgl-information': 'unavailable',
      }),
      operator: own({
        'recent-actions': 'optional', 'distance-travelled': 'optional', 'calculation-type': 'unavailable', 'bgl-information': 'unavailable',
        'other-documents': 'unavailable', workshop: 'unavailable', telemetry: 'unavailable', 'connected-assigning': 'unavailable',
      }),
      accounting: own({
        'calculation-type': 'default', 'bgl-information': 'default', 'operation-hours-by-hour': 'optional', 'current-location': 'optional',
        telemetry: 'unavailable', 'telemetry-dashboard': 'unavailable', 'technical-checks': 'unavailable',
      }),
    },
  };
}

/** Saved in this browser for the prototype; SAM would keep it on the server. */
const KEY = 'sam-admin-overview-by-role-v1';

/** Keeps a stored view only if it still fits the widget registry. */
function readView(raw: unknown): View | null {
  const v = raw as Partial<View> | null;
  const l = v?.layout as Partial<WidgetLayout> | undefined;
  if (!v || !l || !Array.isArray(l.order) || !Array.isArray(l.hidden) || !Array.isArray(v.unavailable)) return null;
  const known = l.order.filter((id) => widgetById.has(id));
  const base = defaultLayout();
  const added = base.order.filter((id) => !known.includes(id));
  return {
    layout: {
      order: [...known, ...added],
      hidden: [...l.hidden.filter((id) => widgetById.has(id)), ...added.filter((id) => base.hidden.includes(id))],
      spans: typeof l.spans === 'object' && l.spans ? l.spans : {},
      heights: typeof l.heights === 'object' && l.heights ? l.heights : {},
    },
    unavailable: v.unavailable.filter((id) => widgetById.has(id)),
  };
}

export function loadSettings(): OverviewSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialSettings();
    const parsed = JSON.parse(raw) as { org?: unknown; roles?: Record<string, unknown> };
    const org = readView(parsed.org);
    if (!org) return initialSettings();
    return { org, roles: Object.fromEntries(roles.map((r) => [r.id, readView(parsed.roles?.[r.id] ?? null)])) };
  } catch {
    return initialSettings();
  }
}

export function saveSettings(s: OverviewSettings) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* Storage blocked: the settings last until the page closes. */
  }
}
