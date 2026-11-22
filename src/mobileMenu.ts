export interface MobileMenuItem {
  num: string;
  label: string;
  subtitle: string;
  href: string;
  sectionId: string;
}

export type MobileMenuAction =
  | 'open'
  | 'close'
  | 'toggle'
  | 'navigate'
  | 'escape'
  | 'resize-desktop';

export const MOBILE_MENU_BREAKPOINT_PX = 760;

export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  {
    num: '01',
    label: 'Showcase',
    subtitle: '3D Film Reel',
    href: '#track',
    sectionId: 'track',
  },
  {
    num: '02',
    label: 'Agency',
    subtitle: 'Studio & Retainers',
    href: '#about',
    sectionId: 'about',
  },
  {
    num: '03',
    label: 'Meet the Team',
    subtitle: 'Bhilai & Raipur Crew',
    href: '#team',
    sectionId: 'team',
  },
  {
    num: '04',
    label: 'Reels & Work',
    subtitle: 'Instagram Reels & Cases',
    href: '#projects',
    sectionId: 'projects',
  },
  {
    num: '05',
    label: 'Services',
    subtitle: 'Ads, Film, SEO & Brand',
    href: '#services',
    sectionId: 'services',
  },
  {
    num: '06',
    label: 'Clients on IG',
    subtitle: 'Live Brand Feeds',
    href: '#testimonials',
    sectionId: 'testimonials',
  },
  {
    num: '07',
    label: 'Studio FAQ',
    subtitle: 'Remote & Shoot Days',
    href: '#faq',
    sectionId: 'faq',
  },
];

const VALID_MENU_SECTIONS = new Set(MOBILE_MENU_ITEMS.map(item => item.sectionId));

export function resolveMobileMenuActiveId(activeSection: string): string {
  if (VALID_MENU_SECTIONS.has(activeSection)) return activeSection;
  if (activeSection === 'enquiry') return 'testimonials';
  return MOBILE_MENU_ITEMS[0].sectionId;
}

export function shouldAutoCloseMobileMenu(
  viewportWidth: number,
  breakpointPx: number = MOBILE_MENU_BREAKPOINT_PX,
): boolean {
  return viewportWidth > breakpointPx;
}

export function nextMobileMenuState(isOpen: boolean, action: MobileMenuAction): boolean {
  switch (action) {
    case 'open':
      return true;
    case 'toggle':
      return !isOpen;
    case 'close':
    case 'navigate':
    case 'escape':
    case 'resize-desktop':
      return false;
  }
}
