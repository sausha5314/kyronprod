/**
 * Pure state helpers and runtime controller for the floating vertical right-side
 * section navigation rail tracking progress across the stacked landing deck.
 */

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

/**
 * Resolves visibility, active section index, vertical fill ratio, and readout
 * for the floating right-edge stack indicator.
 */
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

export interface InitStackRailNavOptions {
  railEl: HTMLElement;
  counterEl: HTMLElement | null;
  progressFillEl: HTMLElement | null;
  listEl: HTMLElement;
  sections?: StackRailSection[];
  onNavigate: (sectionId: string) => void;
}

/**
 * Renders and manages the floating right-side vertical navigation indicator.
 */
export function initStackRailNav(opts: InitStackRailNavOptions) {
  const {
    railEl,
    counterEl,
    progressFillEl,
    listEl,
    sections = STACK_RAIL_SECTIONS,
    onNavigate,
  } = opts;

  listEl.innerHTML = '';
  const buttons: HTMLButtonElement[] = [];

  sections.forEach(sec => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stack-rail-btn';
    btn.dataset.railSec = sec.id;
    btn.setAttribute('aria-label', `Jump to ${sec.num} ${sec.label}`);

    const dot = document.createElement('span');
    dot.className = 'stack-rail-dot';
    dot.setAttribute('aria-hidden', 'true');

    const tip = document.createElement('span');
    tip.className = 'stack-rail-tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.innerHTML = `<em>${sec.num}</em>${sec.label}`;

    btn.append(dot, tip);
    btn.addEventListener('click', () => onNavigate(sec.id));
    listEl.appendChild(btn);
    buttons.push(btn);
  });

  let lastState: StackRailState = resolveStackRailState('track', 0, 1, sections);

  function sync(activeSectionId: string, scrollY: number, deckEntryY: number): StackRailState {
    const next = resolveStackRailState(activeSectionId, scrollY, deckEntryY, sections);
    lastState = next;

    railEl.classList.toggle('visible', next.visible);
    railEl.setAttribute('aria-hidden', String(!next.visible));

    if (counterEl) {
      counterEl.textContent = next.activeNum;
      counterEl.setAttribute('aria-label', `Section ${next.counterLabel}`);
    }
    if (progressFillEl) {
      progressFillEl.style.transform = `scaleY(${next.progressRatio})`;
    }

    buttons.forEach((btn, idx) => {
      const isAct = idx === next.activeIndex;
      const isPassed = idx < next.activeIndex;
      btn.classList.toggle('active', isAct);
      btn.classList.toggle('passed', isPassed);
      if (isAct) btn.setAttribute('aria-current', 'location');
      else btn.removeAttribute('aria-current');
    });

    return next;
  }

  return {
    sync,
    getState: () => ({ ...lastState }),
  };
}
