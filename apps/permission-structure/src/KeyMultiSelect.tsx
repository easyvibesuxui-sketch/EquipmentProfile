import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from './ui';
import { KeyLabel } from './KeyLabel';

interface Props {
  label: string;
  /** Backend keys to choose from. */
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  hint?: string;
}

/**
 * A dropdown that takes several keys: the super admin field with a list that stays open while choosing and a check
 * per chosen key.
 */
export function KeyMultiSelect({ label, options, value, onChange, placeholder = 'None', hint }: Props) {
  const baseId = `ps-multi-${useId()}`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  useEffect(() => {
    if (open) listRef.current?.querySelector(`#${CSS.escape(`${baseId}-opt-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, baseId]);

  const toggle = (key: string) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); setOpen(true); setActive(0); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) toggle(options[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
  };

  const shown = value.length ? value.join(', ') : placeholder;
  return (
    <div ref={root} className={['sa-field', 'ps-multi', open && 'is-open'].filter(Boolean).join(' ')}>
      <span id={`${baseId}-label`} className="sa-field__label">{label}</span>
      <div className="ps-multi__anchor">
        <button
          id={baseId}
          type="button"
          role="combobox"
          className="sa-input ps-multi__trigger"
          aria-labelledby={`${baseId}-label ${baseId}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${baseId}-list`}
          aria-activedescendant={open ? `${baseId}-opt-${active}` : undefined}
          aria-describedby={hint ? `${baseId}-hint` : undefined}
          onClick={() => setOpen(!open)}
          onKeyDown={onKeyDown}
        >
          <span className={['ps-multi__value', !value.length && 'is-placeholder'].filter(Boolean).join(' ')}>
              {value.length > 1 ? `${value.length} keys: ${shown}` : shown}
          </span>
          <Icon name="down" size={16} className="ps-multi__chevron" />
        </button>
        {open && (
          <ul ref={listRef} id={`${baseId}-list`} role="listbox" aria-multiselectable="true" aria-labelledby={`${baseId}-label`} className="ps-multi__list">
            {options.length === 0 && <li className="ps-multi__empty">No keys to choose from</li>}
            {options.map((key, i) => (
              <li
                key={key}
                id={`${baseId}-opt-${i}`}
                role="option"
                aria-selected={value.includes(key)}
                className={['ps-multi__option', i === active && 'is-active'].filter(Boolean).join(' ')}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggle(key)}
              >
                <KeyLabel k={key} />
                {value.includes(key) && <Icon name="check" size={16} />}
              </li>
            ))}
          </ul>
        )}
      </div>
      {hint && <p id={`${baseId}-hint`} className="sa-field__hint">{hint}</p>}
    </div>
  );
}
