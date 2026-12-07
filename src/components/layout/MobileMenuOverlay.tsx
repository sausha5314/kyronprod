'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BrandMark } from '@/components/ui/BrandMark';
import { SITE_CONFIG } from '@/config/site';
import {
  MOBILE_MENU_ITEMS,
  nextMobileMenuState,
  resolveMobileMenuActiveId,
} from '@/data/mobileMenu';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function MobileMenuOverlay() {
  const {
    mobileMenuOpen,
    activeSection,
    setMobileMenuOpen,
    scrollToSection,
    openDrawer,
    registerMenuButtons,
  } = useStudioUI();

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const activeMenuId = resolveMobileMenuActiveId(activeSection);

  useEffect(() => {
    registerMenuButtons(null, closeBtnRef.current);
  }, [registerMenuButtons]);

  useEffect(() => {
    const overlayEl = overlayRef.current;
    if (!overlayEl) return;
    if (mobileMenuOpen) {
      overlayEl.removeAttribute('inert');
      const links = listRef.current
        ? Array.from(listRef.current.querySelectorAll<HTMLElement>('.mnav-link'))
        : [];
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && links.length) {
        gsap.fromTo(
          links,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.32, stagger: 0.032, ease: 'power3.out', overwrite: 'auto' },
        );
      }
    } else {
      overlayEl.setAttribute('inert', '');
    }
  }, [mobileMenuOpen]);

  return (
    <div
      ref={overlayRef}
      id="mobileMenuOverlay"
      className={mobileMenuOpen ? 'open' : ''}
      role="dialog"
      aria-modal="true"
      aria-label="Studio navigation menu"
      aria-hidden={!mobileMenuOpen}
    >
      <div className="mnav-shell">
        <div className="mnav-top">
          <a
            href="#track"
            className="lp-brand"
            id="mobileMenuBrand"
            onClick={e => {
              e.preventDefault();
              setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'navigate'), {
                restoreFocus: false,
              });
              requestAnimationFrame(() => scrollToSection('track'));
            }}
          >
            <BrandMark />
            Kyron<em>Productions</em>
          </a>
          <button
            ref={closeBtnRef}
            type="button"
            className="mnav-close"
            id="mobileMenuClose"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'close'))}
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="mnav-scroll">
          <div className="mnav-kicker">STUDIO NAVIGATION</div>
          <nav ref={listRef} className="mnav-list" id="mobileMenuList" aria-label="Mobile sections">
            {MOBILE_MENU_ITEMS.map(item => {
              const isAct = item.sectionId === activeMenuId;
              return (
                <a
                  key={item.sectionId}
                  href={item.href}
                  data-sec={item.sectionId}
                  className={`mnav-link${isAct ? ' active' : ''}`}
                  aria-current={isAct ? 'location' : undefined}
                  onClick={e => {
                    e.preventDefault();
                    setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'navigate'), {
                      restoreFocus: false,
                    });
                    requestAnimationFrame(() => scrollToSection(item.href));
                  }}
                >
                  <span className="mnav-num" aria-hidden="true">
                    {item.num}
                  </span>
                  <span className="mnav-copy">
                    <span className="mnav-label">{item.label}</span>
                    <span className="mnav-sub">{item.subtitle}</span>
                  </span>
                  <span className="mnav-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              );
            })}
          </nav>
        </div>
        <div className="mnav-foot">
          <button
            type="button"
            className="mnav-primary"
            id="mobileMenuStartBtn"
            onClick={() => {
              setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'navigate'), {
                restoreFocus: false,
              });
              requestAnimationFrame(() => {
                scrollToSection('enquiry');
                document.getElementById('enqName')?.focus({ preventScroll: true });
              });
            }}
          >
            Start a Project <span aria-hidden="true">→</span>
          </button>
          <div className="mnav-sec-row">
            <button
              type="button"
              className="mnav-sec-btn"
              id="mobileMenuAuditBtn"
              onClick={() => {
                setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'navigate'), {
                  restoreFocus: false,
                });
                requestAnimationFrame(() => {
                  scrollToSection('brandAudit');
                  document.getElementById('auditHandle')?.focus({ preventScroll: true });
                });
              }}
            >
              Free Brand Audit
            </button>
            <button
              type="button"
              className="mnav-sec-btn"
              id="mobileMenuPlansBtn"
              onClick={() => {
                setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'navigate'), {
                  restoreFocus: false,
                });
                openDrawer('growth');
              }}
            >
              Growth Plans
            </button>
          </div>
          <div className="mnav-meta">
            <span>{SITE_CONFIG.locationShort}</span>
            <div className="mnav-socials">
              <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a href={SITE_CONFIG.youtubeUrl} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
              <a href={`mailto:${SITE_CONFIG.email}`}>Email</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
