export type MarketingPropKey = 'cinema' | 'growth' | 'signal' | 'seo';

export interface Marketing3DModelSpec {
  key: MarketingPropKey;
  label: string;
  tag: string;
  metric: string;
  description: string;
}

export const MARKETING_3D_MODELS: Marketing3DModelSpec[] = [
  {
    key: 'growth',
    label: 'ROAS Growth Bars',
    tag: 'PERFORMANCE ADS',
    metric: '+3.4× ROAS',
    description: 'Stepped conversion bars & upward velocity prism representing paid acquisition sprints.',
  },
  {
    key: 'cinema',
    label: 'Cinema Play Prism',
    tag: 'REELS & BRAND FILM',
    metric: '184K+ PLAYS',
    description: 'Beveled studio aperture bezel & crystalline play token for high-retention reels.',
  },
  {
    key: 'signal',
    label: 'Campaign Megaphone',
    tag: 'SOCIAL DISTRIBUTION',
    metric: '12+ BRANDS',
    description: 'Broadcast megaphone horn & dual wave rings amplifying weekly organic content.',
  },
  {
    key: 'seo',
    label: 'Search Lens Node',
    tag: 'SEARCH & SEO',
    metric: 'TOP-3 INTENT',
    description: 'Chrome optics magnifier with violet focal core for technical & local discovery.',
  },
];

export function resolveMarketingPropForStage(stageId: string): MarketingPropKey {
  switch (stageId) {
    case 'hero':
    case 'ribbon':
    case 'grid':
    case 'projects':
      return 'cinema';
    case 'about':
    case 'services':
    case 'testimonials':
      return 'growth';
    case 'team':
    case 'enquiry':
    case 'faq':
      return 'signal';
    default:
      return 'seo';
  }
}

export interface BuiltMarketingProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  groups: Record<MarketingPropKey, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sparks: any[];
  dispose: () => void;
}

/**
 * Builds stylized 3D procedural meshes (chrome + violet glass) representing
 * digital marketing deliverables (Cinema Reel, Growth Chart, Megaphone, Search Lens).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildMarketingPropMeshes(THREE: any, sharedChromeMat?: any): BuiltMarketingProps {
  const disposables: Array<{ dispose: () => void }> = [];

  const chromeMat =
    sharedChromeMat ||
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f0fc,
      metalness: 0.94,
      roughness: 0.1,
      clearcoat: 0.6,
      envMapIntensity: 1.2,
    });
  if (!sharedChromeMat) disposables.push(chromeMat);

  const violetMat = new THREE.MeshPhysicalMaterial({
    color: 0x8849ee,
    emissive: 0x3b187c,
    emissiveIntensity: 0.42,
    metalness: 0.28,
    roughness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
  });
  disposables.push(violetMat);

  const lilacMat = new THREE.MeshPhysicalMaterial({
    color: 0xb88cfa,
    emissive: 0x5c2dc0,
    emissiveIntensity: 0.35,
    metalness: 0.25,
    roughness: 0.18,
    clearcoat: 0.8,
  });
  disposables.push(lilacMat);

  const darkAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0x241b35,
    metalness: 0.5,
    roughness: 0.18,
    clearcoat: 0.8,
  });
  disposables.push(darkAccentMat);

  // 1. Cinema Play Prism & Aperture Ring
  const cinemaGroup = new THREE.Group();
  const bezelGeo = new THREE.TorusGeometry(0.42, 0.065, 16, 32);
  const playPrismGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.11, 3);
  const slateTopGeo = new THREE.BoxGeometry(0.56, 0.11, 0.12);
  disposables.push(bezelGeo, playPrismGeo, slateTopGeo);

  const bezelMesh = new THREE.Mesh(bezelGeo, chromeMat);
  const playPrism = new THREE.Mesh(playPrismGeo, violetMat);
  playPrism.rotation.x = Math.PI / 2;
  playPrism.rotation.y = Math.PI / 2;
  playPrism.position.x = 0.03;
  const slateTop = new THREE.Mesh(slateTopGeo, darkAccentMat);
  slateTop.position.set(0, 0.52, 0);
  slateTop.rotation.z = -0.14;
  cinemaGroup.add(bezelMesh, playPrism, slateTop);

  // 2. ROAS Growth Bar Chart + Trend Spark
  const growthGroup = new THREE.Group();
  const plinthGeo = new THREE.BoxGeometry(0.76, 0.08, 0.24);
  const bar1Geo = new THREE.BoxGeometry(0.16, 0.26, 0.16);
  const bar2Geo = new THREE.BoxGeometry(0.16, 0.44, 0.16);
  const bar3Geo = new THREE.BoxGeometry(0.16, 0.66, 0.16);
  const arrowGeo = new THREE.ConeGeometry(0.11, 0.22, 4);
  disposables.push(plinthGeo, bar1Geo, bar2Geo, bar3Geo, arrowGeo);

  const plinth = new THREE.Mesh(plinthGeo, chromeMat);
  plinth.position.y = -0.34;
  const bar1 = new THREE.Mesh(bar1Geo, lilacMat);
  bar1.position.set(-0.22, -0.17, 0);
  const bar2 = new THREE.Mesh(bar2Geo, violetMat);
  bar2.position.set(0, -0.08, 0);
  const bar3 = new THREE.Mesh(bar3Geo, violetMat);
  bar3.position.set(0.22, 0.03, 0);
  const arrow = new THREE.Mesh(arrowGeo, chromeMat);
  arrow.position.set(0.22, 0.5, 0);
  arrow.rotation.z = -0.18;
  growthGroup.add(plinth, bar1, bar2, bar3, arrow);

  // 3. Campaign Megaphone & Broadcast Wave Rings
  const signalGroup = new THREE.Group();
  const hornGeo = new THREE.ConeGeometry(0.32, 0.56, 24, 1, true);
  const gripGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.24, 12);
  const mouthRingGeo = new THREE.TorusGeometry(0.32, 0.04, 12, 28);
  const waveRing1Geo = new THREE.TorusGeometry(0.24, 0.025, 10, 24, Math.PI * 1.15);
  const waveRing2Geo = new THREE.TorusGeometry(0.38, 0.02, 10, 24, Math.PI * 1.15);
  disposables.push(hornGeo, gripGeo, mouthRingGeo, waveRing1Geo, waveRing2Geo);

  const horn = new THREE.Mesh(hornGeo, violetMat);
  horn.rotation.z = Math.PI / 2;
  const grip = new THREE.Mesh(gripGeo, darkAccentMat);
  grip.position.set(-0.16, -0.22, 0);
  grip.rotation.z = 0.28;
  const mouthRing = new THREE.Mesh(mouthRingGeo, chromeMat);
  mouthRing.position.set(0.28, 0, 0);
  mouthRing.rotation.y = Math.PI / 2;
  const wave1 = new THREE.Mesh(waveRing1Geo, lilacMat);
  wave1.position.set(0.46, 0, 0);
  wave1.rotation.z = -Math.PI * 0.58;
  const wave2 = new THREE.Mesh(waveRing2Geo, chromeMat);
  wave2.position.set(0.56, 0, 0);
  wave2.rotation.z = -Math.PI * 0.58;
  signalGroup.add(horn, grip, mouthRing, wave1, wave2);

  // 4. Search & SEO Compass Lens
  const seoGroup = new THREE.Group();
  const lensRimGeo = new THREE.TorusGeometry(0.32, 0.065, 16, 32);
  const handleGeo = new THREE.CylinderGeometry(0.055, 0.07, 0.42, 16);
  const coreDiamondGeo = new THREE.OctahedronGeometry(0.16, 0);
  disposables.push(lensRimGeo, handleGeo, coreDiamondGeo);

  const lensRim = new THREE.Mesh(lensRimGeo, chromeMat);
  const handle = new THREE.Mesh(handleGeo, darkAccentMat);
  handle.position.set(0.28, -0.28, 0);
  handle.rotation.z = Math.PI / 4;
  const coreDiamond = new THREE.Mesh(coreDiamondGeo, violetMat);
  seoGroup.add(lensRim, handle, coreDiamond);

  // Floating metric crystal sparks
  const sparkGeo = new THREE.OctahedronGeometry(0.075, 0);
  disposables.push(sparkGeo);
  const sparks = Array.from({ length: 4 }, (_, idx) => {
    const spark = new THREE.Mesh(sparkGeo, idx % 2 === 0 ? violetMat : lilacMat);
    return spark;
  });

  return {
    groups: {
      cinema: cinemaGroup,
      growth: growthGroup,
      signal: signalGroup,
      seo: seoGroup,
    },
    sparks,
    dispose: () => {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      }
    },
  };
}
