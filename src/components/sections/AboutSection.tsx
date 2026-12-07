'use client';

import { motion } from 'motion/react';
import {
  Award,
  BarChart3,
  Camera,
  Clapperboard,
  Compass,
  Film,
  Flame,
  Layers,
  Share2,
} from 'lucide-react';
import { STUDIO_PROOF_STATS } from '@/data/packages';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

const STAT_ICONS = [Award, Flame, Compass, Clapperboard];

export function AboutSection() {
  const { openDrawer, scrollToSection, enquireWithPlan } = useStudioUI();

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="about" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="about" aria-labelledby="about-heading">
        <div className="lp-stack-surface">
          <div className="lp-sec-head" data-reveal>
            <div>
              <div className="lp-kicker">01 · Inside Kyron Productions</div>
              <h2 className="lp-h2" id="about-heading">
                We grow brands through <em>film, strategy,</em> and weekly shipping.
              </h2>
            </div>
            <p className="lp-lead">
              Our Bhilai &amp; Raipur crew unites creative direction, in-house production, and paid acquisition on one weekly cadence built for measurable growth.
            </p>
          </div>

          <div className="lp-intro-grid">
            <div className="lp-intro-copy" data-reveal>
              <div>
                <h3 className="lp-intro-subhead">
                  One in-house crew shooting, editing, and scaling every week.
                </h3>
                <p className="lp-lead" style={{ marginTop: '16px' }}>
                  Instead of handing briefs across disconnected freelancers, our directors, editors, media buyers, and SEO strategists shoot, edit, publish, and optimize under one roof in Bhilai &amp; Raipur — turning creative output into measurable pipeline.
                </p>
              </div>
              <div className="lp-actions">
                <button
                  type="button"
                  className="lp-btn-pri"
                  id="introEnquiryBtn"
                  onClick={() => scrollToSection('enquiry')}
                >
                  Schedule Discovery Call →
                </button>
                <button
                  type="button"
                  className="lp-btn-sec"
                  id="introPackagesBtn"
                  onClick={() => openDrawer('growth')}
                >
                  Compare Growth Packages
                </button>
                <button
                  type="button"
                  className="lp-btn-sec lp-btn-lab"
                  id="introStudioLabBtn"
                  onClick={() => openDrawer('studio')}
                >
                  <Layers size={14} strokeWidth={2.1} aria-hidden="true" />
                  <span>3D Studio Lab</span>
                </button>
              </div>
            </div>
            <div
              className="lp-retainer"
              aria-label="Most booked growth package"
              data-reveal
              data-delay="1"
            >
              <div className="lp-retainer-head">
                <strong>Growth Retainer</strong>
                <span>MOST BOOKED</span>
              </div>
              <div>
                <div className="pkg-row">
                  <span className="pkg-row-lbl">
                    <Film size={13} strokeWidth={2} aria-hidden="true" /> Reels &amp; Short-Form Film
                  </span>
                  <strong>8 / month</strong>
                </div>
                <div className="pkg-row">
                  <span className="pkg-row-lbl">
                    <Layers size={13} strokeWidth={2} aria-hidden="true" /> Static Design Posts
                  </span>
                  <strong>8 / month</strong>
                </div>
                <div className="pkg-row">
                  <span className="pkg-row-lbl">
                    <Share2 size={13} strokeWidth={2} aria-hidden="true" /> Stories &amp; Page Handling
                  </span>
                  <strong>Included</strong>
                </div>
                <div className="pkg-row">
                  <span className="pkg-row-lbl">
                    <Camera size={13} strokeWidth={2} aria-hidden="true" /> In-House Shoot Day
                  </span>
                  <strong>1 / month</strong>
                </div>
                <div className="pkg-row">
                  <span className="pkg-row-lbl">
                    <BarChart3 size={13} strokeWidth={2} aria-hidden="true" /> Performance Reporting
                  </span>
                  <strong>Monthly PDF</strong>
                </div>
              </div>
              <button
                type="button"
                className="dr-cta"
                id="introGrowthCta"
                onClick={() => enquireWithPlan('Growth (Most Booked)')}
              >
                BOOK GROWTH PLAN →
              </button>
            </div>
          </div>

          <div
            className="lp-proof-row"
            id="studioProofRow"
            aria-label="Studio track record"
            data-reveal
          >
            {STUDIO_PROOF_STATS.map((stat, idx) => {
              const Icon = STAT_ICONS[idx % STAT_ICONS.length];
              return (
                <motion.div
                  key={stat.label}
                  className="lp-proof-cell"
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <span className="lp-proof-ico" aria-hidden="true">
                    <Icon size={14} strokeWidth={2.1} />
                  </span>
                  <strong data-count={stat.count} data-suffix={stat.suffix}>
                    {stat.display}
                  </strong>
                  <span>{stat.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
