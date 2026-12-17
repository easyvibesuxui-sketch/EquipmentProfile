import type { ReactNode } from 'react';

export type SuperAdminPage = 'organizations' | 'structure' | 'plans';

/** The super admin menu, in its order. Only the pages built here are links; the rest are shown as they are. */
const MENU: Array<{ label: string; page?: SuperAdminPage }> = [
  { label: 'Technical Checklist' },
  { label: 'App versions' },
  { label: 'Language Control' },
  { label: 'Telematics' },
  { label: 'Organizations', page: 'organizations' },
  { label: 'Users' },
  { label: 'Equipments' },
  { label: 'Permission Structure', page: 'structure' },
  { label: 'Plans', page: 'plans' },
];

/** An organization's tabs in super admin; Roles And Permissions is the one built here. */
const ORG_TABS = ['Basic Info', 'Roles And Permissions', 'Transportation Providers', 'Structure', 'AEMP 2.0', 'Charging', 'Handover Protocols', 'Tech Checks'];

/**
 * Super admin layout: the dark syniotec menu on the left, a white bar with the breadcrumb, an organization's tabs
 * when one is open, and the page on the grey background.
 */
export function Shell({ current, crumb, org, children }: { current: SuperAdminPage; crumb: string; org?: string; children: ReactNode }) {
  return (
    <div className="sa-app">
      <nav className="sa-nav" aria-label="Super admin">
        <div className="sa-nav__logo">syniotec</div>
        <ul className="sa-nav__list">
          {MENU.map((m) => (
            <li key={m.label}>
              {m.page ? (
                <a href={`#${m.page}`} className={m.page === current ? 'sa-nav__item is-current' : 'sa-nav__item'} aria-current={m.page === current ? 'page' : undefined}>{m.label}</a>
              ) : <span className="sa-nav__item is-static">{m.label}</span>}
            </li>
          ))}
        </ul>
      </nav>
      <div className="sa-main">
        <div className="sa-bar">
          <span className={org ? 'sa-crumb' : 'sa-crumb is-current'}>{crumb}</span>
          {org && <><span className="sa-crumb__sep" aria-hidden="true">/</span><span className="sa-crumb is-current">{org}</span></>}
        </div>
        {org && (
          <div className="sa-tabs" role="presentation">
            {ORG_TABS.map((t) => (
              <span key={t} className={t === 'Roles And Permissions' ? 'sa-tab is-current' : 'sa-tab'} aria-current={t === 'Roles And Permissions' ? 'page' : undefined}>{t}</span>
            ))}
          </div>
        )}
        <main className="sa-content">{children}</main>
      </div>
    </div>
  );
}
