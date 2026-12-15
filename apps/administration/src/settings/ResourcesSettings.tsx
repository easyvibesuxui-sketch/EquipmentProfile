import { useEffect, useState } from 'react';
import { EquipmentProfileSettings } from '../visibility/EquipmentProfileSettings';
import { SettingsTabs } from './SettingsTabs';

type ResourceTab = 'categories' | 'qualifications' | 'transportation' | 'equipment-profile';

/** Figma Settings → Resources: its tabs across the top. Equipment Profile is the one this prototype builds. */
const tabs: Array<{ id: ResourceTab; label: string }> = [
  { id: 'categories', label: 'Equipment Categories' },
  { id: 'qualifications', label: 'Personnel qualifications' },
  { id: 'transportation', label: 'Transportation' },
  { id: 'equipment-profile', label: 'Equipment Profile' },
];

/** `#resources/<tab>/…`; `#resources` alone opens Equipment Profile. */
const tabOf = (): ResourceTab => {
  const id = window.location.hash.slice(1).split('/')[1] as ResourceTab;
  return tabs.some((t) => t.id === id) ? id : 'equipment-profile';
};

export function ResourcesSettings() {
  const [tab, setTab] = useState<ResourceTab>(tabOf);
  useEffect(() => {
    const onHash = () => setTab(tabOf());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="ad-section">
      <SettingsTabs label="Resources" current={tab} items={tabs.map((t) => ({ ...t, href: `#resources/${t.id}` }))} />
      {tab === 'equipment-profile' ? <EquipmentProfileSettings /> : (
        <div className="ad-placeholder">
          <p className="ad-placeholder__title syn-title-text">{tabs.find((t) => t.id === tab)!.label}</p>
          <p className="ad-placeholder__text">This tab is not part of the prototype.</p>
          <a className="syn-button syn-button--secondary syn-button--sm" href="#resources/equipment-profile">Go to Equipment Profile</a>
        </div>
      )}
    </div>
  );
}
