'use client';

import { useEffect, useRef, useState } from 'react';
import type { EnquiryScope } from '@/types';
import { SITE_CONFIG } from '@/config/site';
import { InstagramIcon, MailIcon, YouTubeIcon } from '@/components/ui/SocialIcons';
import { validateEnquiry } from '@/lib/utils/enquiry';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

const SCOPES: EnquiryScope[] = ['ADS', 'CONTENT', 'SEO', 'BRANDING'];

export function EnquirySection() {
  const { enquiryState, setEnquiryState, enquiryFocusNonce } = useStudioUI();

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [brand, setBrand] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (enquiryFocusNonce > 0) {
      nameInputRef.current?.focus({ preventScroll: true });
    }
  }, [enquiryFocusNonce]);

  const toggleScope = (scope: EnquiryScope) => {
    setEnquiryState(prev => ({
      ...prev,
      scopes: prev.scopes.includes(scope)
        ? prev.scopes.filter(s => s !== scope)
        : [...prev.scopes, scope],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateEnquiry({
      name,
      contact,
      brand,
      plan: enquiryState.plan,
      scopes: enquiryState.scopes,
    });
    if (!res.ok) {
      setErrMsg(res.error);
      setOkMsg('');
      return;
    }
    setErrMsg('');
    setOkMsg(res.message);
  };

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="enquiry" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="enquiry" aria-labelledby="enquiry-heading">
        <div className="lp-stack-surface">
          <div className="lp-cta-box" data-reveal>
            <div className="lp-cta-copy">
              <div className="lp-kicker" style={{ marginBottom: 0 }}>
                06 · Start an Enquiry
              </div>
              <h2 className="lp-h2" id="enquiry-heading">
                Ready to grow your brand with an <em>in-house crew?</em>
              </h2>
              <p className="lp-lead">
                Share your goals and target timeline. Our production and growth leads in Bhilai &amp; Raipur respond within 24 hours with a tailored scope and shoot calendar.
              </p>
              <div className="lp-cta-meta">
                <div>
                  <strong>STUDIO</strong> · {SITE_CONFIG.location}
                </div>
                <div>
                  <strong>DIRECT</strong> ·{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    style={{
                      color: 'inherit',
                      textDecoration: 'none',
                      borderBottom: '1px solid var(--violet-line)',
                    }}
                  >
                    {SITE_CONFIG.email}
                  </a>
                </div>
                <div>
                  <strong>RESPONSE</strong> · Within 1 business day
                </div>
              </div>
              <div className="lp-social-block">
                <div className="lp-social-label">FOLLOW &amp; CONNECT</div>
                <div className="social-row">
                  <a
                    className="social-link"
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Kyron Productions on Instagram @kyron.productions"
                  >
                    <InstagramIcon />
                    <span>{SITE_CONFIG.instagramHandle}</span>
                  </a>
                  <a
                    className="social-link"
                    href={SITE_CONFIG.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Kyron Productions on YouTube"
                  >
                    <YouTubeIcon />
                    <span>YouTube</span>
                  </a>
                  <a
                    className="social-link"
                    href={`mailto:${SITE_CONFIG.email}`}
                    aria-label={`Email Kyron Productions at ${SITE_CONFIG.email}`}
                  >
                    <MailIcon />
                    <span>Email Studio</span>
                  </a>
                </div>
              </div>
            </div>

            <form className="lp-form" id="enquiryForm" noValidate onSubmit={handleSubmit}>
              <div className="lp-form-row">
                <div className="dr-field">
                  <label htmlFor="enqName">YOUR NAME</label>
                  <input
                    ref={nameInputRef}
                    id="enqName"
                    type="text"
                    placeholder="e.g. Aarav Patel"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="dr-field">
                  <label htmlFor="enqContact">EMAIL OR PHONE</label>
                  <input
                    id="enqContact"
                    type="text"
                    placeholder="name@company.com or +91..."
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="lp-form-row">
                <div className="dr-field">
                  <label htmlFor="enqBrand">BRAND / COMPANY</label>
                  <input
                    id="enqBrand"
                    type="text"
                    placeholder="e.g. Northstar Roasters"
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    required
                  />
                </div>
                <div className="dr-field">
                  <label htmlFor="enqPlan">PREFERRED PACKAGE</label>
                  <select
                    id="enqPlan"
                    value={enquiryState.plan}
                    onChange={e =>
                      setEnquiryState(prev => ({ ...prev, plan: e.target.value }))
                    }
                  >
                    <option value="Growth (Most Booked)">
                      Growth — Most Booked (8 reels, 8 posts)
                    </option>
                    <option value="Starter">Starter (4 reels, 6 posts)</option>
                    <option value="Scale">Scale (14 reels, 12 posts + ads)</option>
                    <option value="Custom Campaign">Custom Film / Launch Campaign</option>
                  </select>
                </div>
              </div>
              <div className="dr-field">
                <label>SERVICES NEEDED</label>
                <div className="dr-chips" id="enqScopeChips">
                  {SCOPES.map(scope => (
                    <button
                      key={scope}
                      type="button"
                      aria-pressed={enquiryState.scopes.includes(scope)}
                      onClick={() => toggleScope(scope)}
                    >
                      {scope}
                    </button>
                  ))}
                </div>
              </div>
              <div className="dr-field">
                <label htmlFor="enqNotes">PROJECT GOALS (OPTIONAL)</label>
                <textarea
                  id="enqNotes"
                  placeholder={enquiryState.notesPlaceholder}
                  value={enquiryState.notes}
                  onChange={e =>
                    setEnquiryState(prev => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>
              <div className="dr-err" id="enqErr" hidden={!errMsg}>
                {errMsg}
              </div>
              <div className="dr-ok" id="enqOk" hidden={!okMsg}>
                {okMsg}
              </div>
              <button type="submit" className="dr-cta">
                SCHEDULE DISCOVERY CALL →
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
