import { useRef, type KeyboardEvent } from 'react';
import { visibilities, type Visibility } from './data';

/** The state's colour dot: Visible green, Optional blue, Unavailable grey. */
export function StateDot({ value }: { value: Visibility }) {
  return <span aria-hidden className={`ad-dot ad-dot--${value}`} />;
}

/**
 * The three visibility states as one choice: Syn's segmented pill look (Cultured track, the chosen pill Eerie Black)
 * with radio semantics, since this sets a value rather than switching views. Left and Right arrows move the choice.
 * Could move to Syn later as a "segmented choice".
 */
export function VisibilityControl({ value, onChange, label, labelledBy }: {
  value: Visibility;
  onChange: (v: Visibility) => void;
  /** Accessible name when no labelledBy is given. */
  label?: string;
  labelledBy?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + visibilities.length) % visibilities.length;
    onChange(visibilities[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} className="ad-choice">
      {visibilities.map((v, i) => (
        <button
          key={v.id}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={v.id === value}
          tabIndex={v.id === value ? 0 : -1}
          className="ad-choice__option"
          aria-label={v.label}
          title={v.meaning}
          onClick={() => onChange(v.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          <StateDot value={v.id} />
          <span className="ad-choice__long" aria-hidden>{v.label}</span>
          <span className="ad-choice__short" aria-hidden>{v.short}</span>
        </button>
      ))}
    </div>
  );
}
