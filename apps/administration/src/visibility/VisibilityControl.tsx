import { ColorDot, Segmented, StatusBadge, type StatusTone } from '@syn/design-system';
import { visibilities, visibilityById, type Visibility } from './data';

/** Each state's Syn status tone: Visible by default green, Optional blue, Unavailable grey. */
export const stateTone: Record<Visibility, StatusTone> = { default: 'success', optional: 'info', unavailable: 'neutral' };
export const stateColor: Record<Visibility, string> = {
  default: 'var(--syn-status-success)',
  optional: 'var(--syn-status-info)',
  unavailable: 'var(--syn-action-disabled)',
};

/** A state as Syn's StatusBadge (coloured dot and name). */
export function StateBadge({ value, short }: { value: Visibility; short?: boolean }) {
  const v = visibilityById.get(value)!;
  return <StatusBadge tone={stateTone[value]}>{short ? v.short : v.label}</StatusBadge>;
}

/** The three visibility states as Syn's Segmented switcher; `label` names it (the widget). */
export function VisibilityControl({ value, onChange, label, short }: {
  value: Visibility;
  onChange: (v: Visibility) => void;
  label: string;
  /** Short names only ("Visible"), for a table row; the legend above it spells them out. */
  short?: boolean;
}) {
  return (
    <Segmented
      label={label}
      value={value}
      onChange={(v) => onChange(v as Visibility)}
      className="ad-state"
      options={visibilities.map((v) => ({
        value: v.id,
        // The short name replaces the full one on a phone (Visibility.css); the hidden one stays out of the name.
        label: short
          ? <><ColorDot color={stateColor[v.id]} variant="plain" size={8} />{v.short}</>
          : <><ColorDot color={stateColor[v.id]} variant="plain" size={8} /><span className="ad-state__full">{v.label}</span><span className="ad-state__short">{v.short}</span></>,
      }))}
    />
  );
}
