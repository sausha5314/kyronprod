'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BrandMark } from '@/components/ui/BrandMark';
import { useStudioUI } from '@/components/providers/StudioUIProvider';
import { createNavUnderlineController } from '@/lib/animations/scrollFadeChoreography';
import { nextMobileMenuState } from '@/data/mobileMenu';

const NAV_ITEMS = [
  { href: '#track', sec: 'track', num: '01', label: 'Showcase' },
  { href: '#about', sec: 'about', num: '02', label: 'Agency' },
  { href: '#projects', sec: 'projects', num: '03', label: 'Reels & Work' },
  { href: '#services', sec: 'services', num: '04', label: 'Services' },
  { href: '#testimonials', sec: 'testimonials', num: '05', label: 'Clients' },
] as const;

export function SiteNav() {
  const {
    activeSection,
    navScrolled,
    mobileMenuOpen,
    setMobileMenuOpen,
    scrollToSection,
    registerMenuButtons,
  } = useStudioUI();

  const navLinksRef = useRef<HTMLElement | null>(null);
  const activeLineRef = useRef<HTMLSpanElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const underlineCtrlRef = useRef<ReturnType<typeof createNavUnderlineController> | null>(null);

  const navHighlight =
    activeSection === 'team'
      ? 'about'
      : activeSection === 'enquiry' || activeSection === 'faq'
        ? 'testimonials'
        : activeSection;

  useEffect(() => {
    registerMenuButtons(menuBtnRef.current, null);
  }, [registerMenuButtons]);

  useEffect(() => {
    const ctrl = createNavUnderlineController(gsap, navLinksRef.current, activeLineRef.current);
    underlineCtrlRef.current = ctrl;

    const firstLink = linkRefs.current[navHighlight] || linkRefs.current.track || null;
    ctrl.setActive(firstLink, true);

    const onResize = () => ctrl.refresh();
    window.addEventListener('resize', onResize, { passive: true });
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ctrl.refresh();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const activeLink = linkRefs.current[navHighlight] || linkRefs.current.track || null;
    underlineCtrlRef.current?.setActive(activeLink);
  }, [navHighlight]);

  return (
    <header id="siteNav" className={navScrolled ? 'scrolled' : ''}>
      <div className="site-nav-in">
        <a
          href="#track"
          className="lp-brand"
          id="navBrand"
          onClick={e => {
            e.preventDefault();
            scrollToSection('track');
          }}
        >
          <BrandMark />
          Kyron<em>Productions</em>
        </a>
        <nav
          className="site-links"
          id="siteNavLinks"
          aria-label="Primary navigation"
          ref={navLinksRef}
          onPointerLeave={() => underlineCtrlRef.current?.preview(null)}
        >
          {NAV_ITEMS.map(item => {
            const isActive = navHighlight === item.sec;
            return (
              <a
                key={item.sec}
                ref={el => {
                  linkRefs.current[item.sec] = el;
                }}
                href={item.href}
                data-sec={item.sec}
                className={isActive ? 'active' : undefined}
                aria-current={isActive ? 'location' : undefined}
                onPointerEnter={() => {
                  const el = linkRefs.current[item.sec];
                  if (el) underlineCtrlRef.current?.preview(el);
                }}
                onClick={e => {
                  e.preventDefault();
                  scrollToSection(item.sec);
                }}
              >
                <i aria-hidden="true">{item.num}</i>
                {item.label}
              </a>
            );
          })}
          <span id="navActiveLine" ref={activeLineRef} aria-hidden="true" />
        </nav>
        <div className="site-actions">
          <button
            ref={menuBtnRef}
            type="button"
            className="site-nav-menu"
            id="navMenuBtn"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobileMenuOverlay"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(nextMobileMenuState(mobileMenuOpen, 'toggle'))}
          >
            Menu
          </button>
          <button
            type="button"
            className="lp-nav-cta"
            id="siteNavCta"
            onClick={() => scrollToSection('enquiry')}
          >
            Start a Project <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </header>
  );
}
