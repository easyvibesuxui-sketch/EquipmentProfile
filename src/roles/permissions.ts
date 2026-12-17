/** RAM permission keys grouped by module. Edit and Delete are separate rows (the design). */
export const roles = [
  { id: 'admin', name: 'Administrator', users: 12 },
  { id: 'dispatcher', name: 'Dispatcher', users: 12 },
  { id: 'workshop', name: 'Workshop technician', users: 12 },
  { id: 'accountant', name: 'Accountant', users: 4 },
  { id: 'sales', name: 'Sales', users: 12 },
  { id: 'driver', name: 'Driver', users: 18 },
] as const;

export interface PermLeaf { label: string; key: string; grants: string }
export interface PermGroup { label: string; children: PermNode[] }
export type PermNode = PermLeaf | PermGroup;
export const isGroup = (n: PermNode): n is PermGroup => 'children' in n;

/** Sample grants: one digit per role, in the order above (1 = allowed). They give the module states of the Figma frame. */
const L = (label: string, key: string, grants: string): PermLeaf => ({ label, key, grants });
const G = (label: string, children: PermNode[]): PermGroup => ({ label, children });
const editDelete = (entity: string, edit: string, del: string) => [L('Edit', `edit_${entity}`, edit), L('Delete', `delete_${entity}`, del)];

/** Final RAM structure: modules, each with its permissions. Planner and Invoicing are single permissions without children. */
const crud = (entity: string, view: string, add: string, edit: string, del: string) => [
  L('View', `${entity}_tab`, view), L('Add', `add_${entity}`, add), ...editDelete(entity, edit, del),
];

export const permissionTree: PermNode[] = [
  L('Planner', 'planner_tab', '111001'),
  G('Products', crud('product', '111110', '100000', '100000', '100000')),
  G('Price lists', crud('price_list', '110110', '100100', '100100', '100000')),
  G('Equipment', crud('equipment', '111011', '101000', '101000', '100000')),
  G('Persons', crud('person', '110000', '100000', '100000', '100000')),
  G('Inventory', crud('inventory', '111100', '101000', '100000', '100000')),
  G('Contracts', crud('contract', '110110', '110010', '110000', '100000')),
  G('Bookings', [L('Add', 'add_booking', '110000'), ...editDelete('booking', '110000', '110000')]),
  G('Client', crud('client', '111110', '110010', '110010', '100000')),
  G('Sites', crud('site', '111011', '110010', '110000', '110000')),
  L('Invoicing', 'access_invoicing', '100100'),
  G('Administration', [L('Webhooks', 'webhooks', '100000'), L('Templates', 'template_builder', '100000'), L('Users', 'users', '100000')]),
  G('App', [
    L('Equipment management', 'equipment_management', '111000'), L('Tasks', 'tasks_module', '111001'),
    L('Handover', 'access_handover', '111001'), L('Tech Check', 'access_tech_check', '101000'), L('IoT Configurator', 'iot_configurator', '101000'),
  ]),
];

/** Groups open on load. */
export const initiallyOpen = ['Client', 'App', 'Administration'];
