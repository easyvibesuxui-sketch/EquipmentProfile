import { Icon, type IconName } from '@syn/design-system';
import type { Visibility } from './data';

/** Each state's colour: Show Mantis green, Don’t show Dodger Blue, No permission grey. */
export const stateColor: Record<Visibility, string> = {
  default: 'var(--syn-status-success)',
  optional: 'var(--syn-status-info)',
  unavailable: 'var(--syn-action-disabled)',
};

/** An outline icon on a small filled grey (Cultured) circle: a badge that marks, not a button that acts. */
export function IconBadge({ name }: { name: IconName }) {
  return <span className="ad-iconbadge" aria-hidden><Icon name={name} size={12} /></span>;
}
