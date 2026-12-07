'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import type { DrawerTab, EnquiryScope, PackageTierKey } from '@/types';
import { CASE_STUDIES } from '@/data/work';
import { PACKAGES } from '@/data/packages';
import { SITE_CONFIG } from '@/config/site';
import { InstagramIcon, MailIcon, YouTubeIcon } from '@/components/ui/SocialIcons';
import { MarketingModelsShowcase } from '@/components/three/MarketingModelsShowcase';
import { useStudioUI } from '@/components/providers/StudioUIProvider';
import { scrollToTrackProgress } from '@/lib/utils/scrollNavigation';
import { submitStudioLead } from '@/lib/utils/submitLead';

const SCOPES: EnquiryScope[] = ['ADS', 'CONTENT', 'SEO', 'BRANDING'];

export function StudioDrawer() {
  const {
    drawerOpen,
    drawerTab,
    activeCaseIdx,
    activeTier,
    closeDrawer,
    setDrawerTab,
    setActiveCaseIdx,
    setActiveTier,
    scrollToSection,
  } = useStudioUI();

  const [brandInput, setBrandInput] = useState('');
  const [pkgSelect, setPkgSelect] = useState('Growth (Most Booked)');
  const [selectedScopes, setSelectedScopes] = useState<EnquiryScope[]>(['ADS', 'CONTENT']);
  const [briefTrap, setBriefTrap] = useState('');
  const [briefSubmitting, setBriefSubmitting] = useState(false);
  const [briefErr, setBriefErr] = useState(false);
  const [briefOk, setBriefOk] = useState('');

  const pkgCardRef = useRef<HTMLDivElement | null>(null);

  const currentCase = CASE_STUDIES[activeCaseIdx] ?? CASE_STUDIES[0];
  const currentPkg = PACKAGES[activeTier];

  const handleSelectTier = (tier: PackageTierKey) => {
    setActiveTier(tier);
    setPkgSelect(PACKAGES[tier].select);
    if (pkgCardRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        pkgCardRef.current,
        { opacity: 0.55, y: 8 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' },
      );
    }
  };

  const toggleScope = (scope: EnquiryScope) => {
    setSelectedScopes(prev =>
      prev.includes(scope) ? prev.filter(s => s !== scope) : [...prev, scope],
    );
  };

  const handleBriefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (briefSubmitting) return;
    const brand = brandInput.trim();
    if (!brand) {
      setBriefErr(true);
      setBriefOk('');
      return;
    }
    const localMsg = `Brief received for ${brand} — ${pkgSelect}${selectedScopes.length ? ` (${selectedScopes.join(', ')})` : ''}. Kyron Productions (Bhilai · Raipur) will follow up shortly.`;
    setBriefErr(false);
    setBriefSubmitting(true);
    const apiRes = await submitStudioLead(
      {
        type: 'brief',
        brand,
        plan: pkgSelect,
        scopes: selectedScopes,
        companyWebsite: briefTrap,
      },
      localMsg,
    );
    setBriefSubmitting(false);
    if (!apiRes.ok) {
      setBriefErr(true);
      setBriefOk('');
      return;
    }
    setBriefOk(apiRes.message);
  };

  return (
    <aside
      id="drawer"
      className={drawerOpen ? 'open' : ''}
      aria-hidden={!drawerOpen}
      aria-label="Kyron Productions studio and growth packages"
    >
      <div id="drawer-scrim" onClick={closeDrawer} />
      <div id="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="dr-top">
          <div className="dr-head">
            <div className="dr-brand-head">
              <div id="drawer-title" className="dr-brand-title">
                Kyron <em>Productions</em>
              </div>
              <div className="dr-loc">BHILAI · RAIPUR · GROWTH &amp; FILM STUDIO</div>
            </div>
            <button type="button" className="dr-close" id="closeDrawer" onClick={closeDrawer}>
              Close ×
            </button>
          </div>
          <div className="dr-tabs" role="tablist">
            {(
              [
                { id: 'case', label: 'Case Study' },
                { id: 'growth', label: 'Growth Plans' },
                { id: 'studio', label: 'Studio' },
                { id: 'brief', label: 'Start Brief' },
              ] as Array<{ id: DrawerTab; label: string }>
            ).map(t => (
              <button
                key={t.id}
                type="button"
                role="tab"
                data-tab={t.id}
                aria-selected={drawerTab === t.id}
                onClick={() => setDrawerTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="dr-scroll">
          <div className={`dr-pane${drawerTab === 'case' ? ' active' : ''}`} data-pane="case">
            <div className="case-switch" id="caseSwitch" aria-label="Select project case study">
              {CASE_STUDIES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-case={idx}
                  aria-pressed={activeCaseIdx === idx}
                  onClick={() => setActiveCaseIdx(idx)}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
            <div className="case-kicker" id="caseKicker">
              {currentCase.kicker}
            </div>
            <h2 className="case-title" id="caseTitle">
              {currentCase.title}
            </h2>
            <div className="case-meta">
              <div>
                <span>CLIENT</span>
                <strong id="caseClient">{currentCase.client}</strong>
              </div>
              <div>
                <span>OUTCOME</span>
                <strong id="caseOutcome">{currentCase.outcome}</strong>
              </div>
            </div>
            <p className="dr-copy" id="caseSummary">
              {currentCase.summary}
            </p>
            <div className="dr-field">
              <label>DELIVERABLES</label>
              <div className="case-tags" id="caseDeliverables">
                {currentCase.deliverables.map(item => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dr-cta"
              id="caseBookBtn"
              onClick={() => {
                setSelectedScopes([...currentCase.scope]);
                setDrawerTab('brief');
              }}
            >
              Book Similar Campaign →
            </button>
          </div>

          <div className={`dr-pane${drawerTab === 'growth' ? ' active' : ''}`} data-pane="growth">
            <div className="pkg-switch" aria-label="Select package tier">
              {(['starter', 'growth', 'scale'] as PackageTierKey[]).map(tier => (
                <button
                  key={tier}
                  type="button"
                  data-tier={tier}
                  aria-pressed={activeTier === tier}
                  onClick={() => handleSelectTier(tier)}
                >
                  {tier.charAt(0).toUpperCase() + tier.slice(1)}
                </button>
              ))}
            </div>
            <div className="pkg-card" id="pkgCard" ref={pkgCardRef}>
              <div className="pkg-card-head">
                <div className="pkg-tag" id="pkgTag">
                  {currentPkg.tag}
                </div>
                <div className="pkg-name" id="pkgName">
                  {currentPkg.name}
                </div>
                <div className="pkg-desc" id="pkgDesc">
                  {currentPkg.desc}
                </div>
              </div>
              <div className="pkg-list">
                <div className="pkg-row">
                  <span>Reels &amp; Short-Form</span>
                  <strong id="pkgReels">{currentPkg.reels}</strong>
                </div>
                <div className="pkg-row">
                  <span>Static Design Posts</span>
                  <strong id="pkgPosts">{currentPkg.posts}</strong>
                </div>
                <div className="pkg-row">
                  <span>Stories &amp; Page Handling</span>
                  <strong id="pkgStories">{currentPkg.stories}</strong>
                </div>
                <div className="pkg-row">
                  <span>In-House Shoot Day</span>
                  <strong id="pkgShoots">{currentPkg.shoots}</strong>
                </div>
                <div className="pkg-row">
                  <span>Performance Report</span>
                  <strong id="pkgReport">{currentPkg.report}</strong>
                </div>
              </div>
            </div>
            <div className="pkg-note">
              <span>
                <strong>Not sure which tier fits?</strong> Request a Free Brand Audit — honest feedback on content, profile &amp; competition.
              </span>
            </div>
          </div>

          <div className={`dr-pane${drawerTab === 'studio' ? ' active' : ''}`} data-pane="studio">
            <p className="dr-copy">
              Kyron Productions is a digital marketing and growth agency. Ads, SEO, content and branding — handled in-house by a team that actually shoots, edits and ships every week.
            </p>
            <div className="dr-stats">
              <div>
                <strong>12+</strong>
                <span>BRANDS HANDLED</span>
              </div>
              <div>
                <strong>60+</strong>
                <span>POSTS PUBLISHED</span>
              </div>
              <div>
                <strong>7</strong>
                <span>INDUSTRIES</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>IN-HOUSE PRODUCTION</span>
              </div>
            </div>
            <MarketingModelsShowcase isVisible={drawerOpen && drawerTab === 'studio'} />
            <div className="dr-nav" aria-label="Jump to section">
              <button
                type="button"
                data-jump="0"
                onClick={() => {
                  scrollToTrackProgress(0);
                  closeDrawer();
                }}
              >
                <span>01 / INTRO</span>
                <em>p = 0.0</em>
              </button>
              <button
                type="button"
                data-jump="0.35"
                onClick={() => {
                  scrollToTrackProgress(0.35);
                  closeDrawer();
                }}
              >
                <span>02 / 3D SHOWCASE RIBBON</span>
                <em>p = 0.35</em>
              </button>
              <button
                type="button"
                data-jump="1"
                onClick={() => {
                  scrollToTrackProgress(1);
                  closeDrawer();
                }}
              >
                <span>03 / SELECTED WORK GRID</span>
                <em>p = 1.0</em>
              </button>
              {[
                { anchor: '#about', label: '04 / BRAND & CAPABILITIES', tag: 'AGENCY' },
                { anchor: '#team', label: '05 / MEET THE TEAM', tag: 'CREW' },
                { anchor: '#projects', label: '06 / REELS & PROJECTS', tag: 'REELS' },
                { anchor: '#brandAudit', label: '07 / FREE BRAND AUDIT', tag: 'AUDIT' },
                { anchor: '#testimonials', label: '08 / CLIENTS ON INSTAGRAM', tag: 'IG' },
                { anchor: '#enquiry', label: '09 / PROJECT ENQUIRY', tag: 'CONTACT' },
              ].map(nav => (
                <button
                  key={nav.anchor}
                  type="button"
                  data-anchor={nav.anchor}
                  onClick={() => {
                    scrollToSection(nav.anchor);
                    closeDrawer();
                  }}
                >
                  <span>{nav.label}</span>
                  <em>{nav.tag}</em>
                </button>
              ))}
            </div>
            <div className="lp-social-block" style={{ paddingTop: '14px' }}>
              <div className="lp-social-label">SOCIAL CHANNELS</div>
              <div className="social-icon-row">
                <a
                  className="social-icon-btn"
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram @kyron.productions"
                >
                  <InstagramIcon />
                </a>
                <a
                  className="social-icon-btn"
                  href={SITE_CONFIG.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Kyron Productions"
                >
                  <YouTubeIcon />
                </a>
                <a
                  className="social-icon-btn"
                  href={`mailto:${SITE_CONFIG.email}`}
                  aria-label={`Email ${SITE_CONFIG.email}`}
                >
                  <MailIcon />
                </a>
              </div>
            </div>
          </div>

          <form
            className={`dr-pane${drawerTab === 'brief' ? ' active' : ''}`}
            data-pane="brief"
            id="briefForm"
            noValidate
            onSubmit={handleBriefSubmit}
          >
            <input
              type="text"
              name="companyWebsite"
              tabIndex={-1}
              autoComplete="off"
              value={briefTrap}
              onChange={e => setBriefTrap(e.target.value)}
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
            />
            <div className="dr-field">
              <label htmlFor="brandInput">BRAND OR COMPANY NAME</label>
              <input
                id="brandInput"
                type="text"
                placeholder="e.g. Acme Studio"
                value={brandInput}
                onChange={e => setBrandInput(e.target.value)}
                required
              />
            </div>
            <div className="dr-field">
              <label htmlFor="pkgSelect">PACKAGE</label>
              <select
                id="pkgSelect"
                value={pkgSelect}
                onChange={e => setPkgSelect(e.target.value)}
              >
                <option value="Growth (Most Booked)">Growth — Most Booked (8 reels, 8 posts, 1 shoot/mo)</option>
                <option value="Starter">Starter (4 reels, 6 posts, bi-weekly report)</option>
                <option value="Scale">Scale (14 reels, 12 posts, 2 shoots/mo + ads)</option>
              </select>
            </div>
            <div className="dr-field">
              <label>SCOPE OF WORK</label>
              <div className="dr-chips" id="scopeChips">
                {SCOPES.map(scope => (
                  <button
                    key={scope}
                    type="button"
                    aria-pressed={selectedScopes.includes(scope)}
                    onClick={() => toggleScope(scope)}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </div>
            <div className="dr-err" id="briefErr" hidden={!briefErr}>
              Please enter your brand or company name.
            </div>
            <div className="dr-ok" id="briefOk" hidden={!briefOk}>
              {briefOk}
            </div>
            <button type="submit" className="dr-cta" disabled={briefSubmitting}>
              {briefSubmitting ? 'Sending Proposal…' : 'Request Proposal →'}
            </button>
          </form>
        </div>

        <div className="dr-footer" aria-label="Sidebar quick actions">
          <button
            type="button"
            className="dr-cta-sec"
            id="drawerAuditBtn"
            onClick={() => {
              closeDrawer();
              scrollToSection('brandAudit');
              document.getElementById('auditHandle')?.focus({ preventScroll: true });
            }}
          >
            Free Brand Audit
          </button>
          <button
            type="button"
            className="dr-cta"
            id="bookPkgBtn"
            onClick={() => {
              setPkgSelect(PACKAGES[activeTier].select);
              setDrawerTab('brief');
            }}
          >
            Start This Plan →
          </button>
        </div>
      </div>
    </aside>
  );
}
