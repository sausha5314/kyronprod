'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Volume2, VolumeX } from 'lucide-react';
import { initFloatingChromeBot } from '@/lib/three/floatingChromeBot';
import { getDocTop } from '@/lib/utils/scrollNavigation';

gsap.registerPlugin(ScrollTrigger);

export function ChromeBotOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speechRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const soundBtnRef = useRef<HTMLButtonElement | null>(null);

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
        </div>
      </div>
    </>
  );
}
