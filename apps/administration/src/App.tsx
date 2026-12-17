import { useEffect, useState } from 'react';
import { AppShell } from '@sam/shared';
import { SettingsLayout, sectionLabel, type SettingsSection } from './settings/SettingsLayout';
import { ResourcesSettings } from './settings/ResourcesSettings';
import { EquipmentProfileSection } from './settings/EquipmentProfileSection';

const sections: SettingsSection[] = ['organization', 'users', 'resources', 'equipment-profile', 'workflows', 'security', 'automations', 'notifications'];

/** Links from when Equipment Profile was a tab of Resources (`#resources/equipment-profile/…`) still open it. */
const redirectOldLink = () => {
  if (!/^#resources\/equipment-profile(\/|$)/.test(window.location.hash)) return false;
  window.location.replace(`#${window.location.hash.slice('#resources/'.length)}`);
  return true;
};
redirectOldLink();

const fromHash = (): SettingsSection => {
  const h = window.location.hash.slice(1).split('/')[0] as SettingsSection;
  return sections.includes(h) ? h : 'equipment-profile';
};

/** SAM Settings (Administration): the shell with Settings current, the Settings navigation, and the section. */
export function App() {
  const [section, setSection] = useState<SettingsSection>(fromHash);
  useEffect(() => {
    const onHash = () => { if (!redirectOldLink()) setSection(fromHash()); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const select = (id: SettingsSection) => { window.location.hash = id; setSection(id); };

  return (
    <div className="ad-app">
      <AppShell module="Settings" current="settings">
        <SettingsLayout section={section} onSelect={select}>
          {section === 'equipment-profile' ? <EquipmentProfileSection /> : section === 'resources' ? <ResourcesSettings /> : (
            <div className="ad-placeholder">
              <p className="ad-placeholder__title syn-title-text">{sectionLabel(section)}</p>
              <p className="ad-placeholder__text">This section is not part of the prototype.</p>
              <a className="syn-button syn-button--secondary syn-button--sm" href="#equipment-profile">Go to Equipment Profile</a>
            </div>
          )}
        </SettingsLayout>
      </AppShell>
    </div>
  );
}
