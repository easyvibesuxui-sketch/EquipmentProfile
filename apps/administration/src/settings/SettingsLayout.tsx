import { useEffect, useRef, type ReactNode } from 'react';
import { MaskIcon } from '@sam/shared';
import organizationIcon from './icons/organization.svg';
import usersIcon from './icons/users.svg';
import resourcesIcon from './icons/resources.svg';
import equipmentProfileIcon from './icons/equipment-profile.svg';
import workflowsIcon from './icons/workflows.svg';
import securityIcon from './icons/security.svg';
import automationsIcon from './icons/automations.svg';
import notificationsIcon from './icons/notifications.svg';
import './Settings.css';

export type SettingsSection =
  | 'organization' | 'users' | 'resources' | 'equipment-profile' | 'workflows' | 'security' | 'automations' | 'notifications';

interface Item { id: SettingsSection; label: string; icon: string; beta?: boolean }

/**
 * Figma "Settings Navigation" (SAM Design, Administration page): the items and icons of the Security screen
 * (18267:77175), with Equipment Profile as its own item after Resources (its icon is Syn's "equipment").
 */
const items: Item[] = [
  { id: 'organization', label: 'Organization', icon: organizationIcon },
  { id: 'users', label: 'User Management', icon: usersIcon, beta: true },
  { id: 'resources', label: 'Resources', icon: resourcesIcon },
  { id: 'equipment-profile', label: 'Equipment Profile', icon: equipmentProfileIcon },
  { id: 'workflows', label: 'Workflows', icon: workflowsIcon },
  { id: 'security', label: 'Security', icon: securityIcon },
  { id: 'automations', label: 'Automations', icon: automationsIcon },
];
const notifications: Item = { id: 'notifications', label: 'Notification Center', icon: notificationsIcon };

function NavItem({ item, current, onSelect }: { item: Item; current: boolean; onSelect: (id: SettingsSection) => void }) {
  return (
    <li>
      <a
        href={`#${item.id}`}
        className="ad-nav__item"
        aria-current={current ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); onSelect(item.id); }}
      >
        <MaskIcon src={item.icon} size={24} className="ad-nav__icon" />
        <span className="ad-nav__label syn-title-text">{item.label}</span>
        {item.beta && <span className="ad-nav__badge">Beta</span>}
      </a>
    </li>
  );
}

/** Figma "Main Container": the 320px Settings navigation, then the content (white, 12px corners). */
export function SettingsLayout({ section, onSelect, children }: { section: SettingsSection; onSelect: (id: SettingsSection) => void; children: ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  // On a phone the navigation is a row that scrolls sideways: keep the current item in view.
  useEffect(() => {
    const box = nav.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !box || box.scrollWidth <= box.clientWidth) return;
    const left = el.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    box.scrollLeft = left - (box.clientWidth - el.offsetWidth) / 2;
  }, [section]);
  return (
    <div className="ad-settings">
      <nav ref={nav} className="ad-nav" aria-label="Settings">
        <ul className="ad-nav__list">
          {items.map((item) => <NavItem key={item.id} item={item} current={item.id === section} onSelect={onSelect} />)}
        </ul>
        <ul className="ad-nav__list ad-nav__list--end">
          <NavItem item={notifications} current={section === 'notifications'} onSelect={onSelect} />
        </ul>
      </nav>
      <div className="ad-settings__content">{children}</div>
    </div>
  );
}

export const sectionLabel = (id: SettingsSection) => (id === 'notifications' ? notifications : items.find((i) => i.id === id)!).label;
