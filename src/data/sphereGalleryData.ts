export const SPHERE_MEDIA_BASE_URL =
  'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/';

export const SPHERE_VIDEO_ASPECT = 16 / 9;
export const SPHERE_COUNT = 20;

export interface SphereMediaItem {
  id: string;
  index: string;
  path: string;
  title: string;
  category: string;
  year: string;
  description: string;
  accentHex: string;
}

export const SPHERE_GALLERY_ITEMS: SphereMediaItem[] = [
  {
    id: 'glaze',
    index: '01',
    path: 'aaaf/glaze-motion',
    title: 'Glaze',
    category: 'Motion',
    year: '2026',
    description:
      'A three-part product story where glazed ceramics spin, drip and settle as you scroll.',
    accentHex: '#8849ee',
  },
  {
    id: 'obsidian',
    index: '02',
    path: 'a/obsisidianArea',
    title: 'Obsidian',
    category: 'Interactive',
    year: '2026',
    description:
      'An editorial hero where a winged figure breaks through the oversized wordmark.',
    accentHex: '#9d6ef5',
  },
  {
    id: 'try-the-look',
    index: '03',
    path: 'aaaf/try-the-look-hero',
    title: 'Try The Look',
    category: 'Ecommerce',
    year: '2026',
    description:
      'Outfits swap on a live model the moment you hover a garment.',
    accentHex: '#7a5af8',
  },
  {
    id: 'loops-store',
    index: '04',
    path: 'aaaf/loops-virtual-store',
    title: 'Loops Store',
    category: 'Ecommerce',
    year: '2026',
    description:
      'A virtual store you walk through room by room, with products on the shelves.',
    accentHex: '#6d5dfc',
  },
  {
    id: 'runway-lookbook',
    index: '05',
    path: 'aaaf/vell-lookbook',
    title: 'Runway Lookbook',
    category: 'Interactive',
    year: '2026',
    description:
      'Looks walk down a runway and stop wherever your cursor lands.',
    accentHex: '#a774ff',
  },
  {
    id: '3d-portfolio',
    index: '06',
    path: 'uploaded/jackportofplio',
    title: '3D Portfolio',
    category: 'Portfolio',
    year: '2025',
    description:
      'A character-led portfolio hero with a big expressive 3D lead.',
    accentHex: '#8c62f5',
  },
  {
    id: 'virtual-fitting',
    index: '07',
    path: 'aaaf/virtualfit-arc-hero',
    title: 'Virtual Fitting',
    category: 'Ecommerce',
    year: '2026',
    description:
      'Garments arc around a mannequin and snap on when you pick one.',
    accentHex: '#7e5bef',
  },
  {
    id: 'shelf-hero',
    index: '08',
    path: 'aaaf/vasari-vhs-hero',
    title: 'Shelf Hero',
    category: 'Portfolio',
    year: '2026',
    description:
      'Work stored as VHS tapes on a shelf. Pull one out to play the case.',
    accentHex: '#9c71f7',
  },
  {
    id: 'orvante-agency',
    index: '09',
    path: 'aaaf/orvante-agency',
    title: 'Orvante Agency',
    category: 'Agency',
    year: '2026',
    description:
      'A monochrome agency landing page with campaign stills and a tight grid.',
    accentHex: '#b48eff',
  },
  {
    id: 'orbit-sphere',
    index: '10',
    path: 'designs/orbit-spher-hero-interactive',
    title: 'Orbit Sphere',
    category: 'Interactive',
    year: '2026',
    description:
      'Cards orbit a glowing core. Drag to spin it, tap a card to bring it forward.',
    accentHex: '#8849ee',
  },
  {
    id: 'reelmark',
    index: '11',
    path: 'aaaf/reelmark-hero-interaction',
    title: 'Reelmark',
    category: 'Creator Platform',
    year: '2026',
    description:
      'A creator platform hero with a reel strip that scrubs as you move.',
    accentHex: '#9763f6',
  },
  {
    id: 'lena-varga',
    index: '12',
    path: 'aaaf/lena-varga-hero',
    title: 'Lena Varga',
    category: '3D Portfolio',
    year: '2026',
    description:
      'A playful 3D sculptor portfolio led by a clay-soft mascot.',
    accentHex: '#7d55e8',
  },
  {
    id: 'ink-reveal',
    index: '13',
    path: 'designs/ink-reveal-hover',
    title: 'Ink Reveal',
    category: 'Hover',
    year: '2026',
    description:
      'Ink blooms through the wordmark wherever the cursor passes.',
    accentHex: '#a576fa',
  },
  {
    id: 'living-portrait',
    index: '14',
    path: 'aaaf/living-portrait-hero',
    title: 'Living Portrait',
    category: 'Portfolio',
    year: '2026',
    description:
      'A portrait that blinks, breathes and follows your cursor with its eyes.',
    accentHex: '#8553ee',
  },
  {
    id: 'solar-fog',
    index: '15',
    path: 'aaaf/lumen-roof-hero',
    title: 'Solar Fog',
    category: 'Interactive',
    year: '2026',
    description:
      'A house at dusk that switches between day and night as you toggle.',
    accentHex: '#9161f2',
  },
  {
    id: 'axon',
    index: '16',
    path: 'aaaf/axon-hero',
    title: 'AXON',
    category: 'Portfolio',
    year: '2026',
    description:
      'A point-cloud bust drifting in a field of particles.',
    accentHex: '#7345df',
  },
  {
    id: 'clothing-rail',
    index: '17',
    path: 'aaaf/clothing-rail-hero',
    title: 'Clothing Rail',
    category: 'Ecommerce',
    year: '2026',
    description:
      'Garments slide along a rail. Grab one to pull it into view.',
    accentHex: '#9f6ef8',
  },
  {
    id: 'facet-glass',
    index: '18',
    path: 'aaaf/facet-glass-hero',
    title: 'Facet Glass',
    category: '3D',
    year: '2026',
    description:
      'Faceted glass panels catch the light as the page scrolls.',
    accentHex: '#8a59f0',
  },
  {
    id: 'nomi-agent',
    index: '19',
    path: 'aaaf/nomi-hero',
    title: 'Nomi Agent',
    category: 'AI',
    year: '2026',
    description:
      'A scan-lined kitten mascot introduces an inbox agent.',
    accentHex: '#7d50e6',
  },
  {
    id: 'stellarmind',
    index: '20',
    path: 'aaaf/stellarmind-hero',
    title: 'Stellarmind',
    category: 'AI',
    year: '2026',
    description:
      'A starfield hero for an AI research lab with a slow camera drift.',
    accentHex: '#9866f6',
  },
  {
    id: 'vhs-archive',
    index: '21',
    path: 'aaaf/vhs-arc-hero',
    title: 'VHS Archive',
    category: 'Portfolio',
    year: '2026',
    description:
      'Tapes fan out in an arc, each holding one project.',
    accentHex: '#8849ee',
  },
  {
    id: 'saffron-field',
    index: '22',
    path: 'designs/saffron-3d-webgl-landing',
    title: 'Saffron Field',
    category: 'Interactive',
    year: '2026',
    description:
      'Golden particles bloom into words as you move across the field.',
    accentHex: '#a170f9',
  },
  {
    id: 'roadster-3d',
    index: '23',
    path: 'designs/roadster-3d-car-landing',
    title: 'Roadster 3D',
    category: '3D',
    year: '2026',
    description:
      'A roadster turntable with paint and wheel swaps in real time.',
    accentHex: '#7d4fe8',
  },
  {
    id: 'card-story',
    index: '24',
    path: 'aaaf/kinestra-card-story-v2',
    title: 'Card Story',
    category: 'Interactive',
    year: '2026',
    description:
      'A story told through stacked cards that flip as you scroll.',
    accentHex: '#9462f5',
  },
];

export function getSphereVideoUrl(path: string): string {
  const clean = path.replace(/\.mp4$/i, '');
  return `${SPHERE_MEDIA_BASE_URL}${clean}.mp4`;
}

export interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

export function computeFibonacciSpherePoint(
  index: number,
  total: number,
  radiusX: number,
  radiusY: number = radiusX,
  radiusZ: number = radiusX,
): SpherePoint {
  const safeTotal = Math.max(1, total);
  const y = index * (2 / safeTotal) - 1 + 1 / safeTotal;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const angle = Math.PI * (3 - Math.sqrt(5)) * index;
  return {
    x: Math.cos(angle) * r * radiusX,
    y: y * radiusY,
    z: Math.sin(angle) * r * radiusZ,
  };
}

export interface SphereMetrics {
  radiusPx: number;
  planeSizePx: number;
  centerScalePx: number;
  pxToWorld: number;
  isPhone: boolean;
  hideSideLabels: boolean;
}

export function computeSphereMetrics(
  stageWidth: number,
  stageHeight: number,
): SphereMetrics {
  const w = Math.max(280, stageWidth);
  const h = Math.max(360, stageHeight);
  const pxToWorld = (2 * 12 * Math.tan(Math.PI / 6)) / h;
  const isPhone = w <= 640;
  const hideSideLabels = w <= 1024;

  let planeSizePx = 184;
  let radiusPx = 305;

  if (isPhone) {
    planeSizePx = 106;
    radiusPx = Math.max(106, Math.min(185, w * 0.5 - 20 - planeSizePx * 0.42));
  } else if (w <= 1024) {
    planeSizePx = 130;
    radiusPx = Math.min(235, Math.min(w * 0.34, h * 0.345));
  } else if (w <= 1440) {
    planeSizePx = 162;
    radiusPx = Math.min(280, Math.min(w * 0.28, h * 0.355));
  } else {
    planeSizePx = 184;
    radiusPx = Math.min(315, Math.min(w * 0.28, h * 0.365));
  }

  return {
    radiusPx,
    planeSizePx,
    centerScalePx: planeSizePx * (120 / 82),
    pxToWorld,
    isPhone,
    hideSideLabels,
  };
}

export function shouldPauseSphereVideo(
  zNorm: number,
  isPlaying: boolean,
  hasZoomedOther: boolean,
): boolean {
  if (hasZoomedOther) return true;
  if (zNorm < -0.25) return true;
  if (zNorm > -0.1) return false;
  return !isPlaying;
}

export type GalleryViewMode = 'sphere' | 'index' | 'reels';

export interface SphereGalleryState {
  view: GalleryViewMode;
  zoomedIndex: number | null;
  overviewOpen: boolean;
  dockMenuOpen: boolean;
  lightboxIndex: number | null;
}

export type SphereGalleryAction =
  | { type: 'switch-view'; view: GalleryViewMode }
  | { type: 'click-plane'; index: number }
  | { type: 'open-overview' }
  | { type: 'close-overview' }
  | { type: 'collapse-zoom' }
  | { type: 'toggle-dock-menu' }
  | { type: 'close-dock-menu' }
  | { type: 'open-lightbox'; index: number }
  | { type: 'close-lightbox' }
  | { type: 'escape' };

export function createInitialSphereGalleryState(): SphereGalleryState {
  return {
    view: 'sphere',
    zoomedIndex: null,
    overviewOpen: false,
    dockMenuOpen: false,
    lightboxIndex: null,
  };
}

export function nextSphereGalleryState(
  state: SphereGalleryState,
  action: SphereGalleryAction,
): SphereGalleryState {
  switch (action.type) {
    case 'switch-view':
      return {
        ...state,
        view: action.view,
        zoomedIndex: null,
        overviewOpen: false,
        dockMenuOpen: false,
        lightboxIndex: null,
      };
    case 'click-plane':
      if (state.zoomedIndex === null) {
        return {
          ...state,
          zoomedIndex: action.index,
          overviewOpen: false,
          dockMenuOpen: false,
        };
      }
      if (state.zoomedIndex === action.index) {
        return {
          ...state,
          overviewOpen: !state.overviewOpen,
          dockMenuOpen: false,
        };
      }
      return {
        ...state,
        zoomedIndex: action.index,
        overviewOpen: false,
        dockMenuOpen: false,
      };
    case 'open-overview':
      if (state.zoomedIndex === null) return state;
      return { ...state, overviewOpen: true, dockMenuOpen: false };
    case 'close-overview':
      return { ...state, overviewOpen: false };
    case 'collapse-zoom':
      return { ...state, zoomedIndex: null, overviewOpen: false };
    case 'toggle-dock-menu':
      return { ...state, dockMenuOpen: !state.dockMenuOpen };
    case 'close-dock-menu':
      return { ...state, dockMenuOpen: false };
    case 'open-lightbox':
      return { ...state, lightboxIndex: action.index, dockMenuOpen: false };
    case 'close-lightbox':
      return { ...state, lightboxIndex: null };
    case 'escape':
      if (state.lightboxIndex !== null) {
        return { ...state, lightboxIndex: null };
      }
      if (state.dockMenuOpen) {
        return { ...state, dockMenuOpen: false };
      }
      if (state.overviewOpen) {
        return { ...state, overviewOpen: false };
      }
      if (state.zoomedIndex !== null) {
        return { ...state, zoomedIndex: null, overviewOpen: false };
      }
      return state;
  }
}

export const SPHERE_POSTER_STILLS = [
  '/images/preview_ink_reveal_1795206008460.jpg',
  '/images/preview_particle_self_1795206003720.jpg',
  '/images/preview_roadster_3d_1795206033781.jpg',
  '/images/preview_robot_jellyfish_1795206002881.jpg',
  '/images/preview_space_voyage_1795206066174.jpg',
  '/images/preview_honey_bee_1795206003247.jpg',
  '/images/preview_helion_dispatch_1795206018925.jpg',
] as const;

export function getSphereFallbackPoster(index: number): string {
  const safeIdx = Math.abs(Math.floor(index)) % SPHERE_POSTER_STILLS.length;
  return SPHERE_POSTER_STILLS[safeIdx];
}
