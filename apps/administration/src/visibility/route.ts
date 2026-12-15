import { roleById, type Scope } from './data';

/**
 * Where Settings → Equipment Profile is, in the address: `#equipment-profile` is the list of roles,
 * `#equipment-profile/<role>` a role's widgets and `#equipment-profile/<role>/preview` its preview
 * (`organization` stands for the organization default). Back and Forward move between them.
 */
export type DetailTab = 'widgets' | 'preview';
/** `scope` undefined = the list; null = the organization default; else a role id. */
export interface Route { scope: Scope | undefined; tab: DetailTab }

const SECTION = 'equipment-profile';
const ORG = 'organization';

export const listRoute: Route = { scope: undefined, tab: 'widgets' };

export function parseRoute(hash = window.location.hash): Route {
  const [section, id, tab] = hash.replace(/^#/, '').split('/');
  if (section !== SECTION || !id || (id !== ORG && !roleById.has(id))) return listRoute;
  return { scope: id === ORG ? null : id, tab: tab === 'preview' ? 'preview' : 'widgets' };
}

export const hrefOf = (r: Route) => (r.scope === undefined
  ? `#${SECTION}`
  : `#${SECTION}/${r.scope ?? ORG}${r.tab === 'preview' ? '/preview' : ''}`);
