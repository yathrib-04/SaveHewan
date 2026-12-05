import { useState } from 'react';

/** Put the background video here: public/assets/hero-bg.mp4. It is not pre-cached (offline it is simply not shown). */
const HERO_VIDEO = '/assets/hero-bg.mp4';

/**
 * Full-bleed background video for the home dashboard, under a warm-white/amber overlay so text stays readable.
 * Always muted (a sound could put her at risk), loops, plays inline, decorative only. With reduced motion it
 * does not autoplay. If the file is missing or fails, only the warm gradient remains.
 */
export function HeroVideo() {
  const [ok, setOk] = useState(true);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div aria-hidden className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {ok && (
        <video src={HERO_VIDEO} className="absolute inset-0 w-full h-full object-cover" autoPlay={!reduce} loop muted playsInline
          preload="auto" tabIndex={-1} disablePictureInPicture onError={() => setOk(false)} />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-[#FFF7EF]/70 to-amber-50/85" />
    </div>
  );
}
