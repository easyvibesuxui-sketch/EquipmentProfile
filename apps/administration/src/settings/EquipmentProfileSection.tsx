import { EquipmentProfileSettings } from '../visibility/EquipmentProfileSettings';

/**
 * Settings → Equipment Profile, on the Administration layout A (Figma Settings templates 7966:17387): the list is the
 * page's only content. A section without tabs: the tab row carries the page label instead ("If there is no tab
 * instead of tab must be page label").
 */
export function EquipmentProfileSection() {
  return (
    <div className="ad-section ad-section--a">
      <div className="ad-tabs ad-tabs--label">
        <h1 className="ad-tabs__label syn-title-text">Equipment profile overview <span className="ad-tabs__label-note">(widget visibility)</span></h1>
      </div>
      <EquipmentProfileSettings />
    </div>
  );
}
