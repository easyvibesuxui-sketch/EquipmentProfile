import { useEffect, useRef } from 'react';

type Marker = { tm: number; cm: string; dr: number };

/**
 * Plays a Lottie (JSON) animation in a widget's Manage Widgets preview: the same for every user, no live data.
 * The animation and the player (lottie-web, light SVG build) load only when a preview opens. The "intro" marker plays
 * once, then the "loop" marker repeats (where there is one); with reduced motion one still frame shows: the end of the
 * intro, or just inside the loop.
 */
export function LottiePreview({ load, label }: { load: () => Promise<unknown>; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let anim: { destroy: () => void } | null = null;
    let cancelled = false;
    Promise.all([load(), import('lottie-web/build/player/lottie_light')]).then(([data, { default: lottie }]) => {
      if (cancelled || !box.current) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const a = lottie.loadAnimation({
        container: box.current, renderer: 'svg', loop: false, autoplay: !still, animationData: data,
        rendererSettings: { preserveAspectRatio: 'xMidYMid slice' },
      });
      const markers: Marker[] = (data as { markers?: Marker[] }).markers ?? [];
      const loop = markers.find((m) => m.cm === 'loop');
      const intro = markers.find((m) => m.cm === 'intro');
      if (still) a.goToAndStop(loop ? loop.tm + 4 : intro ? intro.tm + intro.dr : a.totalFrames - 1, true);
      else if (loop) a.addEventListener('complete', () => { a.loop = true; a.playSegments([loop.tm, loop.tm + loop.dr], true); });
      anim = a;
    });
    return () => { cancelled = true; anim?.destroy(); };
  }, [load]);
  return <div ref={box} className="ep-lottie" role="img" aria-label={label} />;
}
