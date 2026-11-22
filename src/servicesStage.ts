/**
 * Pure spatial choreography and runtime controller for Section 04
 * (04 · Full In-House Execution) — a 100vh kinetic stage combining a
 * Hero/Gallery-inspired 3D orbital service deck, floating morphing dock,
 * and inline Free Brand Audit theater panel.
 */

export interface StudioServiceItem {
  id: string;
  num: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  deliverables: string[];
  cadenceNote: string;
  scope: 'ADS' | 'CONTENT' | 'SEO' | 'BRANDING';
  ctaLabel: string;
  mediaKey: 'ads' | 'content' | 'seo' | 'branding';
}

export const STUDIO_SERVICES: StudioServiceItem[] = [
  {
    id: 'ads',
    num: '01',
    shortLabel: 'Ads',
    eyebrow: '01. Performance Ads',
    title: 'Paid Media & Funnel Creative',
    description:
      'We script, shoot, and test paid social creatives weekly so acquisition campaigns stay fresh and cost-per-lead keeps falling.',
    deliverables: ['Meta & Google Ads', 'Weekly Hook Variants', 'Retargeting Cutdowns', 'Monthly ROAS Audits'],
    cadenceNote: 'Weekly creative refresh · Full funnel tracking',
    scope: 'ADS',
    ctaLabel: 'Enquire about Ads',
    mediaKey: 'ads',
  },
  {
    id: 'content',
    num: '02',
    shortLabel: 'Content',
    eyebrow: '02. Content & Film',
    title: 'In-House Shoot & Reel Production',
    description:
      'Dedicated monthly shoot days, cinema lighting, motion design, and fast post-production tailored for high-retention reels and carousels.',
    deliverables: ['Monthly Shoot Days', '8–14 Reels / Month', 'Static Posts & Stories', 'Page Handling'],
    cadenceNote: '48-hour edit turnaround · Cinema-grade rig',
    scope: 'CONTENT',
    ctaLabel: 'Enquire about Content',
    mediaKey: 'content',
  },
  {
    id: 'seo',
    num: '03',
    shortLabel: 'SEO',
    eyebrow: '03. Search & SEO',
    title: 'Organic Search Architecture',
    description:
      'Technical site structure, regional search visibility across Chhattisgarh and India, and high-intent landing content that compounds monthly.',
    deliverables: ['Local & Regional SEO', 'Pillar Landing Pages', 'Technical Audits', 'Monthly Ranking PDF'],
    cadenceNote: 'Compounding intent traffic · Technical health',
    scope: 'SEO',
    ctaLabel: 'Enquire about SEO',
    mediaKey: 'seo',
  },
  {
    id: 'branding',
    num: '04',
    shortLabel: 'Branding',
    eyebrow: '04. Branding',
    title: 'Visual Identity & Launch Systems',
    description:
      'Cohesive typography, color systems, packaging visuals, and motion guidelines that make your brand immediately recognizable on every feed.',
    deliverables: ['Brand Guidelines', 'Visual Identity', 'Launch Direction', 'Social Design Systems'],
    cadenceNote: 'Distinctive feed language · Launch ready',
    scope: 'BRANDING',
    ctaLabel: 'Enquire about Branding',
    mediaKey: 'branding',
  },
];

export interface ServiceCardPose {
  x: number;
  y: number;
  z: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isActive: boolean;
}

/**
 * Safely wraps an arbitrary service index into [0, total - 1].
 */
export function wrapServiceIndex(index: number, total = STUDIO_SERVICES.length): number {
  const safeTotal = Math.max(1, Math.floor(total));
  if (!Number.isFinite(index)) return 0;
  return ((Math.trunc(index) % safeTotal) + safeTotal) % safeTotal;
}

/**
 * Computes the signed circular slot offset of `cardIndex` relative to `activeIndex`.
 * For 4 services returns one of: 0 (front), 1 (right), -1 (left), 2 (rear).
 */
export function computeRelativeOrbitSlot(
  cardIndex: number,
  activeIndex: number,
  total = STUDIO_SERVICES.length,
): number {
  const safeTotal = Math.max(1, Math.floor(total));
  const a = wrapServiceIndex(activeIndex, safeTotal);
  const c = wrapServiceIndex(cardIndex, safeTotal);
  let diff = c - a;
  const half = safeTotal / 2;
  if (diff > half) diff -= safeTotal;
  if (diff <= -half) diff += safeTotal;
  return diff;
}

/**
 * Computes the 3D orbital fan pose for each service plate, echoing the
 * curved perspective ribbon of the Hero and the depth staging of the Gallery.
 */
export function computeServiceCardPose(
  relativeSlot: number,
  stageWidth: number,
  reducedMotion = false,
): ServiceCardPose {
  const w = Number.isFinite(stageWidth) ? Math.max(320, stageWidth) : 680;
  const spread = Math.round(Math.min(182, Math.max(88, w * 0.24)));

  if (relativeSlot === 0) {
    return {
      x: 0,
      y: 0,
      z: 0,
      rotateY: 0,
      rotateZ: 0,
      scale: 1,
      opacity: 1,
      zIndex: 4,
      isActive: true,
    };
  }

  if (relativeSlot === 1 || relativeSlot === -1) {
    const dir = relativeSlot;
    return {
      x: dir * spread,
      y: reducedMotion ? 8 : 16,
      z: reducedMotion ? -60 : -135,
      rotateY: reducedMotion ? 0 : -dir * 22,
      rotateZ: reducedMotion ? 0 : dir * 3.2,
      scale: 0.85,
      opacity: 0.62,
      zIndex: 2,
      isActive: false,
    };
  }

  // Rear / opposite slot in the 4-card orbit
  return {
    x: 0,
    y: reducedMotion ? 16 : 30,
    z: reducedMotion ? -120 : -245,
    rotateY: 0,
    rotateZ: 0,
    scale: 0.72,
    opacity: 0.22,
    zIndex: 1,
    isActive: false,
  };
}

/**
 * Resolves a horizontal pointer drag distance into a step direction:
 * - Drag left (negative dx past threshold) -> +1 (advance to next service)
 * - Drag right (positive dx past threshold) -> -1 (go to previous service)
 * - Otherwise -> 0 (stay on active card)
 */
export function resolveSwipeDelta(dragDxPx: number, thresholdPx = 46): -1 | 0 | 1 {
  if (!Number.isFinite(dragDxPx)) return 0;
  const threshold = Math.max(12, thresholdPx);
  if (dragDxPx <= -threshold) return 1;
  if (dragDxPx >= threshold) return -1;
  return 0;
}

export interface InitServicesStageOptions {
  stageEl: HTMLElement;
  orbitEl: HTMLElement;
  dockTabsEl: HTMLElement;
  prevBtn: HTMLButtonElement | null;
  nextBtn: HTMLButtonElement | null;
  auditDockBtn: HTMLButtonElement | null;
  auditCardEl: HTMLElement | null;
  auditInputEl: HTMLInputElement | null;
  mediaMap: Record<StudioServiceItem['mediaKey'], string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gsap: any;
  reducedMotion: boolean;
  onEnquireScope: (scope: StudioServiceItem['scope']) => void;
}

/**
 * Mounts the 100vh kinetic 3D service stage, floating morphing dock,
 * pointer parallax, horizontal drag orbit, and Free Brand Audit focus pulse.
 */
export function initServicesStage(opts: InitServicesStageOptions) {
  const {
    stageEl,
    orbitEl,
    dockTabsEl,
    prevBtn,
    nextBtn,
    auditDockBtn,
    auditCardEl,
    auditInputEl,
    mediaMap,
    gsap,
    reducedMotion,
    onEnquireScope,
  } = opts;

  let activeIdx = 0;
  let autoTimer = 0;
  let isHoveringStage = false;
  let isAuditFocused = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragDx = 0;
  let dragPointerId = -1;
  let auditPulseTimer = 0;

  orbitEl.innerHTML = '';
  dockTabsEl.innerHTML = '';

  const cardEls: HTMLElement[] = [];
  const dockButtons: HTMLButtonElement[] = [];

  STUDIO_SERVICES.forEach((srv, idx) => {
    // 1. Build 3D orbital service card
    const card = document.createElement('article');
    card.className = 'srv-orbit-card';
    card.dataset.serviceId = srv.id;
    card.dataset.serviceIndex = String(idx);
    card.setAttribute('aria-label', `${srv.eyebrow}: ${srv.title}`);

    const media = document.createElement('div');
    media.className = 'srv-card-media';

    const img = document.createElement('img');
    img.src = mediaMap[srv.mediaKey];
    img.alt = `${srv.title} — Kyron Productions`;
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.draggable = false;

    const scrim = document.createElement('div');
    scrim.className = 'srv-card-scrim';
    scrim.setAttribute('aria-hidden', 'true');

    const numOverlay = document.createElement('div');
    numOverlay.className = 'srv-card-num';
    numOverlay.textContent = srv.eyebrow;

    const cadenceOverlay = document.createElement('div');
    cadenceOverlay.className = 'srv-card-cadence';
    cadenceOverlay.textContent = srv.cadenceNote;

    media.append(img, scrim, numOverlay, cadenceOverlay);

    const body = document.createElement('div');
    body.className = 'srv-card-body';

    const titleEl = document.createElement('h3');
    titleEl.className = 'srv-card-title';
    titleEl.textContent = srv.title;

    const descEl = document.createElement('p');
    descEl.className = 'srv-card-desc';
    descEl.textContent = srv.description;

    const listEl = document.createElement('div');
    listEl.className = 'srv-card-list';
    listEl.textContent = srv.deliverables.join(' · ');

    const foot = document.createElement('div');
    foot.className = 'srv-card-foot';

    const enquireBtn = document.createElement('button');
    enquireBtn.type = 'button';
    enquireBtn.className = 'srv-card-cta';
    enquireBtn.dataset.enquireScope = srv.scope;
    enquireBtn.textContent = `${srv.ctaLabel} →`;
    enquireBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (idx !== activeIdx) {
        select(idx);
        return;
      }
      onEnquireScope(srv.scope);
    });

    const stepMeta = document.createElement('span');
    stepMeta.className = 'srv-card-step';
    stepMeta.textContent = `${srv.num} / 0${STUDIO_SERVICES.length}`;

    foot.append(enquireBtn, stepMeta);
    body.append(titleEl, descEl, listEl, foot);
    card.append(media, body);

    card.addEventListener('click', () => {
      if (Math.abs(dragDx) > 10) return;
      if (idx !== activeIdx) {
        select(idx);
      }
    });

    orbitEl.appendChild(card);
    cardEls.push(card);

    // 2. Build Gallery-style morphing dock tab button
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'kp-dock-tab srv-dock-tab';
    tab.dataset.srvIdx = String(idx);
    tab.dataset.srvId = srv.id;
    tab.setAttribute('aria-label', `View ${srv.eyebrow}`);
    tab.innerHTML = `<span class="kp-dock-lbl">${srv.shortLabel}</span><span class="kp-dock-num">${srv.num}</span>`;
    tab.addEventListener('click', () => select(idx));
    dockTabsEl.appendChild(tab);
    dockButtons.push(tab);
  });

  function layoutCards(immediate = false, extraDragX = 0) {
    const stageW = orbitEl.clientWidth || 660;
    cardEls.forEach((card, idx) => {
      const slot = computeRelativeOrbitSlot(idx, activeIdx, STUDIO_SERVICES.length);
      const pose = computeServiceCardPose(slot, stageW, reducedMotion);
      const dragShift = slot === 0 ? extraDragX * 0.45 : extraDragX * 0.18;

      card.classList.toggle('is-active', pose.isActive);
      card.setAttribute('aria-current', pose.isActive ? 'true' : 'false');
      card.style.zIndex = String(pose.zIndex);

      if (immediate || reducedMotion) {
        gsap.killTweensOf(card);
        gsap.set(card, {
          x: pose.x + dragShift,
          y: pose.y,
          z: pose.z,
          rotateY: pose.rotateY,
          rotateZ: pose.rotateZ,
          scale: pose.scale,
          opacity: pose.opacity,
          force3D: true,
        });
      } else {
        gsap.to(card, {
          x: pose.x + dragShift,
          y: pose.y,
          z: pose.z,
          rotateY: pose.rotateY,
          rotateZ: pose.rotateZ,
          scale: pose.scale,
          opacity: pose.opacity,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: 'auto',
          force3D: true,
        });
      }
    });

    dockButtons.forEach((btn, idx) => {
      const isAct = idx === activeIdx;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
  }

  function select(nextIdx: number, immediate = false) {
    activeIdx = wrapServiceIndex(nextIdx, STUDIO_SERVICES.length);
    layoutCards(immediate, 0);
    restartAutoOrbit();
  }

  function next() {
    select(activeIdx + 1);
  }

  function prev() {
    select(activeIdx - 1);
  }

  function focusAudit() {
    if (!auditCardEl) return;
    auditCardEl.classList.remove('audit-pulse');
    void auditCardEl.offsetWidth;
    auditCardEl.classList.add('audit-pulse');
    clearTimeout(auditPulseTimer);
    auditPulseTimer = window.setTimeout(() => {
      auditCardEl.classList.remove('audit-pulse');
    }, 1100);
    auditInputEl?.focus({ preventScroll: true });
  }

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);
  auditDockBtn?.addEventListener('click', focusAudit);

  // Subtle 3D pointer parallax on the orbital stage (echoes Hero & Gallery sphere depth)
  const onStagePointerMove = (e: PointerEvent) => {
    if (reducedMotion || isDragging || e.pointerType === 'touch') return;
    const rect = orbitEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    gsap.to(orbitEl, {
      rotateY: nx * 4.5,
      rotateX: -ny * 3.2,
      duration: 0.65,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const onStagePointerLeave = () => {
    isHoveringStage = false;
    if (!reducedMotion) {
      gsap.to(orbitEl, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const onStagePointerEnter = () => {
    isHoveringStage = true;
  };

  // Horizontal drag-to-orbit interaction on the 3D deck
  const onOrbitPointerDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, a, input')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragDx = 0;
    dragPointerId = e.pointerId;
    orbitEl.classList.add('dragging');
    try {
      orbitEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without capture target
    }
  };

  const onOrbitPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    dragDx = e.clientX - dragStartX;
    layoutCards(true, dragDx);
  };

  const finishDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    orbitEl.classList.remove('dragging');
    if (dragPointerId >= 0) {
      try {
        orbitEl.releasePointerCapture(dragPointerId);
      } catch {
        // Ignore if capture already released
      }
      dragPointerId = -1;
    }
    const step = resolveSwipeDelta(dragDx, 46);
    if (step !== 0) {
      select(activeIdx + step);
    } else {
      layoutCards(false, 0);
    }
    window.setTimeout(() => {
      dragDx = 0;
    }, 30);
  };

  stageEl.addEventListener('pointerenter', onStagePointerEnter);
  stageEl.addEventListener('pointermove', onStagePointerMove);
  stageEl.addEventListener('pointerleave', onStagePointerLeave);

  orbitEl.addEventListener('pointerdown', onOrbitPointerDown);
  orbitEl.addEventListener('pointermove', onOrbitPointerMove);
  orbitEl.addEventListener('pointerup', finishDrag);
  orbitEl.addEventListener('pointercancel', finishDrag);

  // Keyboard navigation when focused inside stage (skip while typing in inputs)
  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };
  stageEl.addEventListener('keydown', onKeyDown);

  const onAuditFocusIn = () => {
    isAuditFocused = true;
  };
  const onAuditFocusOut = () => {
    isAuditFocused = false;
  };
  auditCardEl?.addEventListener('focusin', onAuditFocusIn);
  auditCardEl?.addEventListener('focusout', onAuditFocusOut);

  const onResize = () => layoutCards(true, 0);
  window.addEventListener('resize', onResize, { passive: true });

  // Gentle auto-orbit while stage is visible and idle
  let stageInView = false;
  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          entries => {
            stageInView = Boolean(entries[0]?.isIntersecting);
          },
          { threshold: 0.35 },
        )
      : null;
  io?.observe(stageEl);

  function restartAutoOrbit() {
    clearInterval(autoTimer);
    if (reducedMotion) return;
    autoTimer = window.setInterval(() => {
      if (stageInView && !isHoveringStage && !isDragging && !isAuditFocused) {
        activeIdx = wrapServiceIndex(activeIdx + 1, STUDIO_SERVICES.length);
        layoutCards(false, 0);
      }
    }, 6500);
  }

  restartAutoOrbit();

  // Initial immediate placement
  layoutCards(true, 0);

  return {
    select,
    next,
    prev,
    focusAudit,
    getState: () => ({
      activeIndex: activeIdx,
      activeId: STUDIO_SERVICES[activeIdx].id,
      activeTitle: STUDIO_SERVICES[activeIdx].title,
      activeScope: STUDIO_SERVICES[activeIdx].scope,
      total: STUDIO_SERVICES.length,
    }),
    dispose: () => {
      clearInterval(autoTimer);
      clearTimeout(auditPulseTimer);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      stageEl.removeEventListener('pointerenter', onStagePointerEnter);
      stageEl.removeEventListener('pointermove', onStagePointerMove);
      stageEl.removeEventListener('pointerleave', onStagePointerLeave);
      stageEl.removeEventListener('keydown', onKeyDown);
      orbitEl.removeEventListener('pointerdown', onOrbitPointerDown);
      orbitEl.removeEventListener('pointermove', onOrbitPointerMove);
      orbitEl.removeEventListener('pointerup', finishDrag);
      orbitEl.removeEventListener('pointercancel', finishDrag);
      auditCardEl?.removeEventListener('focusin', onAuditFocusIn);
      auditCardEl?.removeEventListener('focusout', onAuditFocusOut);
    },
  };
}
