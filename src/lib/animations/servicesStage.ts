export interface StudioServiceItem {
  id: string;
  num: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  deliverables: string[];
  cadenceNote: string;
  scope: 'ADS' | 'CONTENT' | 'SEO' | 'BRANDING';
  ctaLabel: string;
  mediaKey: 'ads' | 'content' | 'seo' | 'branding';
}

export const STUDIO_SERVICES: StudioServiceItem[] = [
  {
    id: 'ads',
    num: '01',
    shortLabel: 'Ads',
    eyebrow: '01. Performance Ads',
    title: 'Paid Media & Funnel Creative',
    description:
      'We script, shoot, and test paid social creatives weekly so acquisition campaigns stay fresh and cost-per-lead keeps falling.',
    deliverables: ['Meta & Google Ads', 'Weekly Hook Variants', 'Retargeting Cutdowns', 'Monthly ROAS Audits'],
    cadenceNote: 'Weekly creative refresh · Full funnel tracking',
    scope: 'ADS',
    ctaLabel: 'Enquire about Ads',
    mediaKey: 'ads',
  },
  {
    id: 'content',
    num: '02',
    shortLabel: 'Content',
    eyebrow: '02. Content & Film',
    title: 'In-House Shoot & Reel Production',
    description:
      'Dedicated monthly shoot days, cinema lighting, motion design, and fast post-production tailored for high-retention reels and carousels.',
    deliverables: ['Monthly Shoot Days', '8–14 Reels / Month', 'Static Posts & Stories', 'Page Handling'],
    cadenceNote: '48-hour edit turnaround · Cinema-grade rig',
    scope: 'CONTENT',
    ctaLabel: 'Enquire about Content',
    mediaKey: 'content',
  },
  {
    id: 'seo',
    num: '03',
    shortLabel: 'SEO',
    eyebrow: '03. Search & SEO',
    title: 'Organic Search Architecture',
    description:
      'Technical site structure, regional search visibility across Chhattisgarh and India, and high-intent landing content that compounds monthly.',
    deliverables: ['Local & Regional SEO', 'Pillar Landing Pages', 'Technical Audits', 'Monthly Ranking PDF'],
    cadenceNote: 'Compounding intent traffic · Technical health',
    scope: 'SEO',
    ctaLabel: 'Enquire about SEO',
    mediaKey: 'seo',
  },
  {
    id: 'branding',
    num: '04',
    shortLabel: 'Branding',
    eyebrow: '04. Branding',
    title: 'Visual Identity & Launch Systems',
    description:
      'Cohesive typography, color systems, packaging visuals, and motion guidelines that make your brand immediately recognizable on every feed.',
    deliverables: ['Brand Guidelines', 'Visual Identity', 'Launch Direction', 'Social Design Systems'],
    cadenceNote: 'Distinctive feed language · Launch ready',
    scope: 'BRANDING',
    ctaLabel: 'Enquire about Branding',
    mediaKey: 'branding',
  },
];

export const SERVICE_MEDIA_MAP: Record<StudioServiceItem['mediaKey'], string> = {
  ads: '/images/preview_roadster_3d_1795206033781.jpg',
  content: '/images/preview_helion_dispatch_1795206018925.jpg',
  seo: '/images/preview_space_voyage_1795206066174.jpg',
  branding: '/images/preview_ink_reveal_1795206008460.jpg',
};

export interface ServiceCardPose {
  x: number;
  y: number;
  z: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isActive: boolean;
}

export function wrapServiceIndex(index: number, total = STUDIO_SERVICES.length): number {
  const safeTotal = Math.max(1, Math.floor(total));
  if (!Number.isFinite(index)) return 0;
  return ((Math.trunc(index) % safeTotal) + safeTotal) % safeTotal;
}

export function computeRelativeOrbitSlot(
  cardIndex: number,
  activeIndex: number,
  total = STUDIO_SERVICES.length,
): number {
  const safeTotal = Math.max(1, Math.floor(total));
  const a = wrapServiceIndex(activeIndex, safeTotal);
  const c = wrapServiceIndex(cardIndex, safeTotal);
  let diff = c - a;
  const half = safeTotal / 2;
  if (diff > half) diff -= safeTotal;
  if (diff <= -half) diff += safeTotal;
  return diff;
}

export function computeServiceCardPose(
  relativeSlot: number,
  stageWidth: number,
  reducedMotion = false,
): ServiceCardPose {
  const w = Number.isFinite(stageWidth) ? Math.max(320, stageWidth) : 680;
  const spread = Math.round(Math.min(182, Math.max(88, w * 0.24)));

  if (relativeSlot === 0) {
    return {
      x: 0,
      y: 0,
      z: 0,
      rotateY: 0,
      rotateZ: 0,
      scale: 1,
      opacity: 1,
      zIndex: 4,
      isActive: true,
    };
  }

  if (relativeSlot === 1 || relativeSlot === -1) {
    const dir = relativeSlot;
    return {
      x: dir * spread,
      y: reducedMotion ? 8 : 16,
      z: reducedMotion ? -60 : -135,
      rotateY: reducedMotion ? 0 : -dir * 22,
      rotateZ: reducedMotion ? 0 : dir * 3.2,
      scale: 0.85,
      opacity: 0.62,
      zIndex: 2,
      isActive: false,
    };
  }

  return {
    x: 0,
    y: reducedMotion ? 16 : 30,
    z: reducedMotion ? -120 : -245,
    rotateY: 0,
    rotateZ: 0,
    scale: 0.72,
    opacity: 0.22,
    zIndex: 1,
    isActive: false,
  };
}

export function resolveSwipeDelta(dragDxPx: number, thresholdPx = 46): -1 | 0 | 1 {
  if (!Number.isFinite(dragDxPx)) return 0;
  const threshold = Math.max(12, thresholdPx);
  if (dragDxPx <= -threshold) return 1;
  if (dragDxPx >= threshold) return -1;
  return 0;
}
