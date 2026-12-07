export function getNavHeight(): number {
  if (typeof document === 'undefined') return 68;
  return document.getElementById('siteNav')?.offsetHeight || 68;
}

export function getDocTop(id: string): number {
  if (typeof document === 'undefined') return 0;
  const anchor = document.querySelector<HTMLElement>(`[data-stack-anchor="${id}"]`);
  if (anchor) return Math.round(anchor.getBoundingClientRect().top + (window.scrollY || 0));
  const el = document.getElementById(id);
  return el ? Math.round(el.getBoundingClientRect().top + (window.scrollY || 0)) : 0;
}

export function scrollToLandingSection(
  targetId: string,
  behavior: ScrollBehavior = 'smooth',
  onFocusAudit?: () => void,
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const cleanId = String(targetId || '').replace(/^#/, '');
  if (!cleanId) return;

  if (cleanId === 'track') {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  if (cleanId === 'brandAudit') {
    const srvAnchor = document.querySelector<HTMLElement>('[data-stack-anchor="services"]');
    if (srvAnchor) {
      const top = Math.max(0, Math.round(srvAnchor.getBoundingClientRect().top + window.scrollY - getNavHeight()));
      window.scrollTo({ top, behavior });
      window.setTimeout(() => {
        onFocusAudit?.();
        (window as unknown as { __servicesStage?: { focusAudit?: () => void } }).__servicesStage?.focusAudit?.();
      }, behavior === 'auto' ? 60 : 420);
      return;
    }
  }

  const anchor = document.querySelector<HTMLElement>(`[data-stack-anchor="${cleanId}"]`);
  if (anchor) {
    const top = Math.max(0, Math.round(anchor.getBoundingClientRect().top + window.scrollY - getNavHeight()));
    window.scrollTo({ top, behavior });
    return;
  }

  const el = document.getElementById(cleanId);
  if (el) {
    const parentCard = el.closest<HTMLElement>('.lp-stack-card');
    if (parentCard && parentCard.id) {
      const parentAnchor = document.querySelector<HTMLElement>(`[data-stack-anchor="${parentCard.id}"]`);
      if (parentAnchor) {
        const parentAnchorTop = parentAnchor.getBoundingClientRect().top + window.scrollY;
        const innerOffset = Math.max(0, el.getBoundingClientRect().top - parentCard.getBoundingClientRect().top);
        const top = Math.max(0, Math.round(parentAnchorTop + innerOffset - getNavHeight() - 16));
        window.scrollTo({ top, behavior });
        return;
      }
    }
    const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - getNavHeight()));
    window.scrollTo({ top, behavior });
  }
}

export function scrollToTrackProgress(u: number): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const t = document.getElementById('track');
  const clamped = Math.min(1, Math.max(0, u));
  const span = t ? Math.max(1, t.offsetHeight - window.innerHeight) : window.innerHeight * 8;
  window.scrollTo({ top: clamped * span, behavior: 'smooth' });
}
