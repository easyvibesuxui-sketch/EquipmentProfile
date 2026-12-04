/**
 * Figma "Access denied" (14555:21401): a board the user may not open. The board frame keeps its (empty) toolbar
 * strip; in the middle a pink road-sign illustration, "Access denied to this board" and who to ask.
 */
export function AccessDenied({ board }: { board: string }) {
  return (
    <div className="wk-board-frame wk-denied" role="region" aria-label={`${board}: access denied`}>
      <div className="wk-toolbar wk-denied__toolbar" aria-hidden />
      <div className="wk-denied__body">
        <svg className="wk-denied__art" width="124" height="112" viewBox="0 0 124 112" fill="none" aria-hidden>
          {/* Ground */}
          <path d="M8 109h112" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cone */}
          <path d="M14 108l8-26h10l8 26z" fill="currentColor" fillOpacity=".75" />
          <path d="M20 82h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 108h34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          {/* Diamond sign on its post */}
          <path d="M60 64v44M65 64v44" stroke="currentColor" strokeWidth="2.5" />
          <rect x="41" y="17" width="40" height="40" rx="3" transform="rotate(45 61 37)" stroke="currentColor" strokeWidth="2.5" fill="var(--wk-denied-fill)" />
          <circle cx="62.5" cy="18" r="1.4" fill="currentColor" /><circle cx="62.5" cy="58" r="1.4" fill="currentColor" />
          {/* Octagon sign on its post */}
          <path d="M98 40v68" stroke="currentColor" strokeWidth="2.5" />
          <path d="M91 4h14l10 10v14l-10 10H91L81 28V14z" stroke="currentColor" strokeWidth="2.5" fill="var(--wk-denied-fill)" />
          <path d="M89 15h18v12H89z" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.5" />
        </svg>
        <h2 className="wk-denied__title">Access denied to this board</h2>
        <p className="wk-denied__text">Reach out to your administrator<br />to get access.</p>
      </div>
    </div>
  );
}
