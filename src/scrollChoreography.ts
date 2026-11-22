export interface SectionBounds {
  id: string;
  top: number;
}

/**
 * Computes full-document normalized scroll progress in [0, 1] from Hero to Footer.
 */
export function computePageScrollProgress(
  scrollY: number,
  docHeight: number,
  viewportHeight: number,
): number {
  const scrollable = docHeight - viewportHeight;
  if (!Number.isFinite(scrollable) || scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}

/**
 * Resolves which top-level section is currently active given scrollY + offset.
 * Sections must be passed in ascending top order.
 */
export function resolveActiveSection(
  scrollY: number,
  sections: readonly SectionBounds[],
  triggerOffset = 140,
): string {
  if (sections.length === 0) return '';
  let active = sections[0].id;
  const cursor = scrollY + triggerOffset;
  for (const sec of sections) {
    if (cursor >= sec.top) {
      active = sec.id;
    } else {
      break;
    }
  }
  return active;
}

/**
 * Ease-out exponential curve used for scroll-triggered metric roll-ups.
 */
export function easeOutExpo(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

/**
 * Formats an animated metric value at progress t in [0, 1].
 */
export function formatCounterAtProgress(
  target: number,
  suffix: string,
  t: number,
): string {
  const eased = easeOutExpo(t);
  const value = Math.round(target * eased);
  return `${value}${suffix}`;
}

/**
 * Computes the transition bridge opacity/lift as the user approaches and exits
 * the end of the 900vh 3D showcase track into the Brand Introduction section.
 */
export function computeTransitionBridgeBlend(trackProgress: number): {
  cueOpacity: number;
  cueLiftPx: number;
} {
  const t = Math.max(0, Math.min(1, (trackProgress - 0.86) / 0.12));
  const smooth = t * t * (3 - 2 * t);
  return {
    cueOpacity: Number(smooth.toFixed(4)),
    cueLiftPx: Number(((1 - smooth) * 14).toFixed(2)),
  };
}
