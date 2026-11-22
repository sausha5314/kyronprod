export interface MacOsHoverCardSpec {
  rest: {
    scale: number;
    y: number;
    borderColor: string;
    boxShadow: string;
    imgScale: number;
    badgeY: number;
    badgeScale: number;
  };
  hover: {
    scale: number;
    y: number;
    borderColor: string;
    boxShadow: string;
    imgScale: number;
    badgeY: number;
    badgeScale: number;
  };
  enterDuration: number;
  leaveDuration: number;
  ease: string;
}

export const MACOS_CARD_HOVER_SPEC: MacOsHoverCardSpec = {
  rest: {
    scale: 1,
    y: 0,
    borderColor: 'rgba(36, 27, 53, 0.09)',
    boxShadow:
      '0 16px 38px -16px rgba(36, 27, 53, 0.11), 0 2px 8px rgba(36, 27, 53, 0.04), 0 0 0 0px rgba(136, 73, 238, 0)',
    imgScale: 1,
    badgeY: 0,
    badgeScale: 1,
  },
  hover: {
    scale: 1.026,
    y: -7,
    borderColor: 'rgba(136, 73, 238, 0.34)',
    boxShadow:
      '0 34px 72px -18px rgba(36, 27, 53, 0.22), 0 18px 40px -12px rgba(136, 73, 238, 0.26), 0 4px 12px rgba(36, 27, 53, 0.06), 0 0 0 1px rgba(136, 73, 238, 0.15)',
    imgScale: 1.048,
    badgeY: -2,
    badgeScale: 1.03,
  },
  enterDuration: 0.42,
  leaveDuration: 0.46,
  ease: 'power3.out',
};

export function getMacOsCardHoverTarget(hovered: boolean, reducedMotion = false) {
  if (!hovered) {
    return {
      scale: MACOS_CARD_HOVER_SPEC.rest.scale,
      y: MACOS_CARD_HOVER_SPEC.rest.y,
      borderColor: MACOS_CARD_HOVER_SPEC.rest.borderColor,
      boxShadow: MACOS_CARD_HOVER_SPEC.rest.boxShadow,
      imgScale: MACOS_CARD_HOVER_SPEC.rest.imgScale,
      badgeY: MACOS_CARD_HOVER_SPEC.rest.badgeY,
      badgeScale: MACOS_CARD_HOVER_SPEC.rest.badgeScale,
    };
  }
  return {
    scale: reducedMotion ? 1 : MACOS_CARD_HOVER_SPEC.hover.scale,
    y: reducedMotion ? 0 : MACOS_CARD_HOVER_SPEC.hover.y,
    borderColor: MACOS_CARD_HOVER_SPEC.hover.borderColor,
    boxShadow: MACOS_CARD_HOVER_SPEC.hover.boxShadow,
    imgScale: reducedMotion ? 1 : MACOS_CARD_HOVER_SPEC.hover.imgScale,
    badgeY: reducedMotion ? 0 : MACOS_CARD_HOVER_SPEC.hover.badgeY,
    badgeScale: reducedMotion ? 1 : MACOS_CARD_HOVER_SPEC.hover.badgeScale,
  };
}

export interface ProjectCardHoverState {
  index: number;
  hovered: boolean;
  scale: number;
  y: number;
  boxShadow: string;
}

/**
 * Attaches smooth macOS-inspired GSAP hover scale, elevation, and layered shadow
 * intensity transitions to individual cards in `.lp-proj-grid`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initProjectCardMacOsHover(gsap: any, selector = '.lp-proj-grid .lp-proj-card'): () => void {
  const cards = Array.from(document.querySelectorAll<HTMLElement>(selector));
  if (cards.length === 0) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoveredSet = new Set<number>();
  const cleanups: Array<() => void> = [];

  cards.forEach((card, index) => {
    const img = card.querySelector<HTMLImageElement>('.lp-proj-media img');
    const badge = card.querySelector<HTMLElement>('.lp-proj-idx');

    card.classList.add('gsap-hover-ready');
    gsap.set(card, {
      transformOrigin: '50% 50%',
    });

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      hoveredSet.add(index);
      card.dataset.hovered = 'true';
      card.style.zIndex = '4';

      const target = getMacOsCardHoverTarget(true, reducedMotion);
      const duration = reducedMotion ? 0.14 : MACOS_CARD_HOVER_SPEC.enterDuration;

      gsap.to(card, {
        scale: target.scale,
        y: target.y,
        borderColor: target.borderColor,
        boxShadow: target.boxShadow,
        force3D: true,
        duration,
        ease: MACOS_CARD_HOVER_SPEC.ease,
        overwrite: 'auto',
      });

      if (img) {
        gsap.to(img, {
          scale: target.imgScale,
          duration: reducedMotion ? 0.14 : 0.62,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (badge) {
        gsap.to(badge, {
          y: target.badgeY,
          scale: target.badgeScale,
          duration: reducedMotion ? 0.14 : 0.36,
          ease: MACOS_CARD_HOVER_SPEC.ease,
          overwrite: 'auto',
        });
      }
    };

    const onLeave = () => {
      hoveredSet.delete(index);
      card.dataset.hovered = 'false';

      const target = getMacOsCardHoverTarget(false, reducedMotion);
      const duration = reducedMotion ? 0.14 : MACOS_CARD_HOVER_SPEC.leaveDuration;

      gsap.to(card, {
        scale: target.scale,
        y: target.y,
        borderColor: target.borderColor,
        boxShadow: target.boxShadow,
        duration,
        ease: MACOS_CARD_HOVER_SPEC.ease,
        overwrite: 'auto',
        onComplete: () => {
          if (!hoveredSet.has(index)) {
            card.style.zIndex = '';
          }
        },
      });

      if (img) {
        gsap.to(img, {
          scale: target.imgScale,
          duration: reducedMotion ? 0.14 : 0.52,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (badge) {
        gsap.to(badge, {
          y: target.badgeY,
          scale: target.badgeScale,
          duration: reducedMotion ? 0.14 : 0.36,
          ease: MACOS_CARD_HOVER_SPEC.ease,
          overwrite: 'auto',
        });
      }
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(card);
      if (img) gsap.killTweensOf(img);
      if (badge) gsap.killTweensOf(badge);
    });
  });

  // Expose deterministic inspection handle for verification
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).__KYRON_CARD_HOVER__ = {
    count: cards.length,
    getCardState: (index: number): ProjectCardHoverState | null => {
      const card = cards[index];
      if (!card) return null;
      const computed = window.getComputedStyle(card);
      const scaleVal = Number(gsap.getProperty(card, 'scale')) || 1;
      const yVal = Number(gsap.getProperty(card, 'y')) || 0;
      return {
        index,
        hovered: hoveredSet.has(index),
        scale: Number(scaleVal.toFixed(4)),
        y: Number(yVal.toFixed(2)),
        boxShadow: computed.boxShadow,
      };
    },
  };

  return () => {
    for (const fn of cleanups) fn();
  };
}
