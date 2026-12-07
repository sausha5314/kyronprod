'use client';

import { useEffect, useRef, useState } from 'react';
import {
  STUDIO_FAQS,
  resolveFaqKeyboardNav,
  toggleFaqItem,
} from '@/data/faqAccordion';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function FaqSection() {
  const { scrollToSection, refreshStackDeck } = useStudioUI();
  const [openId, setOpenId] = useState<string | null>(STUDIO_FAQS[0]?.id ?? null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const refreshTimerRef = useRef(0);

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__getFaqState = () => ({
      count: STUDIO_FAQS.length,
      openId,
      expandedIds: openId ? [openId] : [],
    });
  }, [openId]);

  useEffect(() => {
    return () => window.clearTimeout(refreshTimerRef.current);
  }, []);

  const handleToggle = (id: string) => {
    setOpenId(prev => toggleFaqItem(prev, id));
    window.clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = window.setTimeout(() => {
      refreshStackDeck();
    }, 360);
  };

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="faq" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="faq" aria-labelledby="faq-heading">
        <div className="lp-stack-surface">
          <div className="lp-faq-grid">
            <div className="lp-faq-aside" data-reveal>
              <div className="lp-kicker" style={{ marginBottom: 0 }}>
                07 · Studio FAQ
              </div>
              <h2 className="lp-h2" id="faq-heading">
                Answers before we <em>roll camera.</em>
              </h2>
              <p className="lp-lead">
                How our Bhilai &amp; Raipur crew handles remote brands, monthly shoot days, turnaround times, and campaign ownership.
              </p>
              <button
                type="button"
                className="lp-faq-jump"
                id="faqEnquiryJump"
                onClick={() => {
                  scrollToSection('enquiry');
                  document.getElementById('enqName')?.focus({ preventScroll: true });
                }}
              >
                Have another question? Ask our studio ↑
              </button>
            </div>
            <div className="faq-list" id="faqAccordion" data-reveal data-delay="1">
              {STUDIO_FAQS.map((item, idx) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`faq-item${isOpen ? ' open' : ''}`}
                    data-faq-id={item.id}
                  >
                    <h3>
                      <button
                        ref={el => {
                          triggerRefs.current[idx] = el;
                        }}
                        type="button"
                        className="faq-trigger"
                        id={`faq-btn-${item.id}`}
                        aria-controls={`faq-panel-${item.id}`}
                        aria-expanded={isOpen}
                        onClick={() => handleToggle(item.id)}
                        onKeyDown={e => {
                          const nextIdx = resolveFaqKeyboardNav(
                            idx,
                            e.key,
                            STUDIO_FAQS.length,
                          );
                          if (nextIdx !== null) {
                            e.preventDefault();
                            triggerRefs.current[nextIdx]?.focus();
                          }
                        }}
                      >
                        <span className="faq-num" aria-hidden="true">
                          {item.num}
                        </span>
                        <span className="faq-q">{item.question}</span>
                        <span className="faq-icon" aria-hidden="true" />
                      </button>
                    </h3>
                    <div
                      className="faq-panel"
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-btn-${item.id}`}
                      aria-hidden={!isOpen}
                    >
                      <div className="faq-panel-in">
                        <div className="faq-body">
                          <p>{item.answer}</p>
                          <div className="faq-meta">{item.meta}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
