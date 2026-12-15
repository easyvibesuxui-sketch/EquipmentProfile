import { ColorDot, Icon, Tooltip, type IconName } from '@syn/design-system';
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
export function IconBadge({ name }: { name: IconName }) {
  return <span className="ad-iconbadge" aria-hidden><Icon name={name} size={14} /></span>;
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
        <Icon name="edit" size={14} />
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
