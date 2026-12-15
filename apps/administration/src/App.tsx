import { useEffect, useState } from 'react';
import { Button } from '@syn/design-system';
import { AppShell } from '@sam/shared';
import { SettingsLayout, sectionLabel, type SettingsSection } from './settings/SettingsLayout';
import { EquipmentProfileSettings } from './visibility/EquipmentProfileSettings';

const sections: SettingsSection[] = ['organization', 'users', 'resources', 'workflows', 'security', 'automations', 'equipment-profile', 'notifications'];
const fromHash = (): SettingsSection => {
  const h = window.location.hash.slice(1).split('/')[0] as SettingsSection;
  return sections.includes(h) ? h : 'equipment-profile';
};

/** SAM Settings (Administration): the shell with Settings current, the Settings navigation, and the section. */
export function App() {
  const [section, setSection] = useState<SettingsSection>(fromHash);
  useEffect(() => {
    const onHash = () => setSection(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const select = (id: SettingsSection) => { window.location.hash = id; setSection(id); };

  return (
    <div className="ad-app">
      <AppShell module="Settings" current="settings">
        <SettingsLayout section={section} onSelect={select}>
          {section === 'equipment-profile' ? <EquipmentProfileSettings /> : (
            <div className="ad-placeholder">
              <p className="ad-placeholder__title syn-title-text">{sectionLabel(section)}</p>
              <p className="ad-placeholder__text">This section is not part of the prototype.</p>
              <Button variant="secondary" size="sm" onClick={() => select('equipment-profile')}>Go to Equipment Profile</Button>
            </div>
          )}
        </SettingsLayout>
      </AppShell>
    </div>
  );
}
