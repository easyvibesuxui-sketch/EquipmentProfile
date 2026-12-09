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

/** Sample grants: one digit per role, in the order above (1 = allowed). RAM has no roles data to read yet. */
const L = (label: string, key: string, grants: string): PermLeaf => ({ label, key, grants });
const G = (label: string, children: PermNode[]): PermGroup => ({ label, children });
const editDelete = (entity: string, edit: string, del: string) => [L('Edit', `edit_${entity}`, edit), L('Delete', `delete_${entity}`, del)];

export const permissionTree: PermGroup[] = [
  G('Clients', [L('View', 'client_tab', '111110'), L('Add', 'add_client', '110010'), ...editDelete('client', '110010', '100000')]),
  G('Contracts', [L('View', 'contract_tab', '110110'), L('Add', 'add_contract', '110010'), ...editDelete('contract', '110000', '100000')]),
  G('Personnel', [L('View', 'persons_tab', '110000'), L('Add', 'add_person', '100000'), ...editDelete('person', '100000', '100000')]),
  G('Sites', [L('View', 'site_tab', '111011'), L('Add', 'add_site', '110010'), ...editDelete('site', '110000', '100000')]),
  G('Planner & Tasks', [
    L('View planner', 'planner_tab', '111011'),
    G('Bookings', [L('Add', 'add_booking', '110000'), ...editDelete('booking', '110000', '100000')]),
    L('Tasks module', 'tasks_module', '111001'),
  ]),
  G('Products', [
    L('View', 'product_tab', '111110'), L('Add', 'add_product', '100000'), ...editDelete('product', '100000', '100000'),
    G('Price lists', [L('Add', 'add_price_list', '100100'), ...editDelete('price_list', '100100', '100000')]),
  ]),
  G('Equipment', [L('View', 'equipment_tab', '111011'), L('Add', 'add_equipment', '101000'), ...editDelete('equipment', '101000', '100000')]),
  G('Inventory', [L('View', 'inventory_tab', '111100'), L('Add', 'add_inventory', '101000'), ...editDelete('inventory', '100000', '100000')]),
  G('Finance & Invoicing', [L('Invoice Ninja', 'access_invoice_ninja', '100100'), L('Invoice Ninja v2', 'access_invoice_ninja_v2', '100100')]),
  G('App access', [
    L('Login RAM Mobile', 'login_ram_mobile', '111011'), L('Handover', 'access_handover', '111001'),
    L('Tech Check', 'access_tech_check', '101000'), L('IoT Configurator', 'iot_configurator', '101000'),
    L('Equipment Management', 'equipment_management', '111000'),
  ]),
  G('Administration', [
    L('View', 'administration_tab', '100000'),
    G('Users', [L('View', 'module.users.view', '100000'), L('Edit', 'user.update', '100000'), L('Delete', 'user.delete', '100000')]),
    G('Webhooks', [L('Add', 'add_webhook', '100000'), ...editDelete('webhook', '100000', '100000')]),
  ]),
];
