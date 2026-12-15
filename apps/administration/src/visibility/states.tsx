import { ColorDot, Icon } from '@syn/design-system';
import { visibilityById, type Visibility } from './data';

/** Each state's colour: Visible by default Mantis green, Optional Dodger Blue, Unavailable grey. */
export const stateColor: Record<Visibility, string> = {
  default: 'var(--syn-status-success)',
  optional: 'var(--syn-status-info)',
  unavailable: 'var(--syn-action-disabled)',
};

/** A state as the owner's status chip draws it: a 24px pill with a Silver Chalice border, a ringed dot and its name. */
export function StateValue({ value, short }: { value: Visibility; short?: boolean }) {
  const v = visibilityById.get(value)!;
  return (
    <span className="ad-state">
      <ColorDot color={stateColor[value]} variant="ring" size={16} />
      {short ? v.short : v.label}
    </span>
  );
}

/** Set differently from the organization default: an edited icon, never colour alone. */
export function DiffMark({ label = 'Differs from the organization default' }: { label?: string }) {
  return <span className="ad-diffmark" title={label}><Icon name="edit" size={16} title={label} /></span>;
}

/** Where a role's Overview comes from, as an icon and a word: the default layout, or the role's own edited one. */
export function SourceValue({ own, children }: { own: boolean; children: string }) {
  return (
    <span className={own ? 'ad-source is-own' : 'ad-source'}>
      <Icon name={own ? 'edit' : 'template'} size={16} />
      {children}
    </span>
  );
}
