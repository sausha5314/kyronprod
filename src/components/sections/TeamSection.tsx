'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion } from 'motion/react';
import { BarChart3, Camera, Clapperboard, Film, Sparkles, TrendingUp, Users } from 'lucide-react';
import {
  TEAM_MEMBERS,
  filterTeamMembers,
  formatCrewSlateIndex,
  resolveActiveTeamMember,
  type TeamSpecialty,
} from '@/data/teamCrew';
import { useStudioUI } from '@/components/providers/StudioUIProvider';

const FILTER_OPTIONS: Array<{ key: TeamSpecialty; label: string }> = [
  { key: 'all', label: 'All Crew' },
  { key: 'film', label: 'Film & Edit' },
  { key: 'growth', label: 'Growth & Ads' },
];

function FilterIcon({ filter }: { filter: TeamSpecialty }) {
  if (filter === 'film') return <Film size={12} strokeWidth={2.1} aria-hidden="true" />;
  if (filter === 'growth') return <TrendingUp size={12} strokeWidth={2.1} aria-hidden="true" />;
  return <Users size={12} strokeWidth={2.1} aria-hidden="true" />;
}

function CrewRoleBadgeIcon({ memberId }: { memberId: string }) {
  if (memberId.includes('meera')) return <Camera size={12} strokeWidth={2.1} aria-hidden="true" />;
  if (memberId.includes('rohan')) return <BarChart3 size={12} strokeWidth={2.1} aria-hidden="true" />;
  if (memberId.includes('ananya')) return <Clapperboard size={12} strokeWidth={2.1} aria-hidden="true" />;
  return <Sparkles size={12} strokeWidth={2.1} aria-hidden="true" />;
}

export function TeamSection() {
  const { briefWithTeamMember, refreshStackDeck } = useStudioUI();
  const [filterKey, setFilterKey] = useState<TeamSpecialty>('all');
  const [activeId, setActiveId] = useState<string>(TEAM_MEMBERS[0].id);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const photoWrapRef = useRef<HTMLDivElement | null>(null);
  const briefCardRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasInteractedRef = useRef(false);

  const visibleMembers = filterTeamMembers(filterKey, TEAM_MEMBERS);
  const selectedMember = resolveActiveTeamMember(activeId, visibleMembers);
  const selectedIdx = Math.max(
    0,
    visibleMembers.findIndex(m => m.id === selectedMember.id),
  );

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__getTeamSpotlightState = () => ({
      filter: filterKey,
      activeId: selectedMember.id,
      visibleCount: visibleMembers.length,
      spotlightName: selectedMember.name,
      ctaLabel: `Brief with ${selectedMember.firstName} →`,
    });
  }, [filterKey, selectedMember, visibleMembers.length]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (photoWrapRef.current) {
      gsap.fromTo(
        photoWrapRef.current,
        { opacity: 0.45, scale: 1.045 },
        { opacity: 1, scale: 1, duration: 0.46, ease: 'power3.out', overwrite: 'auto' },
      );
    }
    if (briefCardRef.current) {
      gsap.fromTo(
        briefCardRef.current,
        { opacity: 0.5, y: 10 },
        { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', overwrite: 'auto' },
      );
    }
  }, [selectedMember.id, filterKey]);

  const handleFilterChange = (nextFilter: TeamSpecialty) => {
    hasInteractedRef.current = true;
    const nextList = filterTeamMembers(nextFilter, TEAM_MEMBERS);
    const nextSelected = resolveActiveTeamMember(activeId, nextList);
    setFilterKey(nextFilter);
    setActiveId(nextSelected.id);
    requestAnimationFrame(() => refreshStackDeck());
  };

  const handleSelectMember = (id: string) => {
    if (id === selectedMember.id) return;
    hasInteractedRef.current = true;
    setActiveId(id);
  };

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="team" aria-hidden="true" />
      <section className="lp-sec lp-stack-card" id="team" aria-labelledby="team-heading">
        <div className="lp-stack-surface">
          <div className="team-head-row" data-reveal>
            <div>
              <div className="lp-kicker">02 · Meet the Team</div>
              <h2 className="lp-h2" id="team-heading">
                The humans behind every <em>shoot, cut,</em> and spike in ROAS.
              </h2>
            </div>
            <div className="team-head-controls">
              <div
                className="team-filters"
                id="teamFilterBar"
                role="group"
                aria-label="Filter team by specialty"
              >
                {FILTER_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    data-team-filter={opt.key}
                    aria-pressed={filterKey === opt.key}
                    onClick={() => handleFilterChange(opt.key)}
                  >
                    <FilterIcon filter={opt.key} />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
              <div className="team-caption">
                In-house Bhilai &amp; Raipur studio · Select a crew lead
              </div>
            </div>
          </div>

          <div className="team-spotlight-layout" id="teamSpotlightLayout">
            <figure className="team-stage" id="teamStageCard" aria-live="polite" data-reveal>
              <span className="team-stage-fallback" id="teamStageInitials" aria-hidden="true">
                {selectedMember.initials}
              </span>
              {!imgFailed[selectedMember.id] && (
                <div
                  ref={photoWrapRef}
                  style={{ position: 'absolute', inset: 0, zIndex: 1 }}
                >
                  <Image
                    className="team-stage-img"
                    id="teamStagePhoto"
                    src={selectedMember.photoUrl}
                    alt={`${selectedMember.name}, ${selectedMember.role} at Kyron Productions`}
                    fill
                    sizes="(max-width: 960px) 100vw, 480px"
                    style={{ objectFit: 'cover', objectPosition: 'center 16%' }}
                    onError={() =>
                      setImgFailed(prev => ({ ...prev, [selectedMember.id]: true }))
                    }
                  />
                </div>
              )}
              <div className="team-stage-scrim" aria-hidden="true" />
              <div className="team-stage-slate">
                <span id="teamStageIndex">
                  CREW {formatCrewSlateIndex(selectedIdx, visibleMembers.length)}
                </span>
                <span>BHILAI · RAIPUR</span>
              </div>
              <figcaption className="team-stage-foot">
                <motion.div
                  key={selectedMember.id}
                  className="team-stage-moniker"
                  id="teamStageMoniker"
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <CrewRoleBadgeIcon memberId={selectedMember.id} />
                  <span>{selectedMember.playfulTitle}</span>
                </motion.div>
                <div className="team-stage-role" id="teamStageRole">
                  {selectedMember.role}
                </div>
              </figcaption>
            </figure>

            <div className="team-editorial" data-reveal data-delay="1">
              <div
                className="team-cast-list"
                id="teamCastList"
                role="listbox"
                aria-label="Studio crew roster"
              >
                {visibleMembers.map((member, idx) => {
                  const isActive = member.id === selectedMember.id;
                  return (
                    <button
                      key={member.id}
                      ref={el => {
                        rowRefs.current[idx] = el;
                      }}
                      type="button"
                      className="team-cast-row"
                      role="option"
                      aria-selected={isActive}
                      data-member-id={member.id}
                      onClick={() => handleSelectMember(member.id)}
                      onKeyDown={e => {
                        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                        e.preventDefault();
                        const nextIdx =
                          (idx + (e.key === 'ArrowDown' ? 1 : -1) + visibleMembers.length) %
                          visibleMembers.length;
                        rowRefs.current[nextIdx]?.focus();
                        handleSelectMember(visibleMembers[nextIdx].id);
                      }}
                    >
                      <span className="team-cast-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="team-cast-info">
                        <span className="team-cast-name">
                          <span className="team-cast-ico" aria-hidden="true">
                            <CrewRoleBadgeIcon memberId={member.id} />
                          </span>
                          {member.name}
                        </span>
                        <span className="team-cast-sub">
                          {member.role} · {member.playfulTitle}
                        </span>
                      </span>
                      <span className="team-cast-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                ref={briefCardRef}
                className="team-brief"
                id="teamBriefCard"
                aria-live="polite"
              >
                <div className="team-brief-top">
                  <h3 className="team-brief-name" id="teamBriefName">
                    {selectedMember.name}
                  </h3>
                  <span className="team-brief-scope" id="teamBriefScope">
                    SCOPE · {selectedMember.enquiryScope}
                  </span>
                </div>
                <p className="team-brief-bio" id="teamBriefBio">
                  {selectedMember.bio}
                </p>
                <div className="team-brief-foot">
                  <div className="team-brief-habit" id="teamBriefHabit">
                    <strong>On set:</strong> {selectedMember.setHabit}
                  </div>
                  <button
                    type="button"
                    className="team-brief-cta"
                    id="teamBriefCta"
                    onClick={() => briefWithTeamMember(selectedMember)}
                  >
                    Brief with {selectedMember.firstName} →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
