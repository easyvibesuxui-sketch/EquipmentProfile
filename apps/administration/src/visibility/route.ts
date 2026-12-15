import { roleById, type Scope } from './data';

/**
 * Where Settings → Equipment Profile is, in the address. Back and Forward move between these:
 * - `#equipment-profile`               the roles (list tab "Roles")
 * - `#equipment-profile/widgets`       every widget by role (list tab "Widgets")
 * - `#equipment-profile/<role>`        the role's equipment profile, as its users see it
 * - `#equipment-profile/<role>/edit`   the same page in Edit Mode
 * `organization` stands for the organization default.
 */
export type ListTab = 'roles' | 'widgets';
export type Route =
  | { page: 'list'; tab: ListTab }
  | { page: 'role'; scope: Scope; edit: boolean };

const SECTION = 'equipment-profile';
const ORG = 'organization';

export const listRoute: Route = { page: 'list', tab: 'roles' };

export function parseRoute(hash = window.location.hash): Route {
  const [section, id, mode] = hash.replace(/^#/, '').split('/');
  if (section !== SECTION || !id) return listRoute;
  if (id === 'widgets') return { page: 'list', tab: 'widgets' };
  if (id !== ORG && !roleById.has(id)) return listRoute;
  return { page: 'role', scope: id === ORG ? null : id, edit: mode === 'edit' };
}

export function hrefOf(r: Route) {
  if (r.page === 'list') return r.tab === 'widgets' ? `#${SECTION}/widgets` : `#${SECTION}`;
  return `#${SECTION}/${r.scope ?? ORG}${r.edit ? '/edit' : ''}`;
}
