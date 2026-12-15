import { Icon } from '@syn/design-system';

/** A backend permission key as the page shows it everywhere: the key icon and the key in monospace. */
export function KeyLabel({ k, className }: { k: string; className?: string }) {
  return (
    <span className={['ps-key', className].filter(Boolean).join(' ')}>
      <Icon name="ignition-key" size={16} className="ps-key__icon" />
      <code className="ps-key__text">{k}</code>
    </span>
  );
}
