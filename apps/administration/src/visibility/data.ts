/**
 * Equipment Profile widget visibility: what the organization shows by default and what each SAM role changes.
 *
 * Three states per widget:
 * - `default`      Visible by default: on every profile; a user can hide it from their own layout.
 * - `optional`     Optional: off until a user adds it in Manage Widgets.
 * - `unavailable`  Unavailable: never shown and not listed in Manage Widgets.
 *
 * A role stores only what it changes (`overrides`). Every widget it does not change follows the organization
 * default, now and after the default changes.
 */
import type { IconName } from '@syn/design-system';

export type Visibility = 'default' | 'optional' | 'unavailable';

export const visibilities: Array<{ id: Visibility; label: string; short: string; icon: IconName; meaning: string }> = [
  { id: 'default', label: 'Visible by default', short: 'Visible', icon: 'eye', meaning: 'On every equipment profile. Users can hide it from their own layout.' },
  { id: 'optional', label: 'Optional', short: 'Optional', icon: 'plus-in-circle', meaning: 'Off until a user adds it in Manage Widgets.' },
  { id: 'unavailable', label: 'Unavailable', short: 'Unavailable', icon: 'stop-in-circle', meaning: 'Never shown, and not listed in Manage Widgets.' },
];
export const visibilityById = new Map(visibilities.map((v) => [v.id, v]));

export type WidgetCategory = 'overview' | 'specifications' | 'documents' | 'connected' | 'telemetry';

export const categories: Array<{ id: WidgetCategory; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'documents', label: 'Documents' },
  { id: 'connected', label: 'Connected entities' },
  { id: 'telemetry', label: 'Telemetry' },
];
export const categoryById = new Map(categories.map((c) => [c.id, c]));

export interface Widget { id: string; category: WidgetCategory; label: string; description: string; defaultOn: boolean }

/**
 * The Equipment Profile widgets with the same ids, labels and defaults as apps/equipment-profile
 * (src/widgets/registry.tsx), in the order Manage Widgets lists them.
 */
export const widgets: Widget[] = [
  { id: 'current-location', category: 'overview', label: 'Current location', description: 'Map with the last known position of the equipment.', defaultOn: true },
  { id: 'checkins-charging', category: 'overview', label: 'Checkins and charging', description: 'Check-ins to projects and warehouses, and charging sessions.', defaultOn: true },
  { id: 'recent-actions', category: 'overview', label: 'Recent actions from History', description: 'The latest changes to this equipment: what changed, who changed it and when.', defaultOn: true },
  { id: 'operating-hours', category: 'overview', label: 'Operating Hours', description: 'Hours the equipment ran each day, with its idle hours.', defaultOn: true },
  { id: 'operation-hours-by-hour', category: 'overview', label: 'Operation Hours by hour', description: 'The hours worked each day of the week, hour by hour.', defaultOn: true },
  { id: 'distance-travelled', category: 'overview', label: 'Distance travelled', description: 'Distance travelled each day; long trips stand out.', defaultOn: true },
  { id: 'technical-specifications', category: 'specifications', label: 'Technical specifications', description: 'Key technical data: displacement, lifting capacity and height, dimensions, speed and power.', defaultOn: true },
  { id: 'specific-machine-information', category: 'specifications', label: 'Specific machine information', description: 'Identifiers of this machine: inventory number, UEID, serial number, number plate and VIN.', defaultOn: true },
  { id: 'equipment-details', category: 'specifications', label: 'Equipment Details', description: 'General details of the equipment: type, manufacturer, model and year.', defaultOn: false },
  { id: 'calculation-type', category: 'specifications', label: 'Calculation type', description: 'How the equipment is charged: the calculation type and its rates.', defaultOn: false },
  { id: 'bgl-information', category: 'specifications', label: 'BGL Information', description: 'The BGL (construction equipment list) classification of this machine.', defaultOn: false },
  { id: 'technical-documents', category: 'documents', label: 'Technical documents', description: 'Technical documents of the equipment: manuals, certificates and drawings.', defaultOn: false },
  { id: 'other-documents', category: 'documents', label: 'Other documents', description: 'Other files attached to the equipment.', defaultOn: false },
  { id: 'technical-checks', category: 'documents', label: 'Technical Checks', description: 'Technical checks: what was inspected, when, and the result.', defaultOn: false },
  { id: 'workshop', category: 'documents', label: 'Workshop', description: 'Workshop orders and repairs of this equipment.', defaultOn: false },
  { id: 'maintenance', category: 'documents', label: 'Maintenance', description: 'Planned and past maintenance, with what is due next.', defaultOn: false },
  ...([
    ['primary', 'Primary asset', true], ['linked', 'Linked assets', true], ['inventory', 'Inventory', true], ['crew', 'Crew', true],
    ['person', 'Connected person', true], ['warehouse', 'Warehouse', false], ['operator', 'Operator', false],
    ['assigning', 'Assigning', false], ['tag', 'Tag', false],
  ] as const).map(([id, label, on]): Widget => ({
    id: `connected-${id}`, category: 'connected', label, description: `The ${label.toLowerCase()} row of the Dependance card.`, defaultOn: on,
  })),
  { id: 'telemetry-dashboard', category: 'telemetry', label: 'Telemetry dashboard', description: 'Live telemetry at a glance: speed, engine state and engine hours.', defaultOn: false },
  { id: 'telemetry', category: 'telemetry', label: 'Telemetry', description: 'The tracker on this equipment and its latest data.', defaultOn: false },
];
export const widgetById = new Map(widgets.map((w) => [w.id, w]));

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

export type Config = Record<string, Visibility>;
export type Overrides = Partial<Record<string, Visibility>>;

export interface VisibilitySettings {
  org: Config;
  roles: Record<string, Overrides>;
}

/** The organization default as the Equipment Profile ships: its Overview widgets visible, the rest optional. */
export const shippedDefault = (): Config => Object.fromEntries(widgets.map((w) => [w.id, w.defaultOn ? 'default' : 'optional']));

/** Example data: some roles already differ from the default. */
export const initialSettings = (): VisibilitySettings => ({
  org: shippedDefault(),
  roles: {
    administrator: {},
    'fleet-manager': { 'telemetry-dashboard': 'default', telemetry: 'default', 'equipment-details': 'default' },
    dispatcher: { 'connected-warehouse': 'default', 'connected-assigning': 'default', 'operation-hours-by-hour': 'optional', 'calculation-type': 'unavailable' },
    workshop: {
      maintenance: 'default', workshop: 'default', 'technical-checks': 'default', 'technical-documents': 'default',
      'calculation-type': 'unavailable', 'bgl-information': 'unavailable',
    },
    operator: {
      'recent-actions': 'optional', 'distance-travelled': 'optional', 'calculation-type': 'unavailable', 'bgl-information': 'unavailable',
      'other-documents': 'unavailable', workshop: 'unavailable', telemetry: 'unavailable', 'connected-assigning': 'unavailable',
    },
    accounting: {
      'calculation-type': 'default', 'bgl-information': 'default', 'operation-hours-by-hour': 'optional', 'current-location': 'optional',
      telemetry: 'unavailable', 'telemetry-dashboard': 'unavailable', 'technical-checks': 'unavailable',
    },
  },
});

/** What a role ends up with: its own changes over the organization default. */
export const effective = (s: VisibilitySettings, roleId: string | null): Config =>
  roleId ? { ...s.org, ...(s.roles[roleId] ?? {}) } as Config : s.org;

/** Widgets in which the role differs from the organization default. */
export const changedIds = (s: VisibilitySettings, roleId: string) =>
  Object.entries(s.roles[roleId] ?? {}).filter(([id, v]) => v && v !== s.org[id]).map(([id]) => id);

export const countStates = (c: Config) => {
  const n: Record<Visibility, number> = { default: 0, optional: 0, unavailable: 0 };
  widgets.forEach((w) => { n[c[w.id]] += 1; });
  return n;
};

/** Sets one widget; a role set back to the default value follows the default again (the change is dropped). */
export function setVisibility(s: VisibilitySettings, roleId: string | null, widgetId: string, v: Visibility): VisibilitySettings {
  if (!roleId) {
    // The default changed: a role that had set the new default value now simply follows it.
    const rolesNext = Object.fromEntries(Object.entries(s.roles).map(([r, o]) => {
      if (o[widgetId] !== v) return [r, o];
      const { [widgetId]: _drop, ...rest } = o;
      return [r, rest];
    }));
    return { org: { ...s.org, [widgetId]: v }, roles: rolesNext };
  }
  const own = { ...(s.roles[roleId] ?? {}) };
  if (v === s.org[widgetId]) delete own[widgetId]; else own[widgetId] = v;
  return { ...s, roles: { ...s.roles, [roleId]: own } };
}

export const resetRole = (s: VisibilitySettings, roleId: string): VisibilitySettings => ({ ...s, roles: { ...s.roles, [roleId]: {} } });

const sameConfig = (a: Partial<Config>, b: Partial<Config>) => widgets.every((w) => a[w.id] === b[w.id]);

/** Scopes with unsaved changes: null for the organization default, else role ids. */
export function dirtyScopes(saved: VisibilitySettings, draft: VisibilitySettings): Array<string | null> {
  const out: Array<string | null> = [];
  if (!sameConfig(saved.org, draft.org)) out.push(null);
  roles.forEach((r) => {
    const a = saved.roles[r.id] ?? {};
    const b = draft.roles[r.id] ?? {};
    if (!sameConfig(a, b)) out.push(r.id);
  });
  return out;
}

/** Saved in this browser for the prototype; SAM would keep it on the server. */
const KEY = 'sam-admin-widget-visibility-v1';

export function loadSettings(): VisibilitySettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialSettings();
    const parsed = JSON.parse(raw) as Partial<VisibilitySettings>;
    const valid = (v: unknown): v is Visibility => v === 'default' || v === 'optional' || v === 'unavailable';
    const org = shippedDefault();
    Object.entries(parsed.org ?? {}).forEach(([id, v]) => { if (widgetById.has(id) && valid(v)) org[id] = v; });
    const rolesOut: Record<string, Overrides> = {};
    roles.forEach((r) => {
      const o: Overrides = {};
      Object.entries(parsed.roles?.[r.id] ?? {}).forEach(([id, v]) => { if (widgetById.has(id) && valid(v) && v !== org[id]) o[id] = v; });
      rolesOut[r.id] = o;
    });
    return { org, roles: rolesOut };
  } catch {
    return initialSettings();
  }
}

export function saveSettings(s: VisibilitySettings) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* Storage blocked: the settings last until the page closes. */
  }
}
