'use client';

import { useEffect } from 'react';
import {
  STACK_RAIL_SECTIONS,
  resolveStackRailState,
} from '@/lib/animations/stackRailNav';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function StackRailNav() {
  const { activeSection, scrollY, deckEntryY, scrollToSection } = useStudioUI();
  const state = resolveStackRailState(activeSection, scrollY, deckEntryY, STACK_RAIL_SECTIONS);

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__stackRail = {
      getState: () => ({ ...state }),
    };
  }, [state]);

  return (
    <nav
      id="stackRailNav"
      className={state.visible ? 'visible' : ''}
      aria-label="Section progress navigation"
      aria-hidden={!state.visible}
    >
      <div
        className="stack-rail-counter"
        id="stackRailCounter"
        aria-label={`Section ${state.counterLabel}`}
      >
        {state.activeNum}
      </div>
      <div className="stack-rail-body">
        <div className="stack-rail-track" aria-hidden="true">
          <div
            id="stackRailFill"
            style={{ transform: `scaleY(${state.progressRatio})` }}
          />
        </div>
        <div className="stack-rail-list" id="stackRailList">
          {STACK_RAIL_SECTIONS.map((sec, idx) => {
            const isAct = idx === state.activeIndex;
            const isPassed = idx < state.activeIndex;
            return (
              <button
                key={sec.id}
                type="button"
                className={`stack-rail-btn${isAct ? ' active' : ''}${isPassed ? ' passed' : ''}`}
                data-rail-sec={sec.id}
                aria-label={`Jump to ${sec.num} ${sec.label}`}
                aria-current={isAct ? 'location' : undefined}
                onClick={() => scrollToSection(sec.id)}
              >
                <span className="stack-rail-dot" aria-hidden="true" />
                <span className="stack-rail-tip" aria-hidden="true">
                  <em>{sec.num}</em>
                  {sec.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
