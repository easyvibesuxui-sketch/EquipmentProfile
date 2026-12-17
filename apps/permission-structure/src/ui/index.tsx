import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import './ui.css';

export { Icon, type IconName } from './icons';
export { Shell } from './Shell';

/*
 * The super admin's own controls, matching the super admin canvas: Roboto, indigo #3f51b5 actions, 32–36px controls,
 * 6px corners. Super admin is a separate surface from SAM, so none of this comes from Syn.
 */

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  iconStart?: IconName;
}
export function Button({ variant = 'primary', size = 'md', iconStart, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={cx('sa-btn', `sa-btn--${variant}`, `sa-btn--${size}`, className)} {...rest}>
      {iconStart && <Icon name={iconStart} size={16} />}
      {children}
    </button>
  );
}

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  label: string;
  size?: 'sm' | 'md';
}
export function IconButton({ icon, label, size = 'md', className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} title={label} className={cx('sa-iconbtn', `sa-iconbtn--${size}`, className)} {...rest}>
      <Icon name={icon} size={size === 'sm' ? 16 : 18} />
    </button>
  );
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  hideLabel?: boolean;
  size?: 'sm' | 'md';
  iconStart?: IconName;
  onClear?: () => void;
  error?: string;
  hint?: string;
}
export function TextField({ label, hideLabel, size = 'md', iconStart, onClear, error, hint, className, id, value, ...rest }: TextFieldProps) {
  const auto = useId();
  const inputId = id ?? `sa-field-${auto}`;
  const msg = error ?? hint;
  return (
    <div className={cx('sa-field', error && 'is-invalid', className)}>
      <label htmlFor={inputId} className={cx('sa-field__label', hideLabel && 'sa-sr')}>{label}</label>
      <div className="sa-field__box">
        {iconStart && <Icon name={iconStart} size={16} className="sa-field__icon" />}
        <input
          id={inputId}
          className={cx('sa-input', `sa-input--${size}`, iconStart && 'has-icon', onClear && 'has-clear')}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={msg ? `${inputId}-msg` : undefined}
          {...rest}
        />
        {onClear && value ? (
          <button type="button" className="sa-field__clear" aria-label={`Clear ${label}`} onClick={onClear}><Icon name="close" size={14} /></button>
        ) : null}
      </div>
      {msg && <p id={`${inputId}-msg`} className={error ? 'sa-field__error' : 'sa-field__hint'}>{msg}</p>}
    </div>
  );
}

export interface SelectProps {
  label: string;
  hideLabel?: boolean;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  iconStart?: IconName;
}
/** A native select in the super admin field look: one choice, keyboard and screen readers as the browser gives them. */
export function Select({ label, hideLabel, options, value, onChange, placeholder, error, hint, iconStart }: SelectProps) {
  const id = `sa-select-${useId()}`;
  const msg = error ?? hint;
  return (
    <div className={cx('sa-field', error && 'is-invalid')}>
      <label htmlFor={id} className={cx('sa-field__label', hideLabel && 'sa-sr')}>{label}</label>
      <div className="sa-field__box">
        {iconStart && <Icon name={iconStart} size={16} className="sa-field__icon" />}
        <select
          id={id}
          className={cx('sa-input', 'sa-select', iconStart && 'has-icon')}
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={msg ? `${id}-msg` : undefined}
        >
          {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Icon name="down" size={16} className="sa-select__chevron" />
      </div>
      {msg && <p id={`${id}-msg`} className={error ? 'sa-field__error' : 'sa-field__hint'}>{msg}</p>}
    </div>
  );
}

/** Open layers, last on top: only the top one answers Esc and keeps Tab inside. */
const layers: object[] = [];

/** Esc closes; focus goes into the layer when it opens and back to what opened it when it closes. */
function useLayer(open: boolean, onClose: () => void, panel: React.RefObject<HTMLElement>) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const me = {};
    layers.push(me);
    const back = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      const el = panel.current;
      if (el && !el.contains(document.activeElement)) (el.querySelector<HTMLElement>('[autofocus], input, select, textarea') ?? el).focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (layers[layers.length - 1] !== me) return;
      if (e.key === 'Escape') { e.preventDefault(); close.current(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex="0"]')).filter((x) => !x.hasAttribute('disabled'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      layers.splice(layers.indexOf(me), 1);
      if (back && document.contains(back)) back.focus();
    };
  }, [open, panel]);
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  footer?: ReactNode;
  width?: number;
  className?: string;
  children?: ReactNode;
}
/** The right-side panel: 440px by default, a scrim behind, header with ×, footer with the actions. */
export function Drawer({ open, onClose, title, footer, width = 440, className, children }: DrawerProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = `sa-drawer-${useId()}`;
  useLayer(open, onClose, panel);
  if (!open) return null;
  return (
    <div className="sa-layer">
      <div className="sa-scrim" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={cx('sa-drawer', className)} style={{ width }}>
        <div className="sa-drawer__head">
          <h2 id={titleId} className="sa-drawer__title">{title}</h2>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </div>
        <div className="sa-drawer__body">{children}</div>
        {footer && <div className="sa-drawer__foot">{footer}</div>}
      </div>
    </div>
  );
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: IconName;
}
/** A confirmation: title names the thing, one sentence says what happens, Cancel first. */
export function Dialog({ open, onClose, title, description, actions }: DialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useLayer(open, onClose, panel);
  if (!open) return null;
  return (
    <div className="sa-layer sa-layer--center">
      <div className="sa-scrim sa-scrim--dark" />
      <div ref={panel} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} tabIndex={-1} className="sa-dialog">
        <h2 id={`${id}-t`} className="sa-dialog__title">{title}</h2>
        {description && <p id={`${id}-d`} className="sa-dialog__text">{description}</p>}
        <div className="sa-dialog__actions">{actions}</div>
      </div>
    </div>
  );
}

export interface ToastProps {
  text: ReactNode;
  tone?: 'default' | 'error';
  action?: { label: string; icon?: IconName; onClick: () => void };
  onClose: () => void;
}
/** The dark message bottom left: what happened, one action (Undo / Try again), ×. */
export function Toast({ text, tone = 'default', action, onClose }: ToastProps) {
  return (
    <div className={cx('sa-toast', tone === 'error' && 'sa-toast--error')} role={tone === 'error' ? 'alert' : undefined}>
      {tone === 'error' && <Icon name="warning" size={18} className="sa-toast__icon" />}
      <span className="sa-toast__text">{text}</span>
      {action && <button type="button" className="sa-toast__action" onClick={action.onClick}>{action.icon && <Icon name={action.icon} size={14} />}{action.label}</button>}
      <button type="button" className="sa-toast__close" aria-label="Dismiss message" onClick={onClose}><Icon name="close" size={16} /></button>
    </div>
  );
}
