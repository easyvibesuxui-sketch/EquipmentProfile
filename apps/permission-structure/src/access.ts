/*
 * Roles and visibility, per plan and per organization. The tree is the Permission Structure (groups, sub-groups,
 * permissions), never edited here. Each scope (a plan, or one organization) holds:
 * - its roles, and for each role the keys it may use (the checkboxes),
 * - what is hidden in that organization's Administration (the eyes). Hiding a group hides everything in it.
 *
 * Choosing a plan for an organization (`applyPlan`) adds the plan's roles it lacks and sets the eyes and the
 * checkboxes from the plan. What the organization changed by hand stays: a role or an eye is only reset where it
 * still matches the plan it was on. Editing a plan changes only organizations that choose it afterwards.
 */
import { load as loadStructure, subGroups, topGroups, type Structure } from './model';

export interface Role { id: string; name: string }
export interface Access {
  roles: Role[];
  /** Role id → the keys it has. */
  grants: Record<string, string[]>;
  /** Node ids hidden in Administration (a group's id, or `k:<key>` for one permission). */
  hidden: string[];
}

export type PlanId = 'basic' | 'pro' | 'enterprise';
export const plans: Array<{ id: PlanId; name: string }> = [
  { id: 'basic', name: 'Basic' },
  { id: 'pro', name: 'Pro' },
  { id: 'enterprise', name: 'Enterprise' },
];
export const planName = (id: PlanId) => plans.find((p) => p.id === id)!.name;

export interface Org extends Access { name: string; plan: PlanId | null }

/** One row of the table: a group, a sub-group or a permission. `key` is its own key ('' for a heading). */
export interface Node { id: string; name: string; key: string; kind: 'group' | 'sub-group' | 'permission'; kids: Node[] }

export function treeOf(s: Structure): Node[] {
  const perms = (items: Structure['groups'][number]['items']): Node[] =>
    items.map((p) => ({ id: `k:${p.key}`, name: p.en, key: p.key, kind: 'permission', kids: [] }));
  return topGroups(s).map((g) => ({
    id: g.id, name: g.en, key: g.key, kind: 'group',
    kids: [
      ...perms(g.items),
      ...subGroups(s, g.id).map((sg): Node => ({ id: sg.id, name: sg.en, key: sg.key, kind: 'sub-group', kids: perms(sg.items) })),
    ],
  }));
}
export const keysOf = (n: Node): string[] => [...(n.key ? [n.key] : []), ...n.kids.flatMap(keysOf)];
export const idsOf = (n: Node): string[] => [n.id, ...n.kids.flatMap(idsOf)];

const R = (id: string, name: string): Role => ({ id, name });
const crud = (o: string) => [`view_${o}`, `add_${o}`, `edit_${o}`, `delete_${o}`];
const ALL = [
  'planner_tab', ...['product', 'price_list', 'equipment', 'person', 'inventory', 'contract'].flatMap(crud),
  'add_booking', 'edit_booking', 'delete_booking', ...crud('client'), ...crud('site'),
  'invoice_tab', 'administration_tab', 'manage_webhooks', 'manage_templates', 'manage_users',
  'app_tab', 'app_equipment_management', 'app_tasks', 'app_handover', 'app_tech_check', 'app_iot_configurator',
];
const DRIVER = ['planner_tab', 'view_equipment', 'view_contract', 'view_site', 'app_tab', 'app_tasks', 'app_handover', 'app_tech_check'];
const DISPATCH = [
  ...DRIVER, 'view_product', 'view_person', 'view_inventory', 'view_client', 'add_contract', 'edit_contract',
  'add_booking', 'edit_booking', 'delete_booking', 'app_equipment_management',
];
const WORKSHOP = [
  'planner_tab', 'view_equipment', 'edit_equipment', 'view_inventory', 'edit_inventory',
  'app_tab', 'app_equipment_management', 'app_tech_check', 'app_iot_configurator',
];
const ACCOUNTING = ['planner_tab', 'view_product', 'view_price_list', 'view_contract', 'view_client', 'invoice_tab'];

export const seedPlans: Record<PlanId, Access> = {
  basic: { roles: [R('admin', 'Administrator'), R('driver', 'Driver')], grants: { admin: ALL, driver: DRIVER }, hidden: ['invoicing', 'k:app_iot_configurator'] },
  pro: {
    roles: [R('admin', 'Administrator'), R('dispatcher', 'Dispatcher'), R('driver', 'Driver'), R('workshop', 'Workshop')],
    grants: { admin: ALL, dispatcher: DISPATCH, driver: DRIVER, workshop: WORKSHOP }, hidden: ['invoicing'],
  },
  enterprise: {
    roles: [R('admin', 'Administrator'), R('dispatcher', 'Dispatcher'), R('driver', 'Driver'), R('workshop', 'Workshop'), R('accounting', 'Accounting')],
    grants: { admin: ALL, dispatcher: DISPATCH, driver: DRIVER, workshop: WORKSHOP, accounting: ACCOUNTING }, hidden: [],
  },
};
export const seedOrg: Org = { name: 'Neue Bau GmbH', plan: null, roles: [], grants: {}, hidden: [] };

const sameSet = (a: string[] = [], b: string[] = []) => a.length === b.length && a.every((k) => b.includes(k));

/** The organization on a new plan, and a sentence saying what happened. */
export function applyPlan(o: Org, id: PlanId, all: Record<PlanId, Access>, tree: Node[]): { org: Org; text: string } {
  const to = all[id];
  const from = o.plan ? all[o.plan] : null;
  const hidden = tree.flatMap(idsOf).filter((n) => {
    const was = from ? from.hidden.includes(n) : false;
    const now = o.hidden.includes(n);
    return now === was ? to.hidden.includes(n) : now;
  });
  const roles = [...o.roles];
  const grants = { ...o.grants };
  let added = 0;
  let kept = 0;
  for (const r of to.roles) {
    if (!roles.some((x) => x.id === r.id)) {
      roles.push({ ...r });
      grants[r.id] = [...(to.grants[r.id] ?? [])];
      added += 1;
      continue;
    }
    const was = from?.roles.some((x) => x.id === r.id) ? from.grants[r.id] : null;
    if (was && sameSet(grants[r.id], was)) grants[r.id] = [...(to.grants[r.id] ?? [])];
    else kept += 1;
  }
  const what = added ? `${added} ${added === 1 ? 'role' : 'roles'} added` : 'No roles added';
  const keep = kept ? `, ${kept} changed ${kept === 1 ? 'role keeps its' : 'roles keep their'} changes` : '';
  return { org: { ...o, plan: id, roles, grants, hidden }, text: `${o.name} is on ${planName(id)}. ${what}${keep}.` };
}

const PLANS = 'sam-plans-v2';
const ORG = 'sam-org-v2';
// `?reset` starts the demo again (the structure's own reset strips the parameter when it loads).
if (new URLSearchParams(window.location.search).has('reset')) [PLANS, ORG].forEach((k) => localStorage.removeItem(k));
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export const loadPlans = () => read(PLANS, seedPlans);
export const savePlans = (p: Record<PlanId, Access>) => localStorage.setItem(PLANS, JSON.stringify(p));
export const loadOrg = () => read(ORG, seedOrg);
export const saveOrg = (o: Org) => localStorage.setItem(ORG, JSON.stringify(o));
export const loadTree = () => treeOf(loadStructure());

// `?fail=load` and `?fail=save` show the page's error states once, as the backend could answer them.
let fail = new URLSearchParams(window.location.search).get('fail');
export function failOnce(kind: 'load' | 'save'): boolean {
  if (fail !== kind) return false;
  fail = null;
  return true;
}
