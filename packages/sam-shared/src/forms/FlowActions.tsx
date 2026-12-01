import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon } from '@syn/design-system';
import './FlowActions.css';

/*
 * Bottom-bar actions of a SAM flow (Figma "Buttons large", RAM Add Equipment 8369:53976): Discard and Back are text in
 * the title font (12, underlined) with their icon; Next / Submit carry the long arrow. The long arrows are Syn's own
 * 17 x 12 Figma glyphs (the Tabs "icons" set, not exported as an Icon); they could become Syn icons later.
 */
const LONG_ARROWS = {
  left: 'M2 5.51L2.4 5.26L6.25 3L7.05 3.48L4.1 5.22L15 5.22V5.9L4.29 5.9L7.05 7.53L6.25 8.02L2 5.51Z',
  right: 'M15 5.5L14.59 5.75L10.74 8.01L9.94 7.53L12.89 5.79L2 5.79L2 5.11L12.7 5.11L9.94 3.48L10.74 3L15 5.5Z',
} as const;

export function LongArrow({ direction }: { direction: keyof typeof LONG_ARROWS }) {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" fill="none" aria-hidden focusable="false" className="ep-long-arrow">
      <path d={LONG_ARROWS[direction]} fill="currentColor" />
    </svg>
  );
}

/** Discard (the x-in-circle) or Back (the long arrow): text in the title font, underlined. */
export function FlowTextAction({ kind, children, ...rest }: { kind: 'discard' | 'back'; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="ep-flow-action" {...rest}>
      {kind === 'discard' ? <Icon name="x-in-circle" size={14} /> : <LongArrow direction="left" />}
      <span className="ep-flow-action__label">{children}</span>
    </button>
  );
}
