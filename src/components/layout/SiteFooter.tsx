'use client';

import { BrandMark } from '@/components/ui/BrandMark';
import { InstagramIcon, MailIcon, YouTubeIcon } from '@/components/ui/SocialIcons';
import { SITE_CONFIG } from '@/config/site';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

const FOOTER_NAV_LINKS = [
  { href: '#track', label: '3D Showcase' },
  { href: '#about', label: 'About Studio' },
  { href: '#team', label: 'Meet the Team' },
  { href: '#projects', label: 'Reels & Projects' },
  { href: '#services', label: 'Services & Free Audit' },
  { href: '#testimonials', label: 'Clients on Instagram' },
  { href: '#enquiry', label: 'Start Enquiry' },
  { href: '#faq', label: 'Studio FAQ' },
] as const;

export function SiteFooter() {
  const { scrollToSection, enquireWithScope, openDrawer } = useStudioUI();

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="siteFooter" aria-hidden="true" />
      <footer className="lp-footer-wrap" id="siteFooter">
        <div className="lp-footer">
          <div className="lp-foot-col" data-reveal>
            <a
              href="#track"
              className="lp-brand"
              onClick={e => {
                e.preventDefault();
                scrollToSection('track');
              }}
            >
              <BrandMark />
              Kyron<em>Productions</em>
            </a>
            <p>
              Full-stack social media marketing, in-house film production, and performance growth studio based in Bhilai &amp; Raipur.
            </p>
            <div className="social-icon-row" aria-label="Kyron Productions social media links">
              <a
                className="social-icon-btn"
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @kyron.productions"
                title="Instagram @kyron.productions"
              >
                <InstagramIcon />
              </a>
              <a
                className="social-icon-btn"
                href={SITE_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Kyron Productions"
                title="YouTube Kyron Productions"
              >
                <YouTubeIcon />
              </a>
              <a
                className="social-icon-btn"
                href={`mailto:${SITE_CONFIG.email}`}
                aria-label={`Email ${SITE_CONFIG.email}`}
                title={`Email ${SITE_CONFIG.email}`}
              >
                <MailIcon />
              </a>
            </div>
          </div>

          <div className="lp-foot-col" data-reveal data-delay="1">
            <div className="lp-foot-head">NAVIGATION</div>
            <div className="lp-foot-list">
              {FOOTER_NAV_LINKS.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={e => {
                    e.preventDefault();
                    scrollToSection(link.href.slice(1));
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="lp-foot-col" data-reveal data-delay="2">
            <div className="lp-foot-head">CAPABILITIES</div>
            <div className="lp-foot-list">
              <button type="button" data-enquire-scope="ADS" onClick={() => enquireWithScope('ADS')}>
                Performance Ads
              </button>
              <button type="button" data-enquire-scope="CONTENT" onClick={() => enquireWithScope('CONTENT')}>
                Reels &amp; Short-Form
              </button>
              <button type="button" data-enquire-scope="SEO" onClick={() => enquireWithScope('SEO')}>
                Search &amp; SEO
              </button>
              <button type="button" data-enquire-scope="BRANDING" onClick={() => enquireWithScope('BRANDING')}>
                Brand Identity
              </button>
              <button type="button" id="footPkgBtn" onClick={() => openDrawer('growth')}>
                Growth Packages
              </button>
            </div>
          </div>

          <div className="lp-foot-col" data-reveal data-delay="3">
            <div className="lp-foot-head">STUDIO DESK</div>
            <div className="lp-foot-contact">
              <div>{SITE_CONFIG.location}</div>
              <div>
                <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
              </div>
              <div>
                <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer">
                  {SITE_CONFIG.instagramHandle}
                </a>
              </div>
            </div>
            <button
              type="button"
              className="lp-foot-top"
              id="backTopBtn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              BACK TO TOP ↑
            </button>
          </div>
        </div>
        <div className="lp-foot-bottom">
          <span>© 2026 Kyron Productions · Bhilai &amp; Raipur, Chhattisgarh</span>
          <span>Shot, edited &amp; shipped in-house every week.</span>
        </div>
      </footer>
    </>
  );
}
