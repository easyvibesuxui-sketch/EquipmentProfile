import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, TextField } from '@syn/design-system';
import type { BglSpec } from './data';
import './fields.css';

/* Equipment form fields shared by the SAM apps: the Equipment Profile edit drawers and the Add Equipment flow. */

/** A field with its grey caption above (Figma: "Brand of your equipment" over the field). */
export function Captioned({ caption, children, className }: { caption: string; children: ReactNode; className?: string }) {
  return (
    <div className={className ? `ep-specd__field ${className}` : 'ep-specd__field'}>
      <span className="ep-specd__caption">{caption}</span>
      {children}
    </div>
  );
}

const YEARS_PER_PAGE = 12;
/** Production year: the year with the calendar icon; it opens a grid of years (Syn "Years"), twelve a page. */
export function YearField({ label, value, onChange, disabled, required = true }: {
  label: string; value: string | null; onChange: (y: string) => void; disabled?: boolean; required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const thisYear = new Date().getFullYear();
  const [last, setLast] = useState(thisYear);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    const v = Number(value) || thisYear;
    setLast(Math.min(thisYear, v + 5));
    requestAnimationFrame(() => root.current?.querySelector<HTMLButtonElement>('.ep-year__opt[aria-pressed="true"], .ep-year__opt')?.focus());
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => last - YEARS_PER_PAGE + 1 + i);
  return (
    <div ref={root} className="ep-year" onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); e.preventDefault(); setOpen(false); } }}>
      <button type="button" className="ep-year__field" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="ep-year__text">
          <span className="ep-year__label">{label}{required && <> <span className="ep-form-section__req">*</span></>}</span>
          <span className="ep-year__value">{value ?? (disabled ? 'Unknown' : 'Select year')}</span>
        </span>
        <Icon name="calendar" size={16} />
      </button>
      {open && (
        <div className="ep-year__panel" role="dialog" aria-label="Choose a year">
          <div className="ep-date__head">
            <button type="button" className="ep-date__nav" aria-label="Earlier years" onClick={() => setLast((l) => l - YEARS_PER_PAGE)}><Icon name="back" size={16} /></button>
            <span className="ep-date__title">{years[0]} – {years[years.length - 1]}</span>
            <button type="button" className="ep-date__nav" aria-label="Later years" disabled={last >= thisYear} onClick={() => setLast((l) => Math.min(thisYear, l + YEARS_PER_PAGE))}><Icon name="next" size={16} /></button>
          </div>
          <div className="ep-year__grid">
            {years.map((y) => (
              <button
                key={y} type="button" className="ep-year__opt" aria-pressed={String(y) === value}
                onClick={() => { onChange(String(y)); setOpen(false); }}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export const isNumber = (v: string) => v.trim() !== '' && !Number.isNaN(Number(v.replace(',', '.')));
export const stepValue = (v: string, step: number) => {
  const n = Number(v.replace(',', '.')) + step;
  return String(Math.max(0, Math.round(n * 100) / 100));
};

/** A number with its label inside, an optional unit and the up / down arrows on the right (Figma field "Weight 160"). */
export function NumberField({ label, value, onChange, unit, hideLabel, className, floatingLabel }: {
  label: string; value: string; onChange: (v: string) => void; unit?: string; hideLabel?: boolean; className?: string;
  /** Syn's floating label (the label is the placeholder until there is a value) instead of the fixed one. */
  floatingLabel?: boolean;
}) {
  const steppable = isNumber(value);
  return (
    <TextField
      label={label} hideLabel={hideLabel} persistentLabel={!hideLabel && !floatingLabel} size="sm" value={value} inputMode="decimal"
      className={className ? `ep-num ${className}` : 'ep-num'}
      onChange={(e) => onChange(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (!steppable || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault();
        onChange(stepValue(value, e.key === 'ArrowUp' ? 1 : -1));
      }}
      suffix={unit ? <span className="ep-num__unit">{unit}</span> : undefined}
      endAdornment={(
        <span className="ep-num__steps">
          <button type="button" tabIndex={-1} aria-label={`Increase ${label}`} disabled={!steppable} onClick={() => onChange(stepValue(value, 1))}><Icon name="up" size={12} /></button>
          <button type="button" tabIndex={-1} aria-label={`Decrease ${label}`} disabled={!steppable} onClick={() => onChange(stepValue(value, -1))}><Icon name="down" size={12} /></button>
        </span>
      )}
    />
  );
}

/** BGL lines: EDV-Kurzbezeichnung, Langtext (on Cultured) and Standard, each label beside its value. */
export function BglSpecList({ specs, compact }: { specs: BglSpec[]; compact?: boolean }) {
  return (
    <ul className={compact ? 'ep-bgl-list is-compact' : 'ep-bgl-list'}>
      {specs.map((s, i) => (
        <li key={i} className="ep-bgl-list__row">
          <span className="ep-bgl-list__cell"><span className="ep-bgl-list__key">EDV-Kurzbezeichnung</span><span className="ep-bgl-list__val">{s.short}</span></span>
          <span className="ep-bgl-list__cell is-band"><span className="ep-bgl-list__key">Langtext</span><span className="ep-bgl-list__val">{s.long}</span></span>
          <span className="ep-bgl-list__cell"><span className="ep-bgl-list__key">Standard</span><span className="ep-bgl-list__val" title={s.standard}>{s.standard}</span></span>
        </li>
      ))}
    </ul>
  );
}

/** Listing preview: the picture, then Title, Category, Manufacturer ∘ Model and Year; unset ones show their name. */
export function ListingPreview({ title, category, manufacturer, model, year, image, yearPlaceholder = 'Indicate Year' }: {
  title: string; category: string; manufacturer: string | null; model: string | null; year: string | null;
  /** A picture (URL); without one the Syn "image" icon shows. */
  image?: string; yearPlaceholder?: string;
}) {
  return (
    <div className="ep-specd__preview" aria-label="Listing preview">
      <span className={image ? 'ep-specd__preview-img has-image' : 'ep-specd__preview-img'}>
        {image ? <img src={image} alt="" /> : <Icon name="image" size={56} />}
      </span>
      <div className="ep-specd__preview-text">
        <span className={title ? 'is-set ep-specd__preview-title' : 'ep-specd__preview-title'}>{title || 'Title'}</span>
        <span className={category ? 'is-set' : undefined}>{category || 'Category'}</span>
        <span className="ep-specd__preview-pair">
          <span className={manufacturer ? 'is-set' : undefined}>{manufacturer || 'Manufacturer'}</span>
          <span className="ep-specd__dot" aria-hidden />
          <span className={model ? 'is-set' : undefined}>{model || 'Model'}</span>
        </span>
        <span className={year ? 'is-set' : undefined}>{year || yearPlaceholder}</span>
      </div>
    </div>
  );
}
