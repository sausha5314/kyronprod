export interface SectionBounds {
  id: string;
  top: number;
}

export function computePageScrollProgress(
  scrollY: number,
  docHeight: number,
  viewportHeight: number,
): number {
  const scrollable = docHeight - viewportHeight;
  if (!Number.isFinite(scrollable) || scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}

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

export function easeOutExpo(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

export function formatCounterAtProgress(
  target: number,
  suffix: string,
  t: number,
): string {
  const eased = easeOutExpo(t);
  const value = Math.round(target * eased);
  return `${value}${suffix}`;
}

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
