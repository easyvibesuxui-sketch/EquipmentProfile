import { ColorDot } from '@syn/design-system';
import { visibilityById, type Visibility } from './data';

/** Each state's colour: Visible by default Mantis green, Optional Dodger Blue, Unavailable grey. */
export const stateColor: Record<Visibility, string> = {
  default: 'var(--syn-status-success)',
  optional: 'var(--syn-status-info)',
  unavailable: 'var(--syn-action-disabled)',
};

/** A state as the Figma tables write a value: a coloured dot and its name. */
export function StateValue({ value, short }: { value: Visibility; short?: boolean }) {
  const v = visibilityById.get(value)!;
  return (
    <span className="ad-value">
      <ColorDot color={stateColor[value]} variant="plain" size={8} />
      {short ? v.short : v.label}
    </span>
  );
}
