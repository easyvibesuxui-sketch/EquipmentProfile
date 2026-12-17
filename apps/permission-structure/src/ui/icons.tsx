/**
 * The super admin's own line icons (1.5px stroke, round caps), drawn on a 20px grid like the super admin canvas.
 * Super admin is its own product surface: it does not use Syn's icon set.
 */
const P: Record<string, string> = {
  plus: 'M10 4v12M4 10h12',
  close: 'M5 5l10 10M15 5 5 15',
  check: 'M4.5 10.5 8.5 14.5 15.5 6',
  down: 'M5.5 8 10 12.5 14.5 8',
  up: 'M5.5 12 10 7.5 14.5 12',
  right: 'M8 5.5 12.5 10 8 14.5',
  search: 'M8.75 3.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5ZM12.6 12.6 16.5 16.5',
  'trash-bin': 'M3.5 5.5h13M8 5.5V3.75h4V5.5M5.25 5.5l.85 11h7.8l.85-11M8.4 8.5v5M11.6 8.5v5',
  undo: 'M7 5 3.5 8.5 7 12M3.75 8.5h8a4.5 4.5 0 0 1 0 9H9',
  'refresh-change': 'M16 10a6 6 0 1 1-1.76-4.24M16 3.75v3.5h-3.5',
  warning: 'M10 3.25 17.25 16H2.75L10 3.25ZM10 8v4M10 13.9v.1',
  eye: 'M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10ZM10 7.6a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8Z',
  'eye-closed': 'M3 3l14 14M8.2 4.7A7.9 7.9 0 0 1 10 4.5c5 0 8 5.5 8 5.5a13.4 13.4 0 0 1-2.3 3M12.8 13.8A5 5 0 0 1 10 15.5C5 15.5 2 10 2 10a13.6 13.6 0 0 1 3.2-3.7',
  'ignition-key': 'M6.5 7.25a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5ZM9.25 10h8M15 10v2.5M12.75 10v2',
  dragable: 'M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01',
  'empty-state': 'M3 5.5h14v10H3zM3 8.5h14M5.5 7h.01M7.5 7h.01',
  'no-connection': 'M2.5 7.5a11 11 0 0 1 4-2.6M17.5 7.5a11 11 0 0 0-6.9-3M5 10.5a7 7 0 0 1 3-1.8M15 10.5a7 7 0 0 0-2-1.4M7.7 13.3a3.5 3.5 0 0 1 4.6 0M10 16.25h.01M3 3l14 14',
};

export type IconName = keyof typeof P | 'chevron-down' | 'chevron-up';
const ALIAS: Record<string, string> = { 'chevron-down': 'down', 'chevron-up': 'up' };

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const d = P[ALIAS[name] ?? name];
  const dots = name === 'dragable';
  return (
    <svg className={['sa-icon', className].filter(Boolean).join(' ')} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth={dots ? 2.6 : 1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The SVG source of every icon, for the handoff. */
export const iconSources = P;
