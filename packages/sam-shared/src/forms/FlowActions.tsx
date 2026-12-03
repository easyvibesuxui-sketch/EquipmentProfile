import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon } from '@syn/design-system';
import './FlowActions.css';

/*
 * Bottom-bar actions of a SAM flow (Figma "Buttons large", RAM Add Equipment 8369:53976): Discard and Back are text in
 * the title font (12) with their icon; Next / Submit carry the arrow. The arrow is Syn's "arrow" icon (16px), turned
 * round for Back.
 */
export function LongArrow({ direction }: { direction: 'left' | 'right' }) {
  return <Icon name="arrow" size={16} className={direction === 'left' ? 'ep-long-arrow is-left' : 'ep-long-arrow'} />;
}

/** Discard (the x-in-circle) or Back (the long arrow): text in the title font. */
export function FlowTextAction({ kind, children, ...rest }: { kind: 'discard' | 'back'; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="ep-flow-action" {...rest}>
      {kind === 'discard' ? <Icon name="x-in-circle" size={14} /> : <LongArrow direction="left" />}
      <span className="ep-flow-action__label">{children}</span>
    </button>
  );
}
