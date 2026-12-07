'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { initProjectsSphereGallery } from '@/lib/three/projectsSphereGallery';
import { FEATURED_REELS } from '@/data/reelsAndClients';
import { SITE_CONFIG } from '@/config/site';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function ProjectsSection() {
  const { openDrawer, scrollToSection, enquireAboutFilm, lightboxElsRef } = useStudioUI();
  const [playingReelIds, setPlayingReelIds] = useState<Record<string, boolean>>({});
  const reelVideoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const reelCardRefs = useRef<Record<string, HTMLElement | null>>({});

  const theaterRef = useRef<HTMLDivElement | null>(null);
  const viewSphereRef = useRef<HTMLDivElement | null>(null);
  const viewIndexRef = useRef<HTMLDivElement | null>(null);
  const viewReelsRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const captionTitleRef = useRef<HTMLSpanElement | null>(null);
  const captionCatRef = useRef<HTMLSpanElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const cursorLabelRef = useRef<HTMLDivElement | null>(null);
  const overviewRef = useRef<HTMLDivElement | null>(null);
  const overviewTitleRef = useRef<HTMLHeadingElement | null>(null);
  const overviewMetaRef = useRef<HTMLDivElement | null>(null);
  const overviewDescRef = useRef<HTMLParagraphElement | null>(null);
  const overviewCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const zoomActionsRef = useRef<HTMLDivElement | null>(null);
  const zoomOverviewBtnRef = useRef<HTMLButtonElement | null>(null);
  const zoomCollapseBtnRef = useRef<HTMLButtonElement | null>(null);
  const indexGridRef = useRef<HTMLDivElement | null>(null);
  const indexViewBubbleRef = useRef<HTMLDivElement | null>(null);
  const dockRef = useRef<HTMLElement | null>(null);
  const dockMenuPanelRef = useRef<HTMLDivElement | null>(null);
  const dockMenuBtnRef = useRef<HTMLButtonElement | null>(null);

  const galleryCtrlRef = useRef<ReturnType<typeof initProjectsSphereGallery> | null>(null);

  useEffect(() => {
    const lb = lightboxElsRef.current;
    if (
      !theaterRef.current ||
      !canvasWrapRef.current ||
      !captionTitleRef.current ||
      !captionCatRef.current ||
      !hintRef.current ||
      !cursorLabelRef.current ||
      !overviewRef.current ||
      !overviewTitleRef.current ||
      !overviewMetaRef.current ||
      !overviewDescRef.current ||
      !overviewCloseBtnRef.current ||
      !zoomActionsRef.current ||
      !zoomOverviewBtnRef.current ||
      !zoomCollapseBtnRef.current ||
      !indexGridRef.current ||
      !indexViewBubbleRef.current ||
      !lb.root ||
      !lb.video ||
      !lb.title ||
      !lb.meta ||
      !lb.desc ||
      !lb.closeBtn ||
      !dockRef.current ||
      !dockMenuPanelRef.current ||
      !dockMenuBtnRef.current ||
      !viewSphereRef.current ||
      !viewIndexRef.current ||
      !viewReelsRef.current
    ) {
      return;
    }

    const kpGallery = initProjectsSphereGallery({
      THREE,
      theaterEl: theaterRef.current,
      canvasWrapEl: canvasWrapRef.current,
      captionTitleEl: captionTitleRef.current,
      captionCatEl: captionCatRef.current,
      hintEl: hintRef.current,
      cursorLabelEl: cursorLabelRef.current,
      overviewEl: overviewRef.current,
      overviewTitleEl: overviewTitleRef.current,
      overviewMetaEl: overviewMetaRef.current,
      overviewDescEl: overviewDescRef.current,
      overviewCloseBtn: overviewCloseBtnRef.current,
      zoomActionsEl: zoomActionsRef.current,
      zoomOverviewBtn: zoomOverviewBtnRef.current,
      zoomCollapseBtn: zoomCollapseBtnRef.current,
      indexGridEl: indexGridRef.current,
      indexViewBubbleEl: indexViewBubbleRef.current,
      lightboxEl: lb.root,
      lightboxVideoEl: lb.video,
      lightboxTitleEl: lb.title,
      lightboxMetaEl: lb.meta,
      lightboxDescEl: lb.desc,
      lightboxCloseBtn: lb.closeBtn,
      dockEl: dockRef.current,
      dockMenuPanelEl: dockMenuPanelRef.current,
      dockMenuBtnEl: dockMenuBtnRef.current,
      viewPanels: {
        sphere: viewSphereRef.current,
        index: viewIndexRef.current,
        reels: viewReelsRef.current,
      },
      gsap,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });

    galleryCtrlRef.current = kpGallery;
    (window as unknown as Record<string, unknown>).__kpGallery = kpGallery;

    return () => {
      kpGallery.dispose();
      galleryCtrlRef.current = null;
    };
  }, [lightboxElsRef]);

  const handleEnquireAboutFilm = (title: string) => {
    galleryCtrlRef.current?.closeLightbox();
    galleryCtrlRef.current?.collapseZoom();
    enquireAboutFilm(title);
  };

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="projects" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="projects" aria-labelledby="projects-heading">
        <div className="lp-stack-surface">
          <h2 className="sr-only" id="projects-heading">
            Featured Projects &amp; Instagram Reels
          </h2>

          <div
            ref={theaterRef}
            id="kpGalleryTheater"
            aria-label="Kyron Productions interactive gallery"
          >
            {/* View 1: Interactive 3D WebGL Fibonacci Video Sphere */}
            <div ref={viewSphereRef} className="kp-view active" id="kpViewSphere" aria-hidden="false">
              <div ref={canvasWrapRef} id="kpSphereCanvasWrap" />

              <div className="kp-side-label kp-side-left" aria-hidden="true">
                <strong>Kyron Productions</strong>
                Bhilai · Raipur Studio
              </div>
              <div className="kp-side-label kp-side-right" aria-hidden="true">
                <strong>Motion, Reels &amp; Brand Films</strong>
                20 Interactive Loops · 2019–2026
              </div>

              <div ref={hintRef} id="kpSphereHint" aria-hidden="true">
                DRAG TO EXPLORE · CLICK ANY FILM
              </div>

              <div ref={zoomActionsRef} id="kpZoomActions" aria-hidden="true">
                <button ref={zoomOverviewBtnRef} type="button" className="kp-zoom-btn" id="kpZoomOverviewBtn">
                  Overview
                </button>
                <button ref={zoomCollapseBtnRef} type="button" className="kp-zoom-btn" id="kpZoomCollapseBtn">
                  Close ×
                </button>
              </div>

              <div className="kp-sphere-caption" aria-live="polite">
                <div className="kp-cap-mask">
                  <span ref={captionTitleRef} id="kpCaptionTitle" />
                </div>
                <div className="kp-cap-mask">
                  <span ref={captionCatRef} id="kpCaptionCat" />
                </div>
              </div>

              <div ref={cursorLabelRef} id="kpCursorLabel" aria-hidden="true">
                Overview
              </div>

              <div
                ref={overviewRef}
                id="kpOverviewPanel"
                role="region"
                aria-label="Selected film overview"
                aria-hidden="true"
              >
                <div className="kp-ov-head">
                  <div>
                    <h3 ref={overviewTitleRef} className="kp-ov-title" id="kpOverviewTitle">
                      Studio Film
                    </h3>
                    <div ref={overviewMetaRef} className="kp-ov-meta" id="kpOverviewMeta">
                      Motion, 2026
                    </div>
                  </div>
                  <button ref={overviewCloseBtnRef} type="button" className="kp-ov-close" id="kpOverviewCloseBtn">
                    Close
                  </button>
                </div>
                <p ref={overviewDescRef} className="kp-ov-desc" id="kpOverviewDesc" />
                <div className="kp-ov-foot">
                  <span>Preview video · 16:9 Motion · Live WebGL</span>
                  <div className="kp-ov-links">
                    <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer">
                      @kyron.productions ↗
                    </a>
                    <button
                      type="button"
                      id="kpOverviewEnquireBtn"
                      onClick={() =>
                        handleEnquireAboutFilm(
                          overviewTitleRef.current?.textContent || 'Featured Studio Film',
                        )
                      }
                    >
                      Request Similar →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* View 2: Curated 16:9 Index Grid (24 videos) */}
            <div ref={viewIndexRef} className="kp-view" id="kpViewIndex" aria-hidden="true">
              <div className="kp-lens-top" aria-hidden="true" />
              <div className="kp-idx-header">
                <div className="kp-idx-kicker">CURATED ARCHIVE · 24 STUDIO FILMS</div>
                <h3 className="kp-idx-h3">
                  A Curated Selection of <em>Motion and Interactive Films</em>
                </h3>
              </div>
              <div ref={indexGridRef} className="kp-idx-grid" id="kpIndexGrid" />
              <div className="kp-idx-footer">
                KYRON PRODUCTIONS — INDEX 2019–2026 · HOVER TO PLAY · CLICK FOR LIGHTBOX
              </div>
              <div className="kp-lens-bot" aria-hidden="true" />
            </div>

            {/* View 3: Best 9:16 Instagram Reels */}
            <div ref={viewReelsRef} className="kp-view" id="kpViewReels" aria-hidden="true">
              <div className="reels-block" id="reelsScrollStage" aria-label="Best Instagram Reels">
                <div className="reels-head">
                  <div className="reels-sub">
                    <em>9:16</em> · BEST INSTAGRAM REELS · @kyron.productions
                  </div>
                  <a
                    className="reels-ig-all"
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Watch full feed on Instagram ↗
                  </a>
                </div>
                <div className="reels-grid" id="reelsGrid">
                  {FEATURED_REELS.map(reel => (
                    <article
                      key={reel.id}
                      ref={el => {
                        reelCardRefs.current[reel.id] = el;
                      }}
                      className={`reel-card${playingReelIds[reel.id] ? ' playing' : ''}`}
                      data-reel-id={reel.id}
                      onClick={() => openDrawer('case', reel.caseIdx)}
                      onPointerEnter={e => {
                        if (e.pointerType === 'touch') return;
                        const vid = reelVideoRefs.current[reel.id];
                        if (vid) {
                          if (!vid.src) vid.src = SITE_CONFIG.r2BaseUrl + reel.videoPath;
                          vid
                            .play()
                            .then(() =>
                              setPlayingReelIds(prev => ({ ...prev, [reel.id]: true })),
                            )
                            .catch(() => {});
                        }
                        const card = reelCardRefs.current[reel.id];
                        if (
                          card &&
                          !window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ) {
                          gsap.to(card, {
                            scale: 1.035,
                            y: -8,
                            duration: 0.34,
                            ease: 'power3.out',
                            overwrite: 'auto',
                          });
                        }
                      }}
                      onPointerLeave={() => {
                        setPlayingReelIds(prev => ({ ...prev, [reel.id]: false }));
                        reelVideoRefs.current[reel.id]?.pause();
                        const card = reelCardRefs.current[reel.id];
                        if (
                          card &&
                          !window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ) {
                          gsap.to(card, {
                            scale: 1,
                            y: 0,
                            duration: 0.38,
                            ease: 'power3.out',
                            overwrite: 'auto',
                          });
                        }
                      }}
                    >
                      <Image
                        src={reel.previewImg}
                        alt={`${reel.title} Instagram Reel preview`}
                        fill
                        sizes="(max-width: 760px) 50vw, 280px"
                        style={{ objectFit: 'cover' }}
                      />
                      <video
                        ref={el => {
                          reelVideoRefs.current[reel.id] = el;
                        }}
                        muted
                        loop
                        playsInline
                        preload="none"
                        crossOrigin="anonymous"
                        aria-hidden="true"
                      />
                      <div className="reel-scrim" />
                      <div className="reel-top">
                        <span>
                          REEL {reel.index} · {reel.duration}
                        </span>
                        <span className="reel-play-icon" aria-hidden="true">
                          ▶
                        </span>
                      </div>
                      <div className="reel-bottom">
                        <div className="reel-cat">{reel.category}</div>
                        <h3 className="reel-title">{reel.title}</h3>
                        <div className="reel-metric">{reel.metric}</div>
                        <div className="reel-actions">
                          <a
                            className="reel-ig-link"
                            href={reel.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                          >
                            {reel.clientHandle} ↗
                          </a>
                          <button
                            type="button"
                            className="reel-case-btn"
                            onClick={e => {
                              e.stopPropagation();
                              openDrawer('case', reel.caseIdx);
                            }}
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Upward-Opening Dock Menu Panel */}
            <div
              ref={dockMenuPanelRef}
              id="kpDockMenuPanel"
              role="dialog"
              aria-label="Gallery quick switcher"
              aria-hidden="true"
            >
              <div className="kp-menu-note">
                Available for select shoots &amp; monthly retainers.
              </div>
              <div className="kp-menu-rows">
                <button type="button" className="kp-menu-row" data-dock-route="sphere">
                  Sphere <span>01</span>
                </button>
                <button type="button" className="kp-menu-row" data-dock-route="index">
                  Projects <span>02</span>
                </button>
                <button type="button" className="kp-menu-row" data-dock-route="reels">
                  Instagram Reels <span>03</span>
                </button>
              </div>
              <div className="kp-menu-cta">
                <button
                  type="button"
                  id="kpMenuAuditBtn"
                  onClick={() => {
                    galleryCtrlRef.current?.toggleDockMenu();
                    scrollToSection('brandAudit');
                    document.getElementById('auditHandle')?.focus({ preventScroll: true });
                  }}
                >
                  Book Free Brand Audit →
                </button>
              </div>
            </div>

            {/* Floating Bottom Frosted Dock */}
            <nav ref={dockRef} id="kpDock" aria-label="Gallery view switcher">
              <button type="button" id="kpDockBrand" aria-label="Reset to 3D Sphere Gallery">
                KP.ST
              </button>
              <span className="kp-dock-sep" aria-hidden="true" />
              <div className="kp-dock-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  className="kp-dock-tab active"
                  data-gallery-tab="sphere"
                  aria-selected="true"
                >
                  <span className="kp-dock-lbl">Gallery</span>
                  <span className="kp-dock-num">1</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  className="kp-dock-tab"
                  data-gallery-tab="index"
                  aria-selected="false"
                >
                  <span className="kp-dock-lbl">Projects</span>
                  <span className="kp-dock-num">2</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  className="kp-dock-tab"
                  data-gallery-tab="reels"
                  aria-selected="false"
                >
                  <span className="kp-dock-lbl">Reels</span>
                  <span className="kp-dock-num">3</span>
                </button>
              </div>
              <span className="kp-dock-sep" aria-hidden="true" />
              <button
                ref={dockMenuBtnRef}
                type="button"
                id="kpDockMenuBtn"
                aria-expanded="false"
                aria-controls="kpDockMenuPanel"
                aria-label="Open gallery menu"
              >
                <span className="kp-dot" aria-hidden="true" />
              </button>
            </nav>
          </div>

          <div ref={indexViewBubbleRef} id="kpIndexViewBubble" aria-hidden="true">
            View
          </div>
        </div>
      </section>
    </>
  );
}
