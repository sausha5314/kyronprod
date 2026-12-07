'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { DrawerTab, EnquiryScope, PackageTierKey } from '@/types';
import type { TeamMember } from '@/data/teamCrew';
import {
  computePageScrollProgress,
  formatCounterAtProgress,
  resolveActiveSection,
} from '@/lib/animations/scrollChoreography';
import {
  MOBILE_MENU_ITEMS,
  nextMobileMenuState,
  resolveMobileMenuActiveId,
  shouldAutoCloseMobileMenu,
} from '@/data/mobileMenu';
import {
  getDocTop,
  scrollToLandingSection,
} from '@/lib/utils/scrollNavigation';

interface EnquiryState {
  plan: string;
  scopes: EnquiryScope[];
  notes: string;
  notesPlaceholder: string;
}

interface LightboxElements {
  root: HTMLDivElement | null;
  video: HTMLVideoElement | null;
  title: HTMLHeadingElement | null;
  meta: HTMLDivElement | null;
  desc: HTMLParagraphElement | null;
  closeBtn: HTMLButtonElement | null;
  enquireBtn: HTMLButtonElement | null;
}

interface StudioUIContextValue {
  drawerOpen: boolean;
  drawerTab: DrawerTab;
  activeCaseIdx: number;
  activeTier: PackageTierKey;
  mobileMenuOpen: boolean;
  activeSection: string;
  pageProgress: number;
  navScrolled: boolean;
  scrollY: number;
  deckEntryY: number;
  enquiryState: EnquiryState;
  setEnquiryState: React.Dispatch<React.SetStateAction<EnquiryState>>;
  enquiryFocusNonce: number;
  auditFocusNonce: number;
  lightboxElsRef: React.MutableRefObject<LightboxElements>;
  openDrawer: (tab?: DrawerTab, explicitCaseIdx?: number) => void;
  closeDrawer: () => void;
  setDrawerTab: (tab: DrawerTab) => void;
  setActiveCaseIdx: (idx: number) => void;
  setActiveTier: (tier: PackageTierKey) => void;
  setMobileMenuOpen: (nextOpen: boolean, opts?: { restoreFocus?: boolean }) => void;
  scrollToSection: (targetId: string, behavior?: ScrollBehavior) => void;
  enquireWithScope: (scope: EnquiryScope) => void;
  enquireWithScopes: (scopes: EnquiryScope[]) => void;
  enquireWithPlan: (plan: string) => void;
  enquireAboutFilm: (title: string) => void;
  briefWithTeamMember: (member: TeamMember) => void;
  focusAudit: () => void;
  triggerCounters: () => void;
  registerStackDeckRefresh: (fn: (() => void) | null) => void;
  refreshStackDeck: () => void;
  registerMenuButtons: (
    navBtn: HTMLButtonElement | null,
    closeBtn: HTMLButtonElement | null,
  ) => void;
  registerAuditFocusHandler: (fn: (() => void) | null) => void;
  registerSelectedCardGetter: (fn: (() => number) | null) => void;
}

const StudioUIContext = createContext<StudioUIContextValue | null>(null);

const TRACKED_SECTIONS = [
  'track',
  'about',
  'team',
  'projects',
  'services',
  'testimonials',
  'enquiry',
  'faq',
];

export function StudioUIProvider({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTabState] = useState<DrawerTab>('growth');
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [activeTier, setActiveTier] = useState<PackageTierKey>('growth');
  const [mobileMenuOpen, setMobileMenuOpenState] = useState(false);

  const [activeSection, setActiveSection] = useState('track');
  const [pageProgress, setPageProgress] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [deckEntryY, setDeckEntryY] = useState(7200);

  const [enquiryState, setEnquiryState] = useState<EnquiryState>({
    plan: 'Growth (Most Booked)',
    scopes: ['ADS', 'CONTENT'],
    notes: '',
    notesPlaceholder: 'Tell us about your brand, launch dates, or growth targets...',
  });
  const [enquiryFocusNonce, setEnquiryFocusNonce] = useState(0);
  const [auditFocusNonce, setAuditFocusNonce] = useState(0);

  const stackDeckRefreshRef = useRef<(() => void) | null>(null);
  const navMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const auditFocusHandlerRef = useRef<(() => void) | null>(null);
  const selectedCardGetterRef = useRef<(() => number) | null>(null);
  const lightboxElsRef = useRef<LightboxElements>({
    root: null,
    video: null,
    title: null,
    meta: null,
    desc: null,
    closeBtn: null,
    enquireBtn: null,
  });

  const countersTriggeredRef = useRef(false);
  const countersDoneRef = useRef(false);
  const counterRafRef = useRef(0);

  const mobileMenuOpenRef = useRef(false);
  const drawerOpenRef = useRef(false);
  const activeCaseIdxRef = useRef(0);
  const activeSectionRef = useRef('track');

  useEffect(() => {
    mobileMenuOpenRef.current = mobileMenuOpen;
    drawerOpenRef.current = drawerOpen;
    activeCaseIdxRef.current = activeCaseIdx;
    activeSectionRef.current = activeSection;
  }, [mobileMenuOpen, drawerOpen, activeCaseIdx, activeSection]);

  const focusAudit = useCallback(() => {
    setAuditFocusNonce(n => n + 1);
    auditFocusHandlerRef.current?.();
  }, []);

  const scrollToSection = useCallback(
    (targetId: string, behavior: ScrollBehavior = 'smooth') => {
      scrollToLandingSection(targetId, behavior, focusAudit);
    },
    [focusAudit],
  );

  const setDrawerTab = useCallback((tab: DrawerTab, explicitCaseIdx?: number) => {
    if (tab === 'case') {
      const selectedFromHero = selectedCardGetterRef.current?.() ?? -1;
      const nextIdx =
        typeof explicitCaseIdx === 'number'
          ? explicitCaseIdx
          : selectedFromHero >= 0
            ? selectedFromHero
            : activeCaseIdxRef.current;
      setActiveCaseIdx(Math.max(0, Math.min(5, Math.floor(nextIdx))));
    }
    setDrawerTabState(tab);
  }, []);

  const openDrawer = useCallback(
    (tab: DrawerTab = 'growth', explicitCaseIdx?: number) => {
      setDrawerTab(tab, explicitCaseIdx);
      setDrawerOpen(true);
    },
    [setDrawerTab],
  );

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const setMobileMenuOpen = useCallback(
    (nextOpen: boolean, { restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
      if (mobileMenuOpenRef.current === nextOpen) return;
      if (nextOpen && drawerOpenRef.current) {
        setDrawerOpen(false);
      }
      setMobileMenuOpenState(nextOpen);
      document.body.classList.toggle('mobile-menu-open', nextOpen);
      if (nextOpen) {
        requestAnimationFrame(() => mobileCloseBtnRef.current?.focus({ preventScroll: true }));
      } else if (restoreFocus) {
        requestAnimationFrame(() => navMenuBtnRef.current?.focus({ preventScroll: true }));
      }
    },
    [],
  );

  const triggerCounters = useCallback(() => {
    if (countersTriggeredRef.current) return;
    countersTriggeredRef.current = true;
    const counterEls = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
    if (counterEls.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      counterEls.forEach(el => {
        el.textContent = formatCounterAtProgress(Number(el.dataset.count), el.dataset.suffix || '', 1);
      });
      countersDoneRef.current = true;
      return;
    }

    const start = performance.now();
    const duration = 680;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      counterEls.forEach(el => {
        el.textContent = formatCounterAtProgress(Number(el.dataset.count), el.dataset.suffix || '', t);
      });
      if (t < 1) {
        counterRafRef.current = requestAnimationFrame(tick);
      } else {
        countersDoneRef.current = true;
      }
    };
    counterRafRef.current = requestAnimationFrame(tick);
  }, []);

  const enquireWithScope = useCallback(
    (scope: EnquiryScope) => {
      setEnquiryState(prev => ({
        ...prev,
        scopes: [scope],
      }));
      scrollToSection('enquiry');
      setEnquiryFocusNonce(n => n + 1);
    },
    [scrollToSection],
  );

  const enquireWithScopes = useCallback((scopes: EnquiryScope[]) => {
    setEnquiryState(prev => ({
      ...prev,
      scopes,
    }));
  }, []);

  const enquireWithPlan = useCallback(
    (plan: string) => {
      setEnquiryState(prev => ({
        ...prev,
        plan,
      }));
      scrollToSection('enquiry');
    },
    [scrollToSection],
  );

  const enquireAboutFilm = useCallback(
    (filmTitle: string) => {
      setEnquiryState(prev => ({
        ...prev,
        notes: `Interested in a studio film or motion campaign inspired by "${filmTitle}".`,
      }));
      scrollToSection('enquiry');
      setEnquiryFocusNonce(n => n + 1);
    },
    [scrollToSection],
  );

  const briefWithTeamMember = useCallback(
    (member: TeamMember) => {
      setEnquiryState(prev => ({
        ...prev,
        scopes: [member.enquiryScope],
        notesPlaceholder: `Say hi to ${member.firstName} and tell us about your shoot or campaign goals...`,
      }));
      scrollToSection('enquiry');
      setEnquiryFocusNonce(n => n + 1);
    },
    [scrollToSection],
  );

  const registerStackDeckRefresh = useCallback((fn: (() => void) | null) => {
    stackDeckRefreshRef.current = fn;
  }, []);

  const refreshStackDeck = useCallback(() => {
    stackDeckRefreshRef.current?.();
  }, []);

  const registerMenuButtons = useCallback(
    (navBtn: HTMLButtonElement | null, closeBtn: HTMLButtonElement | null) => {
      if (navBtn) navMenuBtnRef.current = navBtn;
      if (closeBtn) mobileCloseBtnRef.current = closeBtn;
    },
    [],
  );

  const registerAuditFocusHandler = useCallback((fn: (() => void) | null) => {
    auditFocusHandlerRef.current = fn;
  }, []);

  const registerSelectedCardGetter = useCallback((fn: (() => number) | null) => {
    selectedCardGetterRef.current = fn;
  }, []);

  useEffect(() => {
    const syncScroll = () => {
      const sy = window.scrollY || 0;
      const docH = document.documentElement.scrollHeight;
      const vh = window.innerHeight;
      const prog = computePageScrollProgress(sy, docH, vh);

      setScrollY(sy);
      setPageProgress(prog);
      setNavScrolled(sy > 36);

      const bounds = TRACKED_SECTIONS.map(id => {
        const el = document.getElementById(id);
        return el ? { id, top: getDocTop(id) } : null;
      }).filter((b): b is { id: string; top: number } => Boolean(b));

      const nextActive = resolveActiveSection(sy, bounds, 160);
      setActiveSection(nextActive);
      setDeckEntryY(Math.max(0, getDocTop('about') - vh * 0.65));
    };

    const onResize = () => {
      if (mobileMenuOpenRef.current && shouldAutoCloseMobileMenu(window.innerWidth)) {
        setMobileMenuOpen(nextMobileMenuState(mobileMenuOpenRef.current, 'resize-desktop'), {
          restoreFocus: false,
        });
      }
      syncScroll();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (mobileMenuOpenRef.current) {
        setMobileMenuOpen(nextMobileMenuState(mobileMenuOpenRef.current, 'escape'));
        return;
      }
      if (drawerOpenRef.current) {
        setDrawerOpen(false);
      }
    };

    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    syncScroll();

    const win = window as unknown as Record<string, unknown>;
    win.__scrollToSection = scrollToSection;
    win.__getMobileMenuState = () => ({
      open: mobileMenuOpenRef.current,
      activeId: resolveMobileMenuActiveId(activeSectionRef.current),
      itemCount: MOBILE_MENU_ITEMS.length,
      ariaExpanded: String(mobileMenuOpenRef.current),
      ariaHidden: String(!mobileMenuOpenRef.current),
      bodyLocked: document.body.classList.contains('mobile-menu-open'),
    });
    win.__getClientsMarqueeState = () => {
      const sec = document.getElementById('testimonials');
      if (!sec) return null;
      const primaryLinks = Array.from(
        sec.querySelectorAll('.cli-marquee-group:not([aria-hidden="true"]) .cli-ig-link'),
      );
      const cloneGroups = Array.from(
        sec.querySelectorAll('.cli-marquee-group[aria-hidden="true"]'),
      );
      return {
        primaryClientCount: primaryLinks.length,
        cloneGroupCount: cloneGroups.length,
        imgCount: sec.querySelectorAll('img').length,
        urls: primaryLinks.map(a => a.getAttribute('href')),
      };
    };
    win.__getScrollChoreographyState = () => {
      const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
      return {
        headerNavCount: document.querySelectorAll('header, nav.lp-nav').length,
        activeSection: activeSectionRef.current,
        pageProgress: Number(
          computePageScrollProgress(
            window.scrollY || 0,
            document.documentElement.scrollHeight,
            window.innerHeight,
          ).toFixed(3),
        ),
        navScrolled: (window.scrollY || 0) > 36,
        revealedCount: revealEls.filter(el => el.classList.contains('in')).length,
        totalReveals: revealEls.length,
        countersDone: countersDoneRef.current,
        socialLinkCount: document.querySelectorAll('a.social-link, a.social-icon-btn').length,
      };
    };

    return () => {
      cancelAnimationFrame(counterRafRef.current);
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('mobile-menu-open');
    };
  }, [scrollToSection, setMobileMenuOpen]);

  const value = useMemo<StudioUIContextValue>(
    () => ({
      drawerOpen,
      drawerTab,
      activeCaseIdx,
      activeTier,
      mobileMenuOpen,
      activeSection,
      pageProgress,
      navScrolled,
      scrollY,
      deckEntryY,
      enquiryState,
      setEnquiryState,
      enquiryFocusNonce,
      auditFocusNonce,
      lightboxElsRef,
      openDrawer,
      closeDrawer,
      setDrawerTab,
      setActiveCaseIdx,
      setActiveTier,
      setMobileMenuOpen,
      scrollToSection,
      enquireWithScope,
      enquireWithScopes,
      enquireWithPlan,
      enquireAboutFilm,
      briefWithTeamMember,
      focusAudit,
      triggerCounters,
      registerStackDeckRefresh,
      refreshStackDeck,
      registerMenuButtons,
      registerAuditFocusHandler,
      registerSelectedCardGetter,
    }),
    [
      drawerOpen,
      drawerTab,
      activeCaseIdx,
      activeTier,
      mobileMenuOpen,
      activeSection,
      pageProgress,
      navScrolled,
      scrollY,
      deckEntryY,
      enquiryState,
      setEnquiryState,
      enquiryFocusNonce,
      auditFocusNonce,
      lightboxElsRef,
      openDrawer,
      closeDrawer,
      setDrawerTab,
      setMobileMenuOpen,
      scrollToSection,
      enquireWithScope,
      enquireWithScopes,
      enquireWithPlan,
      enquireAboutFilm,
      briefWithTeamMember,
      focusAudit,
      triggerCounters,
      registerStackDeckRefresh,
      refreshStackDeck,
      registerMenuButtons,
      registerAuditFocusHandler,
      registerSelectedCardGetter,
    ],
  );

  return <StudioUIContext.Provider value={value}>{children}</StudioUIContext.Provider>;
}

export function useStudioUI(): StudioUIContextValue {
  const ctx = useContext(StudioUIContext);
  if (!ctx) {
    throw new Error('useStudioUI must be used inside StudioUIProvider');
  }
  return ctx;
}
