/*
 * The permission structure super admins keep for every organization: permission groups (cards), their sub-groups
 * and the permissions in each, plus Unsorted, the backend keys that have no place yet. Every change is saved at once
 * (here: to localStorage), so each function returns a new structure and a sentence for the "Saved" message.
 */

export interface Permission {
  key: string;
  en: string;
  de: string;
}

export interface Group {
  id: string;
  /** null for a permission group, the group's id for a sub-group. */
  parent: string | null;
  en: string;
  de: string;
  /** The group's own permission (one key, or '' for a heading with no permission of its own). */
  key: string;
  items: Permission[];
}

export interface Structure {
  groups: Group[];
  /** Backend keys with no place yet, newest first. Customers see them under Administration until they are moved. */
  unsorted: string[];
}

export const ORGS = 214;

const P = (key: string, en: string, de: string): Permission => ({ key, en, de });

const CRUD_DE: Record<string, string> = { View: 'Ansehen', Add: 'Anlegen', Edit: 'Bearbeiten', Delete: 'Löschen' };
/** A Planner sub-group: its permissions are View, Add, Edit, Delete on one object (`view_product` …). */
const crud = (id: string, en: string, de: string, object: string, verbs = ['View', 'Add', 'Edit', 'Delete']): Group => ({
  id, parent: 'planner', en, de, key: '',
  items: verbs.map((v) => P(`${v.toLowerCase()}_${object}`, v, CRUD_DE[v])),
});

/** The final listing from the owner (2026-12-17). Keys follow the backend style `verb_object`; replace them with the
 * real backend keys where they differ. */
export const seed: Structure = {
  groups: [
    { id: 'planner', parent: null, en: 'Planner', de: 'Planer', key: 'planner_tab', items: [] },
    crud('pl-products', 'Products', 'Produkte', 'product'),
    crud('pl-price-lists', 'Price lists', 'Preislisten', 'price_list'),
    crud('pl-equipment', 'Equipment', 'Geräte', 'equipment'),
    crud('pl-persons', 'Persons', 'Personen', 'person'),
    crud('pl-inventory', 'Inventory', 'Inventar', 'inventory'),
    crud('pl-contracts', 'Contracts', 'Verträge', 'contract'),
    crud('pl-bookings', 'Bookings', 'Buchungen', 'booking', ['Add', 'Edit', 'Delete']),
    crud('pl-client', 'Client', 'Kunde', 'client'),
    crud('pl-sites', 'Sites', 'Baustellen', 'site'),
    { id: 'invoicing', parent: null, en: 'Invoicing', de: 'Rechnungen', key: 'invoice_tab', items: [] },
    { id: 'administration', parent: null, en: 'Administration', de: 'Administration', key: 'administration_tab', items: [
      P('manage_webhooks', 'Webhooks', 'Webhooks'),
      P('manage_templates', 'Templates', 'Vorlagen'),
      P('manage_users', 'Users', 'Benutzer'),
    ] },
    { id: 'app', parent: null, en: 'App', de: 'App', key: 'app_tab', items: [
      P('app_equipment_management', 'Equipment management', 'Geräteverwaltung'),
      P('app_tasks', 'Tasks', 'Aufgaben'),
      P('app_handover', 'Handover', 'Übergabe'),
      P('app_tech_check', 'Tech Check', 'Tech-Check'),
      P('app_iot_configurator', 'IoT Configurator', 'IoT-Konfigurator'),
    ] },
  ],
  unsorted: ['export_invoice', 'view_audit_log', 'manage_api_tokens', 'view_trackers'],
};

const VERB: Record<string, string> = { view: 'See', add: 'Add', edit: 'Change', delete: 'Delete', export: 'Export', import: 'Import', manage: 'Manage', use: 'Use' };

/** A first English name from the key (view_contract → "See contracts"), to edit in the drawer. */
export function suggestName(key: string): string {
  const i = key.indexOf('_');
  const verb = key.slice(0, i);
  let rest = key.slice(i + 1).replace(/_/g, ' ');
  if (['view', 'export', 'import', 'delete'].includes(verb) && !rest.endsWith('s')) rest += 's';
  return `${VERB[verb] ?? 'Use'} ${rest}`;
}

export const topGroups = (s: Structure) => s.groups.filter((g) => !g.parent);
export const subGroups = (s: Structure, id: string) => s.groups.filter((g) => g.parent === id);
export const groupById = (s: Structure, id: string) => s.groups.find((g) => g.id === id);

export function pathOf(s: Structure, id: string): string {
  const g = groupById(s, id);
  if (!g) return '';
  const parent = g.parent ? groupById(s, g.parent) : undefined;
  return parent ? `${parent.en} › ${g.en}` : g.en;
}

/** Where a key sits: a permission in a group, a group's own key, or Unsorted. */
export function findKey(s: Structure, key: string): { group: Group; index: number } | null {
  for (const group of s.groups) {
    const index = group.items.findIndex((p) => p.key === key);
    if (index >= 0) return { group, index };
  }
  return null;
}

/** Keeps groups in display order: each group followed by its sub-groups. */
function ordered(groups: Group[], order: string[]): Group[] {
  const out: Group[] = [];
  order.forEach((id) => {
    const g = groups.find((x) => x.id === id);
    if (!g) return;
    out.push(g);
    groups.filter((x) => x.parent === id).forEach((x) => out.push(x));
  });
  return out;
}

const cloneGroups = (s: Structure) => s.groups.map((g) => ({ ...g, items: [...g.items] }));

/**
 * Puts keys into a group at an index (end by default), taking them from wherever they are. A key from Unsorted gets a
 * suggested English name; a permission that moves keeps its names.
 */
export function place(s: Structure, keys: string[], groupId: string, at?: number): Structure {
  const groups = cloneGroups(s);
  const moving: Permission[] = [];
  keys.forEach((key) => {
    for (const g of groups) {
      const i = g.items.findIndex((p) => p.key === key);
      if (i >= 0) {
        // Moving down inside the same group: the gap left behind shifts the target index by one.
        if (g.id === groupId && at !== undefined && i < at) at -= 1;
        moving.push(g.items[i]);
        g.items.splice(i, 1);
        return;
      }
    }
    if (s.unsorted.includes(key)) moving.push({ key, en: suggestName(key), de: '' });
  });
  if (!moving.length) return s;
  const target = groups.find((g) => g.id === groupId)!;
  target.items.splice(at ?? target.items.length, 0, ...moving);
  return { groups, unsorted: s.unsorted.filter((k) => !keys.includes(k)) };
}

/** Takes permissions out of their groups and back to Unsorted (at the top). */
export function unplace(s: Structure, keys: string[]): Structure {
  const back = keys.filter((k) => findKey(s, k));
  if (!back.length) return s;
  return {
    groups: s.groups.map((g) => ({ ...g, items: g.items.filter((p) => !back.includes(p.key)) })),
    unsorted: [...back, ...s.unsorted],
  };
}

export function updatePermission(s: Structure, key: string, en: string, de: string): Structure {
  return { ...s, groups: s.groups.map((g) => ({ ...g, items: g.items.map((p) => (p.key === key ? { ...p, en, de } : p)) })) };
}

/** Moves a group among the permission groups, or a sub-group among its siblings, to index `to`. */
export function moveGroup(s: Structure, id: string, to: number): Structure {
  const g = groupById(s, id);
  if (!g) return s;
  const siblings = s.groups.filter((x) => x.parent === g.parent).map((x) => x.id);
  const from = siblings.indexOf(id);
  const j = Math.max(0, Math.min(siblings.length - 1, to));
  if (from === j) return s;
  siblings.splice(from, 1);
  siblings.splice(j, 0, id);
  if (!g.parent) return { ...s, groups: ordered(s.groups, siblings) };
  const others = s.groups.filter((x) => x.parent !== g.parent);
  const parentIndex = others.findIndex((x) => x.id === g.parent);
  const sorted = siblings.map((sid) => s.groups.find((x) => x.id === sid)!);
  return { ...s, groups: [...others.slice(0, parentIndex + 1), ...sorted, ...others.slice(parentIndex + 1)] };
}

export interface GroupFields {
  en: string;
  de: string;
  key: string;
  children: string[];
}

/**
 * Creates or changes a group or sub-group from its drawer: names, its own key (one) and its child permissions (any
 * number). A key that leaves goes back to Unsorted; a key that comes in leaves Unsorted or its old place.
 */
export function saveGroup(s: Structure, id: string, parent: string | null, f: GroupFields): Structure {
  let next = s;
  const existing = groupById(s, id);
  if (!existing) {
    const groups = [...s.groups];
    const g: Group = { id, parent, en: f.en, de: f.de, key: '', items: [] };
    if (parent) {
      const last = groups.reduce((a, x, i) => (x.id === parent || x.parent === parent ? i : a), 0);
      groups.splice(last + 1, 0, g);
    } else groups.push(g);
    next = { ...s, groups };
  }
  const g = groupById(next, id)!;
  // Its own key.
  let unsorted = next.unsorted;
  if (g.key !== f.key) {
    if (g.key) unsorted = [g.key, ...unsorted];
    if (f.key) unsorted = unsorted.filter((k) => k !== f.key);
  }
  next = { groups: next.groups.map((x) => (x.id === id ? { ...x, en: f.en, de: f.de, key: f.key } : x)), unsorted };
  // Its children.
  const now = g.items.map((p) => p.key);
  const out = now.filter((k) => !f.children.includes(k));
  const add = f.children.filter((k) => !now.includes(k));
  next = unplace(next, out);
  next = place(next, add, id);
  return next;
}

/** Deletes a group with its sub-groups (their permissions and keys go back to Unsorted), or a sub-group (its
 * permissions move up into the group). */
export function deleteGroup(s: Structure, id: string): Structure {
  const g = groupById(s, id);
  if (!g) return s;
  if (g.parent) {
    return {
      groups: s.groups.filter((x) => x.id !== id).map((x) => (x.id === g.parent ? { ...x, items: [...x.items, ...g.items] } : x)),
      unsorted: g.key ? [g.key, ...s.unsorted] : s.unsorted,
    };
  }
  const gone = s.groups.filter((x) => x.id === id || x.parent === id);
  const back = gone.flatMap((x) => [...(x.key ? [x.key] : []), ...x.items.map((p) => p.key)]);
  return { groups: s.groups.filter((x) => !gone.includes(x)), unsorted: [...back, ...s.unsorted] };
}

export const countIn = (s: Structure, id: string) =>
  s.groups.filter((g) => g.id === id || g.parent === id).reduce((n, g) => n + g.items.length, 0);

const STORE = 'sam-permission-structure-v2';
export function load(): Structure {
  if (new URLSearchParams(window.location.search).has('reset')) {
    localStorage.removeItem(STORE);
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) return JSON.parse(raw) as Structure;
  } catch { /* a broken store starts again from the demo data */ }
  return seed;
}
export const persist = (s: Structure) => localStorage.setItem(STORE, JSON.stringify(s));
