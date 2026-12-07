'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Clapperboard,
  MapPin,
  Palette,
  Search,
  Share2,
  TrendingUp,
  Video,
} from 'lucide-react';

function MarqueeRibbonStrip() {
  return (
    <span className="bridge-marquee-item">
      <TrendingUp className="bridge-ico" size={14} strokeWidth={2.2} /> PERFORMANCE ADS <em>·</em>{' '}
      <Clapperboard className="bridge-ico" size={14} strokeWidth={2.2} /> REELS &amp; SHORT-FORM FILM <em>·</em>{' '}
      <Share2 className="bridge-ico" size={14} strokeWidth={2.2} /> SOCIAL MEDIA MANAGEMENT <em>·</em>{' '}
      <Search className="bridge-ico" size={14} strokeWidth={2.2} /> SEARCH &amp; SEO <em>·</em>{' '}
      <Palette className="bridge-ico" size={14} strokeWidth={2.2} /> BRAND SYSTEMS <em>·</em>{' '}
      <Video className="bridge-ico" size={14} strokeWidth={2.2} /> IN-HOUSE SHOOTS <em>·</em>{' '}
      <MapPin className="bridge-ico" size={14} strokeWidth={2.2} /> BHILAI &amp; RAIPUR <em>·</em>
    </span>
  );
}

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
        <motion.div
          className="bridge-line"
          aria-hidden="true"
          animate={{ scaleY: [0.88, 1.08, 0.88], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="bridge-eyebrow">
          <span className="bridge-live-dot" aria-hidden="true" />
          FROM MOTION TO PIPELINE · SOCIAL MEDIA &amp; GROWTH STUDIO
        </div>
      </div>
      <div className="bridge-marquee" aria-hidden="true">
        <div ref={trackRef} className="bridge-marquee-track" id="bridgeMarqueeTrack">
          <MarqueeRibbonStrip />
          <MarqueeRibbonStrip />
        </div>
      </div>
    </div>
  );
}
