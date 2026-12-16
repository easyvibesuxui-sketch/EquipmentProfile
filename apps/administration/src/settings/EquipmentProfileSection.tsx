import { EquipmentProfileSettings } from '../visibility/EquipmentProfileSettings';

/**
 * Settings → Equipment Profile. A section without tabs: Figma's tab row (Settings templates, 7966:19008) then
 * carries the page label instead ("If there is no tab instead of tab must be page label").
 */
export function EquipmentProfileSection() {
  return (
    <div className="ad-section">
      <div className="ad-tabs ad-tabs--label">
        <h1 className="ad-tabs__label syn-title-text">Equipment Profile</h1>
      </div>
      <EquipmentProfileSettings />
    </div>
  );
}
