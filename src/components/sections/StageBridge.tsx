'use client';

import { useEffect, useRef } from 'react';

export function StageBridge() {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const shift = -((window.scrollY * 0.14) % (el.scrollWidth / 2 || 600));
      el.style.transform = `translate3d(${shift.toFixed(1)}px,0,0)`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div id="stageBridge" aria-label="Studio capabilities transition">
      <div className="bridge-stem" data-reveal>
        <div className="bridge-line" aria-hidden="true" />
        <div className="bridge-eyebrow">
          FROM MOTION TO PIPELINE · SOCIAL MEDIA &amp; GROWTH STUDIO
        </div>
      </div>
      <div className="bridge-marquee" aria-hidden="true">
        <div ref={trackRef} className="bridge-marquee-track" id="bridgeMarqueeTrack">
          <span className="bridge-marquee-item">
            PERFORMANCE ADS <em>·</em> REELS &amp; SHORT-FORM FILM <em>·</em> SOCIAL MEDIA MANAGEMENT <em>·</em> SEARCH &amp; SEO <em>·</em> BRAND SYSTEMS <em>·</em> IN-HOUSE SHOOTS <em>·</em> BHILAI &amp; RAIPUR <em>·</em>
          </span>
          <span className="bridge-marquee-item">
            PERFORMANCE ADS <em>·</em> REELS &amp; SHORT-FORM FILM <em>·</em> SOCIAL MEDIA MANAGEMENT <em>·</em> SEARCH &amp; SEO <em>·</em> BRAND SYSTEMS <em>·</em> IN-HOUSE SHOOTS <em>·</em> BHILAI &amp; RAIPUR <em>·</em>
          </span>
        </div>
      </div>
    </div>
  );
}
