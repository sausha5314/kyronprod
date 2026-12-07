export interface BotSectionAnchors {
  trackTop: number;
  trackScrollSpan: number;
  aboutY: number;
  teamY?: number;
  projectsY: number;
  servicesY: number;
  testimonialsY: number;
  enquiryY: number;
  faqY: number;
  maxScrollY: number;
}

export interface BotScrollKeyframe {
  id: string;
  scrollY: number;
  xNdc: number;
  yNdc: number;
  sizePx: number;
  baseYaw: number;
  basePitch: number;
  roll: number;
  bobAmp: number;
  twirlOnEnter?: boolean;
}

export interface BotScrollPose {
  activeStage: string;
  xNdc: number;
  yNdc: number;
  sizePx: number;
  baseYaw: number;
  basePitch: number;
  roll: number;
  bobAmp: number;
}

export interface RelativeLookRotation {
  x: number;
  y: number;
  z: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smootherstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clampBotHorizontalForViewport(
  xNdc: number,
  sizePx: number,
  viewportWidth: number,
  edgePaddingPx = 12,
): number {
  const halfW = Math.max(160, viewportWidth * 0.5);
  const safeMarginPx = sizePx * 0.52 + edgePaddingPx;
  const maxAbsNdc = clamp(1 - safeMarginPx / halfW, 0.58, 0.92);
  return clamp(xNdc, -maxAbsNdc, maxAbsNdc);
}

export function buildBotScrollKeyframes(
  anchors: BotSectionAnchors,
  isMobile: boolean,
  viewportWidth = 1440,
): BotScrollKeyframe[] {
  const span = Math.max(400, anchors.trackScrollSpan);
  const trackTop = Math.max(0, anchors.trackTop);
  const maxY = Math.max(trackTop + span + 200, anchors.maxScrollY);
  const teamY = anchors.teamY ?? Math.round((anchors.aboutY + anchors.projectsY) * 0.5);

  const flankX = isMobile ? 0.7 : viewportWidth < 1360 ? 0.88 : 0.915;

  const raw: BotScrollKeyframe[] = isMobile
    ? [
        {
          id: 'hero',
          scrollY: trackTop,
          xNdc: 0.0,
          yNdc: 0.52,
          sizePx: 116,
          baseYaw: 0.0,
          basePitch: 0.04,
          roll: 0.0,
          bobAmp: 0.12,
        },
        {
          id: 'ribbon',
          scrollY: trackTop + span * 0.42,
          xNdc: flankX,
          yNdc: 0.56,
          sizePx: 82,
          baseYaw: -0.26,
          basePitch: 0.06,
          roll: -0.09,
          bobAmp: 0.13,
          twirlOnEnter: true,
        },
        {
          id: 'grid',
          scrollY: trackTop + span * 0.9,
          xNdc: flankX,
          yNdc: 0.58,
          sizePx: 78,
          baseYaw: -0.24,
          basePitch: 0.05,
          roll: 0.03,
          bobAmp: 0.11,
        },
        {
          id: 'about',
          scrollY: anchors.aboutY - 120,
          xNdc: flankX,
          yNdc: -0.7,
          sizePx: 80,
          baseYaw: -0.24,
          basePitch: -0.04,
          roll: -0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'team',
          scrollY: teamY - 120,
          xNdc: -flankX,
          yNdc: -0.7,
          sizePx: 78,
          baseYaw: 0.24,
          basePitch: -0.04,
          roll: 0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'projects',
          scrollY: anchors.projectsY - 120,
          xNdc: flankX,
          yNdc: -0.7,
          sizePx: 78,
          baseYaw: -0.24,
          basePitch: -0.04,
          roll: -0.04,
          bobAmp: 0.11,
        },
        {
          id: 'services',
          scrollY: anchors.servicesY - 120,
          xNdc: -flankX,
          yNdc: -0.7,
          sizePx: 78,
          baseYaw: 0.24,
          basePitch: -0.04,
          roll: 0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'testimonials',
          scrollY: anchors.testimonialsY - 120,
          xNdc: flankX,
          yNdc: -0.76,
          sizePx: 74,
          baseYaw: -0.24,
          basePitch: -0.04,
          roll: -0.04,
          bobAmp: 0.1,
        },
        {
          id: 'enquiry',
          scrollY: anchors.enquiryY - 120,
          xNdc: -flankX,
          yNdc: -0.7,
          sizePx: 78,
          baseYaw: 0.26,
          basePitch: -0.05,
          roll: 0.02,
          bobAmp: 0.12,
        },
        {
          id: 'faq',
          scrollY: anchors.faqY - 120,
          xNdc: flankX,
          yNdc: -0.7,
          sizePx: 78,
          baseYaw: -0.24,
          basePitch: -0.04,
          roll: -0.03,
          bobAmp: 0.11,
          twirlOnEnter: true,
        },
        {
          id: 'footer',
          scrollY: maxY,
          xNdc: flankX,
          yNdc: -0.68,
          sizePx: 82,
          baseYaw: -0.2,
          basePitch: -0.03,
          roll: 0.0,
          bobAmp: 0.13,
        },
      ]
    : [
        {
          id: 'hero',
          scrollY: trackTop,
          xNdc: 0.0,
          yNdc: 0.55,
          sizePx: 162,
          baseYaw: 0.0,
          basePitch: 0.05,
          roll: 0.0,
          bobAmp: 0.13,
        },
        {
          id: 'ribbon',
          scrollY: trackTop + span * 0.4,
          xNdc: flankX - 0.03,
          yNdc: 0.08,
          sizePx: 118,
          baseYaw: -0.34,
          basePitch: 0.04,
          roll: -0.1,
          bobAmp: 0.14,
          twirlOnEnter: true,
        },
        {
          id: 'grid',
          scrollY: trackTop + span * 0.9,
          xNdc: flankX,
          yNdc: 0.52,
          sizePx: 104,
          baseYaw: -0.3,
          basePitch: 0.05,
          roll: 0.04,
          bobAmp: 0.12,
        },
        {
          id: 'about',
          scrollY: anchors.aboutY - 120,
          xNdc: flankX,
          yNdc: -0.74,
          sizePx: 104,
          baseYaw: -0.32,
          basePitch: -0.05,
          roll: -0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'team',
          scrollY: teamY - 120,
          xNdc: -flankX,
          yNdc: -0.74,
          sizePx: 104,
          baseYaw: 0.32,
          basePitch: -0.05,
          roll: 0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'projects',
          scrollY: anchors.projectsY - 120,
          xNdc: flankX,
          yNdc: -0.74,
          sizePx: 104,
          baseYaw: -0.32,
          basePitch: -0.05,
          roll: -0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'services',
          scrollY: anchors.servicesY - 120,
          xNdc: -flankX,
          yNdc: -0.74,
          sizePx: 104,
          baseYaw: 0.32,
          basePitch: -0.05,
          roll: 0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'testimonials',
          scrollY: anchors.testimonialsY - 120,
          xNdc: flankX,
          yNdc: -0.76,
          sizePx: 94,
          baseYaw: -0.32,
          basePitch: -0.05,
          roll: -0.04,
          bobAmp: 0.1,
        },
        {
          id: 'enquiry',
          scrollY: anchors.enquiryY - 120,
          xNdc: -flankX,
          yNdc: -0.74,
          sizePx: 104,
          baseYaw: 0.34,
          basePitch: -0.05,
          roll: 0.02,
          bobAmp: 0.12,
        },
        {
          id: 'faq',
          scrollY: anchors.faqY - 120,
          xNdc: -0.78,
          yNdc: -0.66,
          sizePx: 114,
          baseYaw: 0.32,
          basePitch: -0.03,
          roll: 0.04,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
        {
          id: 'footer',
          scrollY: maxY,
          xNdc: flankX,
          yNdc: -0.76,
          sizePx: 102,
          baseYaw: -0.28,
          basePitch: -0.04,
          roll: 0.0,
          bobAmp: 0.12,
          twirlOnEnter: true,
        },
      ];

  let prevY = -1;
  return raw.map(kf => {
    const scrollY = Math.max(prevY + 1, Math.round(kf.scrollY));
    prevY = scrollY;
    const safeX = clampBotHorizontalForViewport(kf.xNdc, kf.sizePx, viewportWidth, isMobile ? 10 : 12);
    return { ...kf, scrollY, xNdc: safeX };
  });
}

export function evaluateBotScrollPose(
  scrollY: number,
  keyframes: BotScrollKeyframe[],
): BotScrollPose {
  if (keyframes.length === 0) {
    return {
      activeStage: 'hero',
      xNdc: 0,
      yNdc: 0.56,
      sizePx: 138,
      baseYaw: 0,
      basePitch: 0,
      roll: 0,
      bobAmp: 0.13,
    };
  }

  const first = keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (scrollY <= first.scrollY) {
    return {
      activeStage: first.id,
      xNdc: first.xNdc,
      yNdc: first.yNdc,
      sizePx: first.sizePx,
      baseYaw: first.baseYaw,
      basePitch: first.basePitch,
      roll: first.roll,
      bobAmp: first.bobAmp,
    };
  }
  if (scrollY >= last.scrollY) {
    return {
      activeStage: last.id,
      xNdc: last.xNdc,
      yNdc: last.yNdc,
      sizePx: last.sizePx,
      baseYaw: last.baseYaw,
      basePitch: last.basePitch,
      roll: last.roll,
      bobAmp: last.bobAmp,
    };
  }

  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (scrollY >= keyframes[i].scrollY && scrollY <= keyframes[i + 1].scrollY) {
      idx = i;
      break;
    }
  }

  const a = keyframes[idx];
  const b = keyframes[idx + 1];
  const denom = Math.max(1, b.scrollY - a.scrollY);
  const rawT = clamp((scrollY - a.scrollY) / denom, 0, 1);
  const easeT = smootherstep(rawT);

  const crossDist = Math.abs(b.xNdc - a.xNdc);
  const bothLower = a.yNdc < -0.2 && b.yNdc < -0.2;
  const arcOffset =
    crossDist > 0.6
      ? Math.sin(easeT * Math.PI) * (bothLower ? -0.07 : 0.08)
      : 0;

  const xNdc = clamp(lerp(a.xNdc, b.xNdc, easeT), -0.92, 0.92);
  const yNdc = clamp(lerp(a.yNdc, b.yNdc, easeT) + arcOffset, -0.76, 0.72);
  const horizBank = clamp(-(b.xNdc - a.xNdc) * Math.sin(easeT * Math.PI) * 0.12, -0.2, 0.2);

  return {
    activeStage: rawT < 0.5 ? a.id : b.id,
    xNdc,
    yNdc,
    sizePx: lerp(a.sizePx, b.sizePx, easeT),
    baseYaw: lerp(a.baseYaw, b.baseYaw, easeT),
    basePitch: lerp(a.basePitch, b.basePitch, easeT),
    roll: lerp(a.roll, b.roll, easeT) + horizBank,
    bobAmp: lerp(a.bobAmp, b.bobAmp, easeT),
  };
}

export function computeRelativeLookAt(
  mouseNdcX: number,
  mouseNdcY: number,
  botNdcX: number,
  botNdcY: number,
  scrollVelocityPxPerSec = 0,
): RelativeLookRotation {
  const dx = clamp((mouseNdcX - botNdcX) * 0.92, -1.2, 1.2);
  const dy = clamp((mouseNdcY - botNdcY) * 0.92, -1.05, 1.05);

  const velPitch = clamp(scrollVelocityPxPerSec * 0.000085, -0.2, 0.2);
  const velRoll = clamp(-scrollVelocityPxPerSec * 0.000035, -0.1, 0.1);

  return {
    x: clamp(-dy * 0.52 + velPitch, -0.58, 0.58),
    y: clamp(dx * 0.7, -0.8, 0.8),
    z: clamp(-dx * 0.13 + velRoll, -0.24, 0.24),
  };
}
