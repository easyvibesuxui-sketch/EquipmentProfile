/**
 * Decorative icons for the background of a summary card (owner's rule, see README "Card background icon"): drawn
 * in currentColor so the card sets the colour (Cultured), hidden from screen readers. App-level for now; Syn has no
 * such icons yet, so they could move there later.
 */
export type CardArtName = 'daily-schedule';

const paths: Record<CardArtName, JSX.Element> = {
  // A calendar with a list and a clock at its corner: a job on the calendar at a set time (the Daily booking job).
  'daily-schedule': (
    <>
      <path d="M13 20.5H4a1.5 1.5 0 0 1-1.5-1.5V5.5A1.5 1.5 0 0 1 4 4h14a1.5 1.5 0 0 1 1.5 1.5V11" />
      <path d="M2.5 8.5h17M7 2.5v3M15 2.5v3" />
      <path d="M6 12h1.5M6 15.5h1.5M9.5 12h3M9.5 15.5h2" />
      <circle cx="17.5" cy="17.5" r="4.5" />
      <path d="M17.5 15.2v2.5l1.6 1" />
    </>
  ),
};

export function CardArt({ name, size = 64, className }: { name: CardArtName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `ep-card-art ${className}` : 'ep-card-art'}
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={0.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
