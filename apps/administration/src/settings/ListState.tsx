import type { ReactNode } from 'react';
import { Icon, type IconName } from '@syn/design-system';

interface Props {
  icon?: IconName;
  title: ReactNode;
  text?: ReactNode;
  /** A button or link under the text. */
  action?: ReactNode;
  /** error: announced at once (role alert); otherwise a polite status. */
  tone?: 'neutral' | 'error';
}

/**
 * The empty and error state of a Settings list, as Figma layout A draws its empty table (7966:17423): a 36px icon,
 * a Medium 14 title in Jet and a Medium 14 line in Silver Chalice, 20px apart, centred in the list. App-level; it
 * could move to Syn next to EmptyState, which is the smaller bordered box.
 */
export function ListState({ icon = 'empty-state', title, text, action, tone = 'neutral' }: Props) {
  return (
    <div className={`ad-liststate ad-liststate--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={36} className="ad-liststate__icon" />
      <p className="ad-liststate__title">{title}</p>
      {text && <p className="ad-liststate__text">{text}</p>}
      {action}
    </div>
  );
}
