/**
 * Pure math and runtime controller for the full-screen stacked-card landing deck
 * starting from the Studio section (#about) through #faq and #siteFooter.
 */

export interface StackRecedePose {
  scale: number;
  yPx: number;
  dimOpacity: number;
  radiusPx: number;
}

export type StackSnapAlignment = 'center' | 'start';

export interface StackSectionMetric {
  id: string;
  stickyTopPx: number;
  fitsViewport: boolean;
  snapAlign: StackSnapAlignment;
  zIndex: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes the CSS `top` value for a sticky full-screen section.
 * - If the section fits inside the available viewport below the navbar, pins at `navHeight`.
 * - If the section is taller than the available viewport, pins at `viewportHeight - sectionHeight`
 *   (negative offset) so the user scrolls through the entire section before the next card stacks over it.
 */
export function computeStickyTopOffset(
  sectionHeight: number,
  viewportHeight: number,
  navHeight: number,
): number {
  const safeVh = Math.max(320, viewportHeight);
  const safeNav = Math.max(0, navHeight);
  const availH = Math.max(240, safeVh - safeNav);
  if (!Number.isFinite(sectionHeight) || sectionHeight <= availH) {
    return safeNav;
  }
  return Math.round(safeVh - sectionHeight);
}

/**
 * Resolves the ideal CSS `scroll-snap-align` for a stacked section:
 * - Sections that fit the available viewport below the navbar use `center` so they settle
 *   perfectly centered inside the snapport (`scroll-padding-top: var(--nav-h)`).
 * - Sections taller than the viewport use `start` so their header lands cleanly below the navbar
 *   while CSS Scroll Snap's large-area rule allows free scrolling through their full content.
 */
export function resolveCardSnapAlignment(
  sectionHeight: number,
  viewportHeight: number,
  navHeight: number,
): StackSnapAlignment {
  const safeVh = Math.max(320, viewportHeight);
  const safeNav = Math.max(0, navHeight);
  const availH = Math.max(240, safeVh - safeNav);
  if (!Number.isFinite(sectionHeight) || sectionHeight <= availH + 24) {
    return 'center';
  }
  return 'start';
}

export interface TallScrollRange {
  id: string;
  startY: number;
  endY: number;
}

/**
 * Determines whether mandatory vertical CSS scroll snapping should be active on `<html>`.
 * - Stays `false` inside the 900vh 3D hero showcase and at the top entry edge of Studio so
 *   scrolling into or back out of the hero stays effortless (falling back to `y proximity`).
 * - Stays `false` while strictly inside a tall section's internal reading span so users can
 *   reach lower content (e.g., Free Brand Audit inside Services) without getting snapped back.
 * - Activates across every section boundary and viewport-fitting section in the stacked deck.
 */
export function shouldEnableMandatoryDeckSnap(
  scrollY: number,
  deckSnapStartY: number,
  reducedMotion = false,
  tallScrollRanges: TallScrollRange[] = [],
): boolean {
  if (reducedMotion) return false;
  if (!Number.isFinite(scrollY) || !Number.isFinite(deckSnapStartY)) return false;
  if (scrollY < deckSnapStartY) return false;
  for (const range of tallScrollRanges) {
    if (scrollY > range.startY && scrollY < range.endY) {
      return false;
    }
  }
  return true;
}

export interface SectionSlideUpSpec {
  fromY: number;
  fromOpacity: number;
  duration: number;
  delay: number;
}

/**
 * Pure animation spec for the subtle slide-up entrance of content blocks
 * inside each stacked landing section as it enters the viewport.
 */
export function computeSectionSlideUpSpec(
  childIndex: number,
  reducedMotion = false,
  isMediaTheater = false,
): SectionSlideUpSpec {
  if (reducedMotion) {
    return { fromY: 0, fromOpacity: 1, duration: 0, delay: 0 };
  }
  const idx = Math.max(0, Math.floor(childIndex));
  if (isMediaTheater) {
    return { fromY: 22, fromOpacity: 0.28, duration: 0.68, delay: 0 };
  }
  return {
    fromY: 30,
    fromOpacity: 0,
    duration: 0.66,
    delay: Number(Math.min(0.28, idx * 0.068).toFixed(3)),
  };
}

/**
 * Computes the receding depth transform for a card as the next card rises over it.
 * `progress` is in [0, 1] as the next card moves from bottom of viewport to navbar top.
 */
export function computeStackRecedePose(
  progress: number,
  reducedMotion = false,
): StackRecedePose {
  const p = clamp01(progress);
  if (reducedMotion || p <= 0) {
    return { scale: 1, yPx: 0, dimOpacity: 0, radiusPx: 0 };
  }
  // Smooth ease-out curve for physical stack recession
  const eased = 1 - Math.pow(1 - p, 2.2);
  return {
    scale: Number((1 - eased * 0.052).toFixed(4)),
    yPx: Number((-eased * 18).toFixed(2)),
    dimOpacity: Number((eased * 0.13).toFixed(4)),
    radiusPx: Number((eased * 28).toFixed(1)),
  };
}

/**
 * Computes ordered sticky offsets, snap alignments, and ascending z-indices for all stacked sections.
 */
export function computeLandingDeckMetrics(
  sections: Array<{ id: string; height: number }>,
  viewportHeight: number,
  navHeight: number,
  baseZIndex = 10,
): StackSectionMetric[] {
  const availH = Math.max(240, viewportHeight - navHeight);
  return sections.map((sec, idx) => ({
    id: sec.id,
    stickyTopPx: computeStickyTopOffset(sec.height, viewportHeight, navHeight),
    fitsViewport: sec.height <= availH,
    snapAlign: resolveCardSnapAlignment(sec.height, viewportHeight, navHeight),
    zIndex: baseZIndex + idx,
  }));
}

export interface InitSectionStackOptions {
  deckEl: HTMLElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gsap?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ScrollTrigger: any;
  getNavHeight: () => number;
  reducedMotion: boolean;
  onSectionEntered?: (sectionId: string) => void;
  onCardRecede?: (sectionId: string, progress: number) => void;
}

/**
 * Wires sticky full-screen section stacking, CSS scroll snapping, content slide-up entrances,
 * and ScrollTrigger depth-recession animations across every `.lp-stack-card` inside `#studioStackDeck`.
 */
export function initSectionStackDeck(opts: InitSectionStackOptions) {
  const { deckEl, gsap, ScrollTrigger, getNavHeight, reducedMotion, onSectionEntered, onCardRecede } = opts;
  const cards = Array.from(deckEl.querySelectorAll<HTMLElement>(':scope > .lp-stack-card'));
  const footer = deckEl.querySelector<HTMLElement>(':scope > #siteFooter');
  if (cards.length === 0) {
    return {
      refresh: () => {},
      getSectionAnchorTop: () => 0,
      getDebugState: () => ({
        cardCount: 0,
        mandatorySnapActive: false,
        deckSnapStartY: 0,
        cards: [] as Array<{ id: string; stickyTop: string; snapAlign: StackSnapAlignment; entered: boolean; scale: number; dimOpacity: number }>,
      }),
      dispose: () => {},
    };
  }

  // Ensure each card has a lightweight receding scrim element and collect slide-up targets
  const cardState = cards.map(card => {
    let scrim = card.querySelector<HTMLElement>(':scope > .lp-stack-scrim');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'lp-stack-scrim';
      scrim.setAttribute('aria-hidden', 'true');
      card.appendChild(scrim);
    }
    const surface = card.querySelector<HTMLElement>(':scope > .lp-stack-surface') || card;
    const entranceEls = Array.from(surface.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement &&
        !child.classList.contains('sr-only') &&
        child.id !== 'kpIndexViewBubble',
    );
    const revealEls = Array.from(card.querySelectorAll<HTMLElement>('[data-reveal]'));
    return {
      id: card.id,
      card,
      surface,
      scrim,
      entranceEls,
      revealEls,
      entered: false,
      scale: 1,
      dimOpacity: 0,
      stickyTopPx: 68,
      snapAlign: 'center' as StackSnapAlignment,
    };
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const triggers: any[] = [];
  let deckSnapStartY = Infinity;
  let mandatorySnapActive = false;
  let tallScrollRanges: TallScrollRange[] = [];

  function getSectionAnchorTop(id: string): number {
    const anchor = deckEl.querySelector<HTMLElement>(`[data-stack-anchor="${id}"]`);
    if (anchor) {
      return Math.round(anchor.getBoundingClientRect().top + window.scrollY);
    }
    const el = document.getElementById(id);
    if (!el) return 0;
    return Math.round(el.getBoundingClientRect().top + window.scrollY);
  }

  function syncDeckSnapMode() {
    const nextMandatory = shouldEnableMandatoryDeckSnap(
      window.scrollY || 0,
      deckSnapStartY,
      reducedMotion,
      tallScrollRanges,
    );
    if (nextMandatory !== mandatorySnapActive) {
      mandatorySnapActive = nextMandatory;
      document.documentElement.classList.toggle('deck-snap-mandatory', mandatorySnapActive);
    }
  }

  function applyMetrics() {
    const vh = Math.max(320, window.innerHeight || 900);
    const navH = getNavHeight();
    const availH = Math.max(240, vh - navH);
    const heights = cardState.map(c => c.card.offsetHeight);
    const metrics = computeLandingDeckMetrics(
      cardState.map((c, i) => ({ id: c.id, height: heights[i] })),
      vh,
      navH,
      10,
    );

    const nextTallRanges: TallScrollRange[] = [];
    metrics.forEach((m, idx) => {
      const entry = cardState[idx];
      entry.stickyTopPx = m.stickyTopPx;
      entry.snapAlign = m.snapAlign;
      entry.card.style.top = `${m.stickyTopPx}px`;
      entry.card.style.zIndex = String(m.zIndex);
      entry.card.dataset.snapAlign = m.snapAlign;

      const overflowPx = heights[idx] - availH;
      if (overflowPx > 28) {
        const anchorTop = getSectionAnchorTop(entry.id);
        const snapTop = anchorTop - navH;
        nextTallRanges.push({
          id: entry.id,
          startY: snapTop - 8,
          endY: snapTop + overflowPx + 12,
        });
      }
    });
    tallScrollRanges = nextTallRanges;

    if (footer) {
      footer.style.zIndex = String(10 + cardState.length);
    }

    // Activate mandatory snapping once slightly past the top of Studio (#about) so scrolling
    // up from Studio returns freely to the 900vh hero while deck transitions always snap cleanly.
    const firstCardId = cardState[0]?.id;
    const firstAnchorTop = firstCardId ? getSectionAnchorTop(firstCardId) : 0;
    const entryBuffer = Math.min(140, Math.round(availH * 0.14));
    deckSnapStartY = Math.max(0, firstAnchorTop - navH + entryBuffer);
    syncDeckSnapMode();
  }

  function applyPose(entry: (typeof cardState)[number], progress: number) {
    const pose = computeStackRecedePose(progress, reducedMotion);
    entry.scale = pose.scale;
    entry.dimOpacity = pose.dimOpacity;
    if (pose.scale === 1 && pose.yPx === 0) {
      entry.surface.style.transform = '';
      entry.surface.style.borderRadius = '';
    } else {
      entry.surface.style.transform = `translate3d(0, ${pose.yPx}px, 0) scale(${pose.scale})`;
      entry.surface.style.borderRadius = `${pose.radiusPx}px`;
    }
    entry.scrim.style.opacity = String(pose.dimOpacity);
    if (onCardRecede) onCardRecede(entry.id, clamp01(progress));
  }

  function revealImmediately(entry: (typeof cardState)[number]) {
    entry.entered = true;
    entry.card.classList.add('stack-entered');
    entry.revealEls.forEach(el => {
      el.classList.add('in');
      el.style.opacity = '1';
      el.style.transform = '';
    });
    entry.entranceEls.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = '';
    });
    if (onSectionEntered) onSectionEntered(entry.id);
  }

  function playSlideUpEntrance(entry: (typeof cardState)[number], subtleReentry: boolean) {
    entry.entered = true;
    entry.card.classList.add('stack-entered');
    entry.revealEls.forEach(el => el.classList.add('in'));
    if (onSectionEntered) onSectionEntered(entry.id);

    if (reducedMotion || !gsap) {
      revealImmediately(entry);
      return;
    }

    entry.entranceEls.forEach((el, idx) => {
      const isMediaTheater = el.id === 'kpGalleryTheater' || el.id === 'kpServicesStage';
      const spec = computeSectionSlideUpSpec(idx, false, isMediaTheater);
      const fromY = subtleReentry ? Math.round(spec.fromY * 0.45) : spec.fromY;
      const fromOpacity = subtleReentry ? (isMediaTheater ? 0.84 : 0.72) : spec.fromOpacity;
      const duration = subtleReentry ? 0.44 : spec.duration;
      const delay = subtleReentry ? idx * 0.035 : spec.delay;

      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { y: fromY, opacity: fromOpacity },
        {
          y: 0,
          opacity: 1,
          duration,
          delay,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform',
        },
      );
    });
  }

  function buildTriggers() {
    triggers.forEach(t => t?.kill?.());
    triggers.length = 0;

    if (!ScrollTrigger || reducedMotion) {
      cardState.forEach(entry => {
        applyPose(entry, 0);
        revealImmediately(entry);
      });
      return;
    }

    // 1. Subtle slide-up content entrance when each stacked section enters the viewport
    cardState.forEach(entry => {
      const ownAnchor =
        deckEl.querySelector<HTMLElement>(`[data-stack-anchor="${entry.id}"]`) || entry.card;

      // Ensure nested [data-reveal] elements don't fight GSAP parent tweens
      entry.revealEls.forEach(el => el.classList.add('in'));

      const rect = ownAnchor.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.88) {
        revealImmediately(entry);
      } else if (gsap) {
        entry.entranceEls.forEach((el, idx) => {
          const isMediaTheater = el.id === 'kpGalleryTheater' || el.id === 'kpServicesStage';
          const spec = computeSectionSlideUpSpec(idx, false, isMediaTheater);
          gsap.set(el, { y: spec.fromY, opacity: spec.fromOpacity });
        });
      }

      const enterTrigger = ScrollTrigger.create({
        trigger: ownAnchor,
        start: 'top 84%',
        invalidateOnRefresh: true,
        onEnter: () => playSlideUpEntrance(entry, false),
        onEnterBack: () => playSlideUpEntrance(entry, true),
      });
      triggers.push(enterTrigger);
    });

    // 2. For each card, scrub its recession as the *next* element (next card or footer) rises over it
    cardState.forEach((entry, idx) => {
      const nextEl = cards[idx + 1] || footer;
      if (!nextEl) {
        applyPose(entry, 0);
        return;
      }
      const nextAnchor =
        deckEl.querySelector<HTMLElement>(`[data-stack-anchor="${nextEl.id}"]`) || nextEl;

      const st = ScrollTrigger.create({
        trigger: nextAnchor,
        start: () => 'top bottom',
        end: () => `top ${getNavHeight()}px`,
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self: { progress: number }) => {
          applyPose(entry, self.progress);
        },
        onLeaveBack: () => applyPose(entry, 0),
        onLeave: () => applyPose(entry, 1),
      });
      triggers.push(st);
    });
  }

  applyMetrics();
  buildTriggers();

  const ro = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => {
        applyMetrics();
        ScrollTrigger?.refresh?.();
      })
    : null;
  if (ro) {
    cards.forEach(c => ro.observe(c));
  }

  const onResize = () => {
    applyMetrics();
    ScrollTrigger?.refresh?.();
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', syncDeckSnapMode, { passive: true });

  return {
    refresh: () => {
      applyMetrics();
      ScrollTrigger?.refresh?.();
    },
    getSectionAnchorTop,
    getDebugState: () => ({
      cardCount: cardState.length,
      mandatorySnapActive,
      deckSnapStartY,
      tallScrollRanges,
      cards: cardState.map(c => ({
        id: c.id,
        stickyTop: `${c.stickyTopPx}px`,
        snapAlign: c.snapAlign,
        entered: c.entered,
        scale: c.scale,
        dimOpacity: c.dimOpacity,
      })),
    }),
    dispose: () => {
      triggers.forEach(t => t?.kill?.());
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', syncDeckSnapMode);
      document.documentElement.classList.remove('deck-snap-mandatory');
    },
  };
}
