import { useEffect, useState } from 'react';
import { AppShell } from '@sam/shared';
import { SettingsLayout, sectionLabel, type SettingsSection } from './settings/SettingsLayout';
import { ResourcesSettings } from './settings/ResourcesSettings';

const sections: SettingsSection[] = ['organization', 'users', 'resources', 'workflows', 'security', 'automations', 'notifications'];

/** Links from before Equipment Profile moved under Resources (`#equipment-profile/…`) still open it. */
if (/^#equipment-profile(\/|$)/.test(window.location.hash)) {
  window.history.replaceState(null, '', `#resources/${window.location.hash.slice(1)}`);
}

const fromHash = (): SettingsSection => {
  const h = window.location.hash.slice(1).split('/')[0] as SettingsSection;
  return sections.includes(h) ? h : 'resources';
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
          {section === 'resources' ? <ResourcesSettings /> : (
            <div className="ad-placeholder">
              <p className="ad-placeholder__title syn-title-text">{sectionLabel(section)}</p>
              <p className="ad-placeholder__text">This section is not part of the prototype.</p>
              <a className="syn-button syn-button--secondary syn-button--sm" href="#resources/equipment-profile">Go to Equipment Profile</a>
            </div>
          )}
        </SettingsLayout>
      </AppShell>
    </div>
  );
}
