/**
 * Smooth GSAP + ScrollTrigger section fade/lift transitions and editorial
 * navbar sliding active-underline controller.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initSmoothScrollFades(gsap: any, ScrollTrigger: any, onProofVisible?: () => void): () => void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    el => !el.closest('.lp-stack-card'),
  );
  if (targets.length === 0) return () => {};

  if (reducedMotion || !gsap || !ScrollTrigger) {
    for (const el of targets) {
      el.classList.add('in');
      el.style.opacity = '1';
      el.style.transform = 'none';
      if (el.id === 'studioProofRow' && onProofVisible) onProofVisible();
    }
    return () => {};
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const triggers: any[] = [];

  for (const el of targets) {
    const delayStep = Number(el.dataset.delay || '0');
    const delay = Math.min(0.24, delayStep * 0.08);

    // Check if already above fold on initial load
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add('in');
      gsap.set(el, { opacity: 1, y: 0 });
      if (el.id === 'studioProofRow' && onProofVisible) onProofVisible();
      continue;
    }

    gsap.set(el, { opacity: 0, y: 26 });

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        el.classList.add('in');
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.78,
          delay,
          ease: 'power3.out',
          clearProps: el.classList.contains('lp-proj-card') ? 'y' : 'transform',
        });
        if (el.id === 'studioProofRow' && onProofVisible) onProofVisible();
      },
    });
    triggers.push(st);
  }

  // Gentle scroll-scrubbed section fade only for non-stacked sections (stacked cards use physical sheet recession)
  const sections = Array.from(document.querySelectorAll<HTMLElement>('.lp-sec:not(.lp-stack-card)'));
  for (const sec of sections) {
    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top 95%',
      end: 'top 55%',
      scrub: 0.55,
      onUpdate: (self: { progress: number }) => {
        const p = Math.max(0, Math.min(1, self.progress));
        sec.style.opacity = String(Number((0.35 + p * 0.65).toFixed(3)));
      },
      onLeave: () => {
        sec.style.opacity = '1';
      },
      onEnterBack: () => {
        sec.style.opacity = '1';
      },
    });
    triggers.push(st);
  }

  return () => {
    for (const st of triggers) {
      if (st && typeof st.kill === 'function') st.kill();
    }
  };
}

/**
 * Animates the sliding violet underline indicator smoothly beneath the active
 * navigation link in the redesigned editorial top bar.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createNavUnderlineController(gsap: any, navEl: HTMLElement | null, indicatorEl: HTMLElement | null) {
  let currentLink: HTMLElement | null = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function moveTo(link: HTMLElement | null, instant = false) {
    if (!navEl || !indicatorEl || !link) return;
    if (window.innerWidth <= 760) {
      indicatorEl.style.opacity = '0';
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const width = linkRect.width;
    if (width <= 0) return;

    if (instant || reducedMotion || !gsap) {
      indicatorEl.style.opacity = '1';
      indicatorEl.style.width = `${width}px`;
      indicatorEl.style.transform = `translate3d(${x}px, 0, 0)`;
      return;
    }

    gsap.to(indicatorEl, {
      x,
      width,
      opacity: 1,
      duration: 0.36,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  return {
    setActive: (link: HTMLElement | null, instant = false) => {
      if (link === currentLink && !instant) return;
      currentLink = link;
      moveTo(link, instant);
    },
    preview: (link: HTMLElement | null) => {
      moveTo(link || currentLink, false);
    },
    refresh: () => {
      moveTo(currentLink, true);
    },
  };
}
