'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import {
  Clapperboard,
  Megaphone,
  Search,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { initFloatingChromeBot } from '@/lib/three/floatingChromeBot';
import type { MarketingPropKey } from '@/lib/three/marketingProps3D';
import { getDocTop, scrollToLandingSection } from '@/lib/utils/scrollNavigation';

gsap.registerPlugin(ScrollTrigger);

function PropRoleIcon({ propKey }: { propKey: MarketingPropKey }) {
  switch (propKey) {
    case 'cinema':
      return <Clapperboard size={12} strokeWidth={2.1} aria-hidden="true" />;
    case 'growth':
      return <TrendingUp size={12} strokeWidth={2.1} aria-hidden="true" />;
    case 'signal':
      return <Megaphone size={12} strokeWidth={2.1} aria-hidden="true" />;
    default:
      return <Search size={12} strokeWidth={2.1} aria-hidden="true" />;
  }
}

export function ChromeBotOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speechRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const soundBtnRef = useRef<HTMLButtonElement | null>(null);
  const [activePropKey, setActivePropKey] = useState<MarketingPropKey>('cinema');

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    const dispose = initFloatingChromeBot({
      THREE,
      gsap,
      ScrollTrigger,
      canvasEl,
      speechEl: speechRef.current,
      speechBadgeEl: badgeRef.current,
      speechTextEl: textRef.current,
      soundToggleEl: soundBtnRef.current,
      onStageSync: (_stageId, propKey) => setActivePropKey(propKey),
      getAnchors: () => {
        const trackEl = document.getElementById('track');
        const vh = Math.max(1, window.innerHeight);
        return {
          trackTop: getDocTop('track'),
          trackScrollSpan: Math.max(400, (trackEl ? trackEl.offsetHeight : vh * 9) - vh),
          aboutY: getDocTop('about'),
          teamY: getDocTop('team'),
          projectsY: getDocTop('projects'),
          servicesY: getDocTop('services'),
          testimonialsY: getDocTop('testimonials'),
          enquiryY: getDocTop('enquiry'),
          faqY: getDocTop('faq'),
          maxScrollY: Math.max(1000, document.documentElement.scrollHeight - vh),
        };
      },
    });

    return () => {
      dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="companionBotCanvas" aria-hidden="true" />
      <div ref={speechRef} id="botSpeechBubble" role="status" aria-live="polite" aria-atomic="true">
        <div className="bot-speech-card">
          <div className="bot-speech-top">
            <div className="bot-speech-meta">
              <motion.span
                key={activePropKey}
                className="bot-role-ico"
                initial={{ scale: 0.72, rotate: -14, opacity: 0.4 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                aria-hidden="true"
              >
                <PropRoleIcon propKey={activePropKey} />
              </motion.span>
              <span className="bot-speech-name">Kyro</span>
              <span className="bot-speech-sep" aria-hidden="true">
                ·
              </span>
              <span ref={badgeRef} className="bot-speech-badge" id="botSpeechBadge">
                Welcome
              </span>
            </div>
            <div className="bot-speech-ctrl">
              <span className="bot-wave" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <button
                ref={soundBtnRef}
                type="button"
                className="bot-sound-btn"
                id="botSoundBtn"
                aria-pressed="true"
                aria-label="Mute Kyro robo-kid sound"
                title="Toggle Kyro sound"
              >
                <Volume2 className="ico-on" aria-hidden="true" />
                <VolumeX className="ico-off" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p ref={textRef} className="bot-speech-text" id="botSpeechText">
            Hi! I&apos;m Kyro — scroll down to watch our films fly in 3D!
          </p>
          <div className="bot-speech-actions">
            <button
              type="button"
              className="bot-tip-btn"
              id="botTipBtn"
              onClick={() => {
                const botApi = (
                  window as unknown as {
                    __KYRON_BOT__?: { triggerPulse?: (opts: { cycleTip?: boolean }) => void };
                  }
                ).__KYRON_BOT__;
                botApi?.triggerPulse?.({ cycleTip: true });
              }}
            >
              <Sparkles size={11} strokeWidth={2.2} aria-hidden="true" />
              <span>Growth Tip</span>
            </button>
            <button
              type="button"
              className="bot-audit-jump"
              id="botAuditJumpBtn"
              onClick={() => scrollToLandingSection('brandAudit', 'smooth')}
            >
              Free Audit →
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
