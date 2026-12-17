import { roleById, type Scope } from './data';

/**
 * Where Settings → Equipment Profile is, in the address. Back and Forward move between its two views:
 * - `#equipment-profile`           Overview by role
 * - `#equipment-profile/widgets`   Widgets by role
 * A role is edited in the Manage Widgets drawer over the list, so it has no page of its own. An older link to a
 * role (`#equipment-profile/<role>`, `…/<role>/edit`, `organization` for the default) opens the list with that
 * role's drawer.
 */
export type ListTab = 'roles' | 'widgets';
export interface Route { tab: ListTab }

export const SECTION = 'equipment-profile';
const ORG = 'organization';

export function parseRoute(hash = window.location.hash): Route {
  const [section, id] = hash.replace(/^#/, '').split('/');
  return { tab: section === SECTION && id === 'widgets' ? 'widgets' : 'roles' };
}

/** The role an older link points at, if any: `undefined` for none, `null` for the organization default. */
export function linkedScope(hash = window.location.hash): Scope | undefined {
  const [section, id] = hash.replace(/^#/, '').split('/');
  if (section !== SECTION || !id || id === 'widgets') return undefined;
  if (id === ORG) return null;
  return roleById.has(id) ? id : undefined;
}

export const hrefOf = (r: Route) => (r.tab === 'widgets' ? `#${SECTION}/widgets` : `#${SECTION}`);

/** The address is this section's. */
export const isSectionHash = (hash = window.location.hash) => hash === `#${SECTION}` || hash.startsWith(`#${SECTION}/`);
