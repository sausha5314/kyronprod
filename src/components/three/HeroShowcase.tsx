'use client';

import { useEffect, useRef, useState } from 'react';
import { initHeroShowcase, type HeroShowcaseController } from '@/lib/three/heroShowcase';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function HeroShowcase() {
  const { openDrawer, scrollToSection, registerSelectedCardGetter } = useStudioUI();
  const [webglFallback, setWebglFallback] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const l1Ref = useRef<HTMLDivElement | null>(null);
  const l2Ref = useRef<HTMLDivElement | null>(null);
  const capRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const crossRef = useRef<HTMLDivElement | null>(null);
  const locRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const heroScrollCueRef = useRef<HTMLDivElement | null>(null);
  const stageCueRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const caseBtnRef = useRef<HTMLButtonElement | null>(null);
  const controllerRef = useRef<HeroShowcaseController | null>(null);

  useEffect(() => {
    if (
      !trackRef.current ||
      !stageRef.current ||
      !canvasRef.current ||
      !l1Ref.current ||
      !l2Ref.current ||
      !capRef.current ||
      !glowRef.current ||
      !crossRef.current ||
      !locRef.current ||
      !ruleRef.current ||
      !heroScrollCueRef.current ||
      !stageCueRef.current ||
      !nameRef.current ||
      !caseBtnRef.current
    ) {
      return;
    }

    const ctrl = initHeroShowcase({
      trackEl: trackRef.current,
      stageEl: stageRef.current,
      canvasEl: canvasRef.current,
      l1El: l1Ref.current,
      l2El: l2Ref.current,
      capEl: capRef.current,
      glowEl: glowRef.current,
      crossEl: crossRef.current,
      locEl: locRef.current,
      ruleEl: ruleRef.current,
      heroScrollCueEl: heroScrollCueRef.current,
      stageCueEl: stageCueRef.current,
      nameEl: nameRef.current,
      caseBtnEl: caseBtnRef.current,
      onOpenCaseStudy: idx => openDrawer('case', idx),
      onWebGlFallback: () => setWebglFallback(true),
    });

    controllerRef.current = ctrl;
    registerSelectedCardGetter(() => ctrl.getSelectedIndex());

    return () => {
      registerSelectedCardGetter(null);
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, [openDrawer, registerSelectedCardGetter]);

  return (
    <div ref={trackRef} id="track">
      <main ref={stageRef} className="stage" id="stage">
        <h1 aria-label="Kyron Productions">
          <div ref={l1Ref} className="hl" id="l1" aria-hidden="true">
            <span>KYRON</span>
          </div>
          <div ref={l2Ref} className="hl" id="l2" aria-hidden="true">
            <span>PRODUCTIONS</span>
          </div>
        </h1>
        <div ref={capRef} id="cap">
          We grow brands, not just pages.
        </div>
        <div ref={glowRef} id="glow" />
        <div ref={crossRef} id="cross">
          <i>+</i>
        </div>
        <div ref={locRef} id="loc">
          BHILAI · RAIPUR · CHHATTISGARH
        </div>
        <div ref={ruleRef} id="rule" />
        <canvas ref={canvasRef} id="gl" />
        {webglFallback && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
              font: '500 12px var(--font-mono-plex)',
              color: 'var(--mid)',
            }}
          >
            3D WebGL preview unavailable in this browser — scroll below to explore studio work.
          </div>
        )}
        <div ref={heroScrollCueRef} id="heroScrollCue" aria-hidden="true">
          <span>SCROLL TO EXPLORE SHOWCASE</span>
          <i />
        </div>
        <div ref={stageCueRef} id="stageCue">
          <div className="stage-pager">
            <button
              type="button"
              id="prevBtn"
              aria-label="Previous showcase step"
              onClick={() => controllerRef.current?.prevStop()}
            >
              ←
            </button>
            <button
              type="button"
              id="nextBtn"
              aria-label="Next showcase step"
              onClick={() => controllerRef.current?.nextStop()}
            >
              →
            </button>
            <button
              type="button"
              className="stage-audit-btn"
              id="stageAuditBtn"
              onClick={() => {
                scrollToSection('brandAudit');
                document.getElementById('auditHandle')?.focus({ preventScroll: true });
              }}
            >
              FREE AUDIT →
            </button>
          </div>
          <a
            href="#about"
            className="stage-next-link"
            id="stageNextLink"
            onClick={e => {
              e.preventDefault();
              scrollToSection('about');
            }}
          >
            CONTINUE TO STUDIO <em>↓</em>
          </a>
          <button
            type="button"
            className="stage-pkg-btn"
            id="pkgBtn"
            onClick={() => openDrawer('growth')}
          >
            GROWTH PACKAGES →
          </button>
        </div>
        <div ref={nameRef} id="name" />
        <button ref={caseBtnRef} type="button" id="caseBtn" hidden>
          VIEW CASE STUDY<span>→</span>
        </button>
      </main>
    </div>
  );
}
