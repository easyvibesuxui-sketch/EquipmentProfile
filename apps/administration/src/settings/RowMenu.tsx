import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon, IconButton, type IconName } from '@syn/design-system';

export interface RowMenuItem { label: string; icon?: IconName; onSelect: () => void; tone?: 'danger' }

/**
 * Figma Settings tables: the "…" button at the end of a row (Syn IconButton, outline) and its menu. Syn has no menu
 * yet, so this one is app-level (it could move to Syn later): arrow keys move, Esc closes and returns focus to "…".
 */
export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const trigger = () => wrap.current?.querySelector<HTMLButtonElement>('.ad-menu__trigger');
  const close = (refocus: boolean) => { setOpen(false); if (refocus) trigger()?.focus(); };

  useEffect(() => {
    if (!open) return undefined;
    list.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const outside = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const all = [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      all[(at + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); all[e.key === 'Home' ? 0 : all.length - 1]?.focus(); }
  };

  return (
    <span ref={wrap} className="ad-menu" onClick={(e) => e.stopPropagation()}>
      <IconButton
        icon="dotshorizontal" label={label} size="sm" variant="outline" className="ad-menu__trigger"
        aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <ul id={id} role="menu" aria-label={label} ref={list} className="ad-menu__list" onKeyDown={onKey}>
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button" role="menuitem" tabIndex={-1}
                className={item.tone === 'danger' ? 'ad-menu__item is-danger' : 'ad-menu__item'}
                onClick={() => { close(true); item.onSelect(); }}
              >
                {item.icon && <Icon name={item.icon} size={16} />}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
