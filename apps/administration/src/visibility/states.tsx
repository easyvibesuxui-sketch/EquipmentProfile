import { ColorDot, Icon, type IconName } from '@syn/design-system';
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

/** An outline icon in a round bordered badge, the way Airbnb sets its icons apart; the same 24px as the state chip. */
export function IconBadge({ name, label }: { name: IconName; label?: string }) {
  return <span className="ad-iconbadge" title={label}><Icon name={name} size={14} title={label} /></span>;
}

/** Set differently from the organization default: the edit badge, never colour alone. */
export function DiffMark({ label = 'Differs from the organization default' }: { label?: string }) {
  return <IconBadge name="edit" label={label} />;
}

/** Where a role's Overview comes from, as an icon and a word: the default layout, or the role's own edited one. */
export function SourceValue({ own, children }: { own: boolean; children: string }) {
  return (
    <span className={own ? 'ad-source is-own' : 'ad-source'}>
      <IconBadge name={own ? 'edit' : 'template'} />
      {children}
    </span>
  );
}
