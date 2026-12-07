'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Clapperboard,
  Palette,
  Play,
  Search,
  Target,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  STUDIO_SERVICES,
  SERVICE_MEDIA_MAP,
  computeRelativeOrbitSlot,
  computeServiceCardPose,
  resolveSwipeDelta,
  wrapServiceIndex,
} from '@/lib/animations/servicesStage';
import { FREE_BRAND_AUDIT_COPY, validateBrandAudit } from '@/lib/utils/brandAudit';
import { submitStudioLead } from '@/lib/utils/submitLead';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

function ServiceScopeIcon({ scope }: { scope: string }) {
  switch (scope) {
    case 'ADS':
      return <TrendingUp size={13} strokeWidth={2.2} aria-hidden="true" />;
    case 'CONTENT':
      return <Clapperboard size={13} strokeWidth={2.2} aria-hidden="true" />;
    case 'SEO':
      return <Search size={13} strokeWidth={2.2} aria-hidden="true" />;
    default:
      return <Palette size={13} strokeWidth={2.2} aria-hidden="true" />;
  }
}

export function ServicesSection() {
  const { enquireWithScope, registerAuditFocusHandler } = useStudioUI();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [auditPulse, setAuditPulse] = useState(false);

  const [auditHandle, setAuditHandle] = useState('');
  const [auditContact, setAuditContact] = useState('');
  const [auditTrap, setAuditTrap] = useState('');
  const [auditSubmitting, setAuditSubmitting] = useState(false);
  const [auditErr, setAuditErr] = useState('');
  const [auditOk, setAuditOk] = useState('');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const orbitRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const auditCardRef = useRef<HTMLElement | null>(null);
  const auditInputRef = useRef<HTMLInputElement | null>(null);

  const activeIdxRef = useRef(0);
  const isHoveringRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isAuditFocusedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragDxRef = useRef(0);
  const dragPointerIdRef = useRef(-1);
  const stageInViewRef = useRef(false);
  const autoTimerRef = useRef(0);
  const auditPulseTimerRef = useRef(0);

  const layoutCards = useCallback((immediate = false, extraDragX = 0) => {
    const orbitEl = orbitRef.current;
    if (!orbitEl) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageW = orbitEl.clientWidth || 660;
    const curActive = activeIdxRef.current;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const slot = computeRelativeOrbitSlot(idx, curActive, STUDIO_SERVICES.length);
      const pose = computeServiceCardPose(slot, stageW, reducedMotion);
      const dragShift = slot === 0 ? extraDragX * 0.45 : extraDragX * 0.18;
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
  }, []);

  const restartAutoOrbit = useCallback(() => {
    window.clearInterval(autoTimerRef.current);
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    autoTimerRef.current = window.setInterval(() => {
      if (
        stageInViewRef.current &&
        !isHoveringRef.current &&
        !isDraggingRef.current &&
        !isAuditFocusedRef.current
      ) {
        setActiveIdx(prev => wrapServiceIndex(prev + 1, STUDIO_SERVICES.length));
      }
    }, 6500);
  }, []);

  const selectService = useCallback(
    (nextIdx: number) => {
      const wrapped = wrapServiceIndex(nextIdx, STUDIO_SERVICES.length);
      setActiveIdx(wrapped);
      restartAutoOrbit();
    },
    [restartAutoOrbit],
  );

  const focusAudit = useCallback(() => {
    setAuditPulse(false);
    requestAnimationFrame(() => {
      setAuditPulse(true);
      window.clearTimeout(auditPulseTimerRef.current);
      auditPulseTimerRef.current = window.setTimeout(() => setAuditPulse(false), 1100);
    });
    auditInputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    activeIdxRef.current = activeIdx;
    layoutCards(false, 0);
  }, [activeIdx, layoutCards]);

  useEffect(() => {
    registerAuditFocusHandler(focusAudit);
    layoutCards(true, 0);
    restartAutoOrbit();

    const stageEl = stageRef.current;
    const io =
      stageEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              stageInViewRef.current = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.35 },
          )
        : null;
    if (stageEl && io) io.observe(stageEl);

    const onResize = () => layoutCards(true, 0);
    window.addEventListener('resize', onResize, { passive: true });

    (window as unknown as Record<string, unknown>).__servicesStage = {
      select: selectService,
      next: () => selectService(activeIdxRef.current + 1),
      prev: () => selectService(activeIdxRef.current - 1),
      focusAudit,
      getState: () => {
        const cur = STUDIO_SERVICES[activeIdxRef.current];
        return {
          activeIndex: activeIdxRef.current,
          activeId: cur.id,
          activeTitle: cur.title,
          activeScope: cur.scope,
          total: STUDIO_SERVICES.length,
        };
      },
    };

    return () => {
      registerAuditFocusHandler(null);
      window.clearInterval(autoTimerRef.current);
      window.clearTimeout(auditPulseTimerRef.current);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [focusAudit, layoutCards, registerAuditFocusHandler, restartAutoOrbit, selectService]);

  const handleOrbitPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input')) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragDxRef.current = 0;
    dragPointerIdRef.current = e.pointerId;
    try {
      orbitRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without capture target
    }
  };

  const handleOrbitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    dragDxRef.current = e.clientX - dragStartXRef.current;
    layoutCards(true, dragDxRef.current);
  };

  const finishDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (dragPointerIdRef.current >= 0) {
      try {
        orbitRef.current?.releasePointerCapture(dragPointerIdRef.current);
      } catch {
        // Ignore if already released
      }
      dragPointerIdRef.current = -1;
    }
    const step = resolveSwipeDelta(dragDxRef.current, 46);
    if (step !== 0) {
      selectService(activeIdxRef.current + step);
    } else {
      layoutCards(false, 0);
    }
    window.setTimeout(() => {
      dragDxRef.current = 0;
    }, 30);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const orbitEl = orbitRef.current;
    if (!orbitEl || isDraggingRef.current || e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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

  const handleStagePointerLeave = () => {
    isHoveringRef.current = false;
    const orbitEl = orbitRef.current;
    if (orbitEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(orbitEl, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectService(activeIdxRef.current + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectService(activeIdxRef.current - 1);
    }
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (auditSubmitting) return;
    const res = validateBrandAudit({
      pageHandle: auditHandle,
      contact: auditContact,
    });
    if (!res.valid) {
      setAuditErr(res.error || 'Please check your page handle and contact info.');
      setAuditOk('');
      return;
    }
    const localMsg = `Audit requested for ${res.normalizedHandle}. Our strategists at Kyron Productions will review your content, profile, and competition and send honest notes to ${res.normalizedContact} within 24 hours — no pitch attached.`;
    setAuditErr('');
    setAuditSubmitting(true);
    const apiRes = await submitStudioLead(
      {
        type: 'audit',
        handle: auditHandle,
        contact: auditContact,
        companyWebsite: auditTrap,
      },
      localMsg,
    );
    setAuditSubmitting(false);
    if (!apiRes.ok) {
      setAuditErr(apiRes.error);
      setAuditOk('');
      return;
    }
    setAuditOk(apiRes.message);
  };

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="services" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="services" aria-labelledby="services-heading">
        <div className="lp-stack-surface">
          <div
            ref={stageRef}
            id="kpServicesStage"
            onPointerEnter={() => {
              isHoveringRef.current = true;
            }}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
            onKeyDown={handleStageKeyDown}
          >
            <div className="srv-stage-ambient" aria-hidden="true">
              <div className="srv-orbit-ring" />
              <div className="srv-orbit-ring ring-b" />
            </div>

            <header className="srv-stage-top">
              <div>
                <div className="srv-stage-kicker">04 · Full In-House Execution</div>
                <h2 className="srv-stage-h2" id="services-heading">
                  What we offer &amp; <em>Free Brand Audit.</em>
                </h2>
              </div>
              <div className="srv-stage-hint" aria-hidden="true">
                DRAG OR SELECT A DISCIPLINE · 01–04
              </div>
            </header>

            <div className="srv-stage-main">
              <div
                className="srv-orbit-wrap"
                aria-label="Interactive 3D showcase of studio services"
              >
                <div
                  ref={orbitRef}
                  id="srvOrbitStage"
                  className={isDragging ? 'dragging' : ''}
                  role="region"
                  aria-label="In-house studio disciplines"
                  onPointerDown={handleOrbitPointerDown}
                  onPointerMove={handleOrbitPointerMove}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                >
                  {STUDIO_SERVICES.map((srv, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <article
                        key={srv.id}
                        ref={el => {
                          cardRefs.current[idx] = el;
                        }}
                        className={`srv-orbit-card${isActive ? ' is-active' : ''}`}
                        data-service-id={srv.id}
                        data-service-index={idx}
                        aria-label={`${srv.eyebrow}: ${srv.title}`}
                        aria-current={isActive ? 'true' : 'false'}
                        onClick={() => {
                          if (Math.abs(dragDxRef.current) > 10) return;
                          if (idx !== activeIdx) selectService(idx);
                        }}
                      >
                        <div className="srv-card-media">
                          <Image
                            src={SERVICE_MEDIA_MAP[srv.mediaKey]}
                            alt={`${srv.title} — Kyron Productions`}
                            fill
                            sizes="(max-width: 760px) 94vw, 436px"
                            style={{ objectFit: 'cover' }}
                            draggable={false}
                          />
                          <div className="srv-card-scrim" aria-hidden="true" />
                          <div className="srv-card-num">
                            <ServiceScopeIcon scope={srv.scope} />
                            <span>{srv.eyebrow}</span>
                          </div>
                          <div className="srv-card-cadence">{srv.cadenceNote}</div>
                        </div>
                        <div className="srv-card-body">
                          <h3 className="srv-card-title">{srv.title}</h3>
                          <p className="srv-card-desc">{srv.description}</p>
                          <div className="srv-card-list">{srv.deliverables.join(' · ')}</div>
                          <div className="srv-card-foot">
                            <button
                              type="button"
                              className="srv-card-cta"
                              data-enquire-scope={srv.scope}
                              onClick={e => {
                                e.stopPropagation();
                                if (idx !== activeIdx) {
                                  selectService(idx);
                                  return;
                                }
                                enquireWithScope(srv.scope);
                              }}
                            >
                              {srv.ctaLabel} →
                            </button>
                            <span className="srv-card-step">
                              {srv.num} / 0{STUDIO_SERVICES.length}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              <aside
                ref={auditCardRef}
                className={`audit-theater${auditPulse ? ' audit-pulse' : ''}`}
                id="brandAudit"
                aria-labelledby="brand-audit-heading"
                onFocus={() => {
                  isAuditFocusedRef.current = true;
                }}
                onBlur={() => {
                  isAuditFocusedRef.current = false;
                }}
              >
                <div className="audit-eyebrow">{FREE_BRAND_AUDIT_COPY.eyebrow}</div>
                <h3 className="audit-title" id="brand-audit-heading">
                  Free Brand <em>Audit</em>
                </h3>
                <p className="audit-desc">{FREE_BRAND_AUDIT_COPY.description}</p>
                <div className="audit-pillars" aria-label="What we review">
                  <span>
                    <Play size={11} strokeWidth={2.2} aria-hidden="true" /> Content &amp; Reel Hooks
                  </span>
                  <i>·</i>
                  <span>
                    <UserCheck size={11} strokeWidth={2.2} aria-hidden="true" /> Profile Positioning
                  </span>
                  <i>·</i>
                  <span>
                    <Target size={11} strokeWidth={2.2} aria-hidden="true" /> Competitor Gap
                  </span>
                </div>
                <form
                  className="audit-form"
                  id="brandAuditForm"
                  noValidate
                  onSubmit={handleAuditSubmit}
                >
                  <input
                    type="text"
                    name="companyWebsite"
                    tabIndex={-1}
                    autoComplete="off"
                    value={auditTrap}
                    onChange={e => setAuditTrap(e.target.value)}
                    aria-hidden="true"
                    style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
                  />
                  <div className="audit-form-grid">
                    <div className="dr-field">
                      <label htmlFor="auditHandle">INSTAGRAM PAGE OR HANDLE</label>
                      <input
                        ref={auditInputRef}
                        id="auditHandle"
                        type="text"
                        placeholder="@yourbrand or instagram.com/..."
                        value={auditHandle}
                        onChange={e => setAuditHandle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="dr-field">
                      <label htmlFor="auditContact">EMAIL OR WHATSAPP</label>
                      <input
                        id="auditContact"
                        type="text"
                        placeholder="name@brand.com or +91..."
                        value={auditContact}
                        onChange={e => setAuditContact(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="dr-err" id="auditErr" hidden={!auditErr}>
                    {auditErr}
                  </div>
                  <div className="dr-ok" id="auditOk" hidden={!auditOk}>
                    {auditOk}
                  </div>
                  <button
                    type="submit"
                    className="dr-cta"
                    id="auditSubmitBtn"
                    disabled={auditSubmitting}
                  >
                    {auditSubmitting ? 'Sending audit request…' : `${FREE_BRAND_AUDIT_COPY.ctaLabel} →`}
                  </button>
                </form>
              </aside>
            </div>

            <nav id="srvDock" aria-label="Services stage controls">
              <span className="srv-dock-brand">KYRON · 04</span>
              <span className="kp-dock-sep" aria-hidden="true" />
              <button
                type="button"
                className="srv-dock-arrow"
                id="srvPrevBtn"
                aria-label="Previous discipline"
                onClick={() => selectService(activeIdx - 1)}
              >
                ←
              </button>
              <div className="kp-dock-tabs" id="srvDockTabs">
                {STUDIO_SERVICES.map((srv, idx) => {
                  const isAct = idx === activeIdx;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      className={`kp-dock-tab srv-dock-tab${isAct ? ' active' : ''}`}
                      data-srv-idx={idx}
                      data-srv-id={srv.id}
                      aria-label={`View ${srv.eyebrow}`}
                      aria-pressed={isAct}
                      onClick={() => selectService(idx)}
                    >
                      <span className="kp-dock-lbl">{srv.shortLabel}</span>
                      <span className="kp-dock-num">{srv.num}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="srv-dock-arrow"
                id="srvNextBtn"
                aria-label="Next discipline"
                onClick={() => selectService(activeIdx + 1)}
              >
                →
              </button>
              <span className="kp-dock-sep" aria-hidden="true" />
              <button
                type="button"
                className="srv-dock-audit-btn"
                id="srvAuditDockBtn"
                onClick={focusAudit}
              >
                Free Audit
              </button>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
