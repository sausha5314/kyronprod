'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSectionStackDeck } from '@/lib/animations/sectionStack';
import { initSmoothScrollFades } from '@/lib/animations/scrollFadeChoreography';
import { initProjectCardMacOsHover } from '@/lib/animations/projectCardHover';
import { useStudioUI } from '@/components/providers/StudioUIProvider';
import { getNavHeight } from '@/lib/utils/scrollNavigation';

gsap.registerPlugin(ScrollTrigger);

export function StudioStackDeck({ children }: { children: React.ReactNode }) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const { triggerCounters, registerStackDeckRefresh } = useStudioUI();

  useEffect(() => {
    const deckEl = deckRef.current;
    if (!deckEl) return;

    const stackDeck = initSectionStackDeck({
      deckEl,
      gsap,
      ScrollTrigger,
      getNavHeight,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onSectionEntered: id => {
        if (id === 'about') {
          requestAnimationFrame(() => triggerCounters());
        }
      },
      onCardRecede: (id, progress) => {
        if (id === 'projects') {
          const gallery = (window as unknown as { __kpGallery?: { setOccluded?: (v: boolean) => void } }).__kpGallery;
          gallery?.setOccluded?.(progress >= 0.98);
        }
      },
    });

    (window as unknown as Record<string, unknown>).__stackDeck = stackDeck;
    registerStackDeckRefresh(() => {
      stackDeck.refresh();
      ScrollTrigger.refresh();
    });

    const disposeFades = initSmoothScrollFades(gsap, ScrollTrigger, triggerCounters);
    const disposeHover = initProjectCardMacOsHover(gsap);

    return () => {
      registerStackDeckRefresh(null);
      disposeFades();
      disposeHover();
      stackDeck.dispose();
    };
  }, [triggerCounters, registerStackDeckRefresh]);

  return (
    <div ref={deckRef} id="studioStackDeck" className="lp-stack-deck">
      {children}
    </div>
  );
}
