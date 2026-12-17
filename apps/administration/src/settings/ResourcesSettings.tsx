import { useEffect, useState } from 'react';
import { SettingsTabs } from './SettingsTabs';

type ResourceTab = 'categories' | 'qualifications' | 'transportation';

/** Figma Settings → Resources: its tabs across the top. None is part of this prototype; Equipment Profile has its own item. */
const tabs: Array<{ id: ResourceTab; label: string }> = [
  { id: 'categories', label: 'Equipment Categories' },
  { id: 'qualifications', label: 'Personnel qualifications' },
  { id: 'transportation', label: 'Transportation' },
];

/** `#resources/<tab>`; `#resources` alone opens the first tab. */
const tabOf = (): ResourceTab => {
  const id = window.location.hash.slice(1).split('/')[1] as ResourceTab;
  return tabs.some((t) => t.id === id) ? id : 'categories';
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
      <div className="ad-placeholder">
        <p className="ad-placeholder__title syn-title-text">{tabs.find((t) => t.id === tab)!.label}</p>
        <p className="ad-placeholder__text">This tab is not part of the prototype.</p>
        <a className="syn-button syn-button--secondary syn-button--sm" href="#equipment-profile">Go to Equipment Profile</a>
      </div>
    </div>
  );
}
