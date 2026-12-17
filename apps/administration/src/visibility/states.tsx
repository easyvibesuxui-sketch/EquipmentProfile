import { ColorDot, Icon, Tooltip, type IconName } from '@syn/design-system';
import { visibilityById, type Visibility } from './data';

/** Each state's colour: Shown Mantis green, Not shown Dodger Blue, No permission grey. */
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

/** An outline icon on a small filled grey (Cultured) circle: a badge that marks, not a button that acts. */
export function IconBadge({ name }: { name: IconName }) {
  return <span className="ad-iconbadge" aria-hidden><Icon name={name} size={12} /></span>;
}

/**
 * Set differently from the organization default: the edit badge, never colour alone. In a table it can be hovered
 * or focused, and its tooltip says what it means and what the default is.
 */
export function DiffMark({ orgDefault }: { orgDefault: Visibility }) {
  const text = `Differs from the organization default (${visibilityById.get(orgDefault)!.short})`;
  return (
    <Tooltip content={<>Differs from the organization default<br />Organization default: {visibilityById.get(orgDefault)!.short}</>} className="ad-diffmark">
      <span className="ad-iconbadge is-interactive" tabIndex={0} role="img" aria-label={text}>
        <Icon name="edit" size={12} />
      </span>
    </Tooltip>
  );
}

/** A role with no Overview of its own: an info icon in its column head; its tooltip says it follows the default. */
export function FollowsDefaultMark({ role }: { role: string }) {
  return (
    <Tooltip content={<>Follows the organization default<br />{role} has no Overview of its own</>} className="ad-diffmark ad-infomark">
      <span className="ad-infomark__icon" tabIndex={0} role="img" aria-label={`${role} follows the organization default`}>
        <Icon name="info-circle" size={16} />
      </span>
    </Tooltip>
  );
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
