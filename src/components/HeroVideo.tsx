import { useState } from 'react';

/** Put the background video here: public/assets/hero-bg.mp4. It is not pre-cached (offline it is simply not shown). */
const HERO_VIDEO = '/assets/hero-bg.mp4';

/**
 * Full-bleed background video inside the unlocked app (never on the weather disguise, never in the Learn game).
 * Shown clear and bright: only a faint dark edge vignette, no white wash; the glass cards keep text readable.
 * Scaled up from the bottom-left corner so the top-right watermark falls outside the viewport.
 * Always muted (a sound could put her at risk), loops, plays inline, decorative only. With reduced motion it
 * does not autoplay. If the file is missing or fails, the plain page background remains.
 */
export function HeroVideo() {
  const [ok, setOk] = useState(true);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div aria-hidden className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {ok && (
        <video src={HERO_VIDEO} className="absolute inset-0 w-full h-full object-cover scale-[1.15] origin-bottom-left opacity-100" autoPlay={!reduce} loop muted playsInline
          preload="auto" tabIndex={-1} disablePictureInPicture onError={() => setOk(false)} />
      )}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/.15)_100%)]" />
    </div>
  );
}
