import { roleById, type Scope } from './data';

/**
 * Where Settings → Equipment Profile is, in the address: `#equipment-profile`, the Overviews by role. A role is
 * edited in the Manage Widgets drawer over the list, so it has no page of its own. An older link to a role
 * (`#equipment-profile/<role>`, `…/<role>/edit`, `organization` for the default) opens the list with that role's
 * drawer; any other older sub-address (such as `…/widgets`) opens the list.
 */
export const SECTION = 'equipment-profile';
export const LIST_HREF = `#${SECTION}`;
const ORG = 'organization';

/** The role an older link points at, if any: `undefined` for none, `null` for the organization default. */
export function linkedScope(hash = window.location.hash): Scope | undefined {
  const [section, id] = hash.replace(/^#/, '').split('/');
  if (section !== SECTION || !id) return undefined;
  if (id === ORG) return null;
  return roleById.has(id) ? id : undefined;
}

/** The address is this section's. */
export const isSectionHash = (hash = window.location.hash) => hash === LIST_HREF || hash.startsWith(`#${SECTION}/`);

/** The address is an older sub-address of this section, to be replaced by the list's. */
export const isOlderLink = (hash = window.location.hash) => hash.startsWith(`#${SECTION}/`);
