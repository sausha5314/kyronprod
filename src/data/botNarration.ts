export interface RoboNote {
  /** Starting frequency in Hz */
  freq: number;
  /** Target pitch-bend frequency in Hz for expressive robo-kid chirp */
  slideTo: number;
  /** Duration in seconds */
  dur: number;
  /** Offset delay from cue start in seconds */
  delay: number;
  /** Oscillator timbre */
  wave: 'sine' | 'triangle';
}

export interface BotSectionScript {
  id: string;
  badge: string;
  text: string;
  melody: RoboNote[];
}

export interface BubblePlacement {
  left: number;
  top: number;
  side: 'left' | 'right' | 'below';
}

export const BOT_SECTION_SCRIPTS: Record<string, BotSectionScript> = {
  hero: {
    id: 'hero',
    badge: 'Welcome',
    text: "Hi! I'm Kyro — scroll down to watch our films fly in 3D!",
    melody: [
      { freq: 520, slideTo: 780, dur: 0.085, delay: 0.0, wave: 'sine' },
      { freq: 760, slideTo: 1040, dur: 0.11, delay: 0.09, wave: 'triangle' },
    ],
  },
  ribbon: {
    id: 'ribbon',
    badge: '3D Showreel',
    text: 'Wheee! Watch our live motion ribbon sweep right through space!',
    melody: [
      { freq: 480, slideTo: 920, dur: 0.12, delay: 0.0, wave: 'sine' },
      { freq: 880, slideTo: 1220, dur: 0.1, delay: 0.11, wave: 'sine' },
      { freq: 1120, slideTo: 860, dur: 0.08, delay: 0.21, wave: 'triangle' },
    ],
  },
  grid: {
    id: 'grid',
    badge: 'Selected Work',
    text: 'Six signature shoots docked in order — tap any card for its story!',
    melody: [
      { freq: 640, slideTo: 740, dur: 0.07, delay: 0.0, wave: 'triangle' },
      { freq: 780, slideTo: 960, dur: 0.08, delay: 0.075, wave: 'sine' },
      { freq: 960, slideTo: 1180, dur: 0.1, delay: 0.16, wave: 'sine' },
    ],
  },
  about: {
    id: 'about',
    badge: 'Our Studio',
    text: 'Inside Kyron Productions — one in-house crew shooting & shipping weekly!',
    melody: [
      { freq: 580, slideTo: 720, dur: 0.08, delay: 0.0, wave: 'sine' },
      { freq: 740, slideTo: 620, dur: 0.07, delay: 0.085, wave: 'triangle' },
      { freq: 680, slideTo: 1020, dur: 0.12, delay: 0.16, wave: 'sine' },
    ],
  },
  team: {
    id: 'team',
    badge: 'The Crew',
    text: 'Meet the humans who shoot, edit, and scale every reel — I mostly supervise!',
    melody: [
      { freq: 660, slideTo: 860, dur: 0.075, delay: 0.0, wave: 'sine' },
      { freq: 860, slideTo: 740, dur: 0.065, delay: 0.08, wave: 'triangle' },
      { freq: 820, slideTo: 1140, dur: 0.11, delay: 0.15, wave: 'sine' },
    ],
  },
  projects: {
    id: 'projects',
    badge: 'Reels & Work',
    text: 'Check out our best Instagram Reels and hover any campaign for live motion!',
    melody: [
      { freq: 620, slideTo: 880, dur: 0.08, delay: 0.0, wave: 'triangle' },
      { freq: 900, slideTo: 1140, dur: 0.09, delay: 0.085, wave: 'sine' },
      { freq: 1040, slideTo: 1320, dur: 0.1, delay: 0.18, wave: 'sine' },
    ],
  },
  services: {
    id: 'services',
    badge: 'Services & Audit',
    text: 'Ads, reels, SEO, and a Free Brand Audit — drop your handle for honest notes!',
    melody: [
      { freq: 540, slideTo: 680, dur: 0.065, delay: 0.0, wave: 'sine' },
      { freq: 680, slideTo: 840, dur: 0.065, delay: 0.07, wave: 'triangle' },
      { freq: 840, slideTo: 1080, dur: 0.11, delay: 0.14, wave: 'sine' },
    ],
  },
  testimonials: {
    id: 'testimonials',
    badge: 'Clients on IG',
    text: 'Tap any client Instagram handle below to see our live feeds and reels!',
    melody: [
      { freq: 700, slideTo: 920, dur: 0.09, delay: 0.0, wave: 'sine' },
      { freq: 860, slideTo: 780, dur: 0.07, delay: 0.095, wave: 'triangle' },
      { freq: 840, slideTo: 1120, dur: 0.11, delay: 0.17, wave: 'sine' },
    ],
  },
  enquiry: {
    id: 'enquiry',
    badge: 'Start a Project',
    text: 'Ready to roll camera? Drop your brief — our studio replies within 24h!',
    melody: [
      { freq: 590, slideTo: 820, dur: 0.08, delay: 0.0, wave: 'sine' },
      { freq: 840, slideTo: 1160, dur: 0.12, delay: 0.09, wave: 'sine' },
    ],
  },
  faq: {
    id: 'faq',
    badge: 'Studio FAQ',
    text: 'Questions about shoots or remote collab? Tap any row to open answers!',
    melody: [
      { freq: 660, slideTo: 560, dur: 0.07, delay: 0.0, wave: 'triangle' },
      { freq: 620, slideTo: 980, dur: 0.12, delay: 0.08, wave: 'sine' },
    ],
  },
  footer: {
    id: 'footer',
    badge: 'Say Hello',
    text: 'Catch us on YouTube & @kyron.productions — or ride back to the top!',
    melody: [
      { freq: 880, slideTo: 1160, dur: 0.08, delay: 0.0, wave: 'sine' },
      { freq: 1080, slideTo: 760, dur: 0.08, delay: 0.09, wave: 'triangle' },
      { freq: 760, slideTo: 1240, dur: 0.12, delay: 0.18, wave: 'sine' },
    ],
  },
};

export const ROBO_CLICK_MELODY: RoboNote[] = [
  { freq: 720, slideTo: 1280, dur: 0.08, delay: 0.0, wave: 'sine' },
  { freq: 1180, slideTo: 860, dur: 0.07, delay: 0.085, wave: 'triangle' },
  { freq: 920, slideTo: 1460, dur: 0.11, delay: 0.16, wave: 'sine' },
];

export function getBotSectionScript(stageId: string): BotSectionScript {
  return BOT_SECTION_SCRIPTS[stageId] ?? BOT_SECTION_SCRIPTS.hero;
}

export interface KyroMarketingTip {
  badge: string;
  text: string;
  propKey: 'cinema' | 'growth' | 'signal' | 'seo';
}

export const KYRO_MARKETING_TIPS: KyroMarketingTip[] = [
  {
    badge: 'Growth Tip · 01',
    text: 'Hook viewers in the first 1.5s — motion contrast boosts 3s hold rates up to 51%!',
    propKey: 'cinema',
  },
  {
    badge: 'ROAS Tip · 02',
    text: 'Pair 3 fresh ad hook variants weekly with organic reels to keep CPAs dropping.',
    propKey: 'growth',
  },
  {
    badge: 'Free Audit · 03',
    text: 'Want honest feedback on your reels & bio? Tap Audit below — zero pitch attached!',
    propKey: 'signal',
  },
  {
    badge: 'SEO Tip · 04',
    text: 'Local search + consistent reel cadence compound pipeline long after ads pause.',
    propKey: 'seo',
  },
];

export function getKyroMarketingTip(clickIndex: number): KyroMarketingTip {
  const safeIdx = Math.abs(Math.floor(clickIndex)) % KYRO_MARKETING_TIPS.length;
  return KYRO_MARKETING_TIPS[safeIdx];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function computeBotBubblePlacement(
  botXNdc: number,
  botYNdc: number,
  botSizePx: number,
  viewportW: number,
  viewportH: number,
  bubbleW: number,
  bubbleH: number,
): BubblePlacement {
  const pad = viewportW <= 760 ? 12 : 18;
  const botCenterX = (botXNdc * 0.5 + 0.5) * viewportW;
  const botCenterY = (0.5 - botYNdc * 0.5) * viewportH;
  const halfBot = botSizePx * 0.5;
  const gap = viewportW <= 760 ? 10 : 16;

  if (viewportW <= 760) {
    if (botYNdc > 0.2) {
      const left = clamp(botCenterX - bubbleW * 0.5, pad, viewportW - bubbleW - pad);
      const top = clamp(botCenterY + halfBot + 8, 76, viewportH - bubbleH - pad);
      return { left: Math.round(left), top: Math.round(top), side: 'below' };
    }
    const side: 'left' | 'right' = botXNdc >= 0 ? 'left' : 'right';
    const rawLeft = side === 'left' ? botCenterX - halfBot - gap - bubbleW : botCenterX + halfBot + gap;
    const left = clamp(rawLeft, pad, viewportW - bubbleW - pad);
    const top = clamp(botCenterY - bubbleH * 0.5, 76, viewportH - bubbleH - pad);
    return { left: Math.round(left), top: Math.round(top), side };
  }

  if (Math.abs(botXNdc) < 0.25 && botYNdc > 0.25) {
    const left = clamp(botCenterX + halfBot + gap + 4, pad, viewportW - bubbleW - pad);
    const top = clamp(botCenterY - bubbleH * 0.5, 82, viewportH - bubbleH - pad);
    return { left: Math.round(left), top: Math.round(top), side: 'right' };
  }

  if (botXNdc >= 0) {
    const left = clamp(botCenterX - halfBot - gap - bubbleW, pad, viewportW - bubbleW - pad);
    const desiredTop = botYNdc < -0.4 ? botCenterY - bubbleH * 0.24 : botCenterY - bubbleH * 0.54;
    const top = clamp(desiredTop, 82, viewportH - bubbleH - 14);
    return { left: Math.round(left), top: Math.round(top), side: 'left' };
  }

  const left = clamp(botCenterX + halfBot + gap, pad, viewportW - bubbleW - pad);
  const desiredTop = botYNdc < -0.4 ? botCenterY - bubbleH * 0.24 : botCenterY - bubbleH * 0.54;
  const top = clamp(desiredTop, 82, viewportH - bubbleH - 14);
  return { left: Math.round(left), top: Math.round(top), side: 'right' };
}
