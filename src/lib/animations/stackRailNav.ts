export interface StackRailSection {
  id: string;
  num: string;
  label: string;
}

export const STACK_RAIL_SECTIONS: StackRailSection[] = [
  { id: 'about', num: '01', label: 'Studio' },
  { id: 'team', num: '02', label: 'Team' },
  { id: 'projects', num: '03', label: 'Gallery' },
  { id: 'services', num: '04', label: 'Services' },
  { id: 'testimonials', num: '05', label: 'Clients' },
  { id: 'enquiry', num: '06', label: 'Enquiry' },
  { id: 'faq', num: '07', label: 'FAQ' },
];

export interface StackRailState {
  visible: boolean;
  activeId: string;
  activeIndex: number;
  total: number;
  progressRatio: number;
  activeNum: string;
  counterLabel: string;
}

export function resolveStackRailState(
  activeSectionId: string,
  scrollY: number,
  deckEntryY: number,
  sections: StackRailSection[] = STACK_RAIL_SECTIONS,
): StackRailState {
  const total = Math.max(1, sections.length);
  const safeScroll = Number.isFinite(scrollY) ? scrollY : 0;
  const safeEntry = Number.isFinite(deckEntryY) ? deckEntryY : 0;
  const matchedIdx = sections.findIndex(s => s.id === activeSectionId);
  const activeIndex = matchedIdx >= 0 ? matchedIdx : 0;
  const active = sections[activeIndex] ?? { id: 'about', num: '01', label: 'Studio' };
  const visible = safeScroll >= safeEntry || matchedIdx >= 0;
  const progressRatio = total <= 1 ? 1 : Number((activeIndex / (total - 1)).toFixed(4));

  return {
    visible,
    activeId: active.id,
    activeIndex,
    total,
    progressRatio,
    activeNum: active.num,
    counterLabel: `${active.num} / ${String(total).padStart(2, '0')}`,
  };
}
