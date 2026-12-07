import {
  buildBotScrollKeyframes,
  evaluateBotScrollPose,
  computeRelativeLookAt,
  type BotSectionAnchors,
  type BotScrollKeyframe,
} from '@/lib/animations/botScrollChoreography';
import {
  getBotSectionScript,
  computeBotBubblePlacement,
  getKyroMarketingTip,
} from '@/data/botNarration';
import { createRoboKidAudio } from '@/lib/audio/roboKidAudio';
import {
  buildMarketingPropMeshes,
  resolveMarketingPropForStage,
  type MarketingPropKey,
} from '@/lib/three/marketingProps3D';

export interface InitFloatingChromeBotOptions {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  THREE: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gsap?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ScrollTrigger?: any;
  canvasEl: HTMLCanvasElement;
  speechEl?: HTMLElement | null;
  speechBadgeEl?: HTMLElement | null;
  speechTextEl?: HTMLElement | null;
  soundToggleEl?: HTMLButtonElement | null;
  getAnchors: () => BotSectionAnchors;
  onStageSync?: (stageId: string, propKey: MarketingPropKey) => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutPower2(t: number): number {
  const k = 1 - clamp(t, 0, 1);
  return 1 - k * k;
}

function easeOutElastic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return Math.pow(2, -10 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function initFloatingChromeBot(opts: InitFloatingChromeBotOptions): () => void {
  const {
    THREE,
    gsap,
    ScrollTrigger,
    canvasEl,
    speechEl,
    speechBadgeEl,
    speechTextEl,
    soundToggleEl,
    getAnchors,
    onStageSync,
  } = opts;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSoftwareGl = detectSoftwareGl();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let renderer: any;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: !isSoftwareGl,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x000000, 0);

  const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 60);
  camera.position.set(0, 0, 14);

  const buildStudioEnv = () => {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xc8bce8);
    const panelGeo = new THREE.PlaneGeometry(1, 1);
    const disposables: Array<{ dispose: () => void }> = [panelGeo];

    const addPanel = (
      w: number,
      h: number,
      pos: [number, number, number],
      rot: [number, number, number],
      color: number,
      intensity: number,
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      disposables.push(mat);
      const mesh = new THREE.Mesh(panelGeo, mat);
      mesh.scale.set(w, h, 1);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      envScene.add(mesh);
    };

    addPanel(14, 5, [0, 6, 0], [Math.PI / 2, 0, 0], 0xffffff, 1.25);
    addPanel(3.6, 10, [-6, 0.4, 0], [0, Math.PI / 2, 0], 0xf8f5ff, 1.12);
    addPanel(2.6, 10, [6, 0.4, 0], [0, -Math.PI / 2, 0], 0x24193d, 1.0);
    addPanel(14, 4.2, [0, -1.6, -6], [0, 0, 0], 0x1d1433, 1.0);
    addPanel(5.5, 4.2, [3.2, 2.8, 6], [0, Math.PI, 0], 0xffffff, 1.1);
    addPanel(5.5, 4.2, [-3.4, -2.0, 6], [0, Math.PI, 0], 0x2a1d47, 1.0);
    addPanel(14, 6, [0, -6, 0], [-Math.PI / 2, 0, 0], 0x1a122e, 1.0);
    addPanel(3.8, 8, [-4.5, 0.6, 4.5], [0, Math.PI / 4, 0], 0x8849ee, 0.72);
    addPanel(3.8, 8, [4.5, -1.2, -4.5], [0, -Math.PI * 0.75, 0], 0xb88cfa, 0.66);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(envScene, 0.03);
    pmrem.dispose();
    for (const d of disposables) d.dispose();
    return envRT.texture;
  };
  const envTexture = buildStudioEnv();
  scene.environment = envTexture;

  const botUniforms = {
    uReveal: { value: reducedMotion ? 1.0 : 0.0 },
    uTime: { value: 0.0 },
    uHoverAmt: { value: 0.0 },
    uPulseAmt: { value: 0.0 },
    uSpeechAura: { value: 0.0 },
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const injectBotShader = (mat: any, key: string) => {
    mat.customProgramCacheKey = () => `kyron-companion-bot-v2-${key}`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mat.onBeforeCompile = (shader: any) => {
      shader.uniforms.uReveal = botUniforms.uReveal;
      shader.uniforms.uTime = botUniforms.uTime;
      shader.uniforms.uHoverAmt = botUniforms.uHoverAmt;
      shader.uniforms.uPulseAmt = botUniforms.uPulseAmt;
      shader.uniforms.uSpeechAura = botUniforms.uSpeechAura;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vBotLocalPos;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vBotLocalPos = position;`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uReveal;
           uniform float uTime;
           uniform float uHoverAmt;
           uniform float uPulseAmt;
           uniform float uSpeechAura;
           varying vec3 vBotLocalPos;
           float botHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
           float botNoise(vec2 p){
             vec2 i=floor(p); vec2 f=fract(p);
             vec2 u=f*f*(3.0-2.0*f);
             return mix(mix(botHash(i),botHash(i+vec2(1.,0.)),u.x),
                        mix(botHash(i+vec2(0.,1.)),botHash(i+vec2(1.,1.)),u.x),u.y);
           }`,
        )
        .replace(
          '#include <dithering_fragment>',
          `
           float band = 0.85;
           float minY = -1.55 - band;
           float maxY = 1.65 + band * 0.25;
           float wave = (botNoise(vBotLocalPos.xz * 2.4 + vec2(uTime * 0.65, -uTime * 0.45)) - 0.5) * 0.85 * (1.0 - uReveal);
           float frontY = mix(minY, maxY, uReveal) + wave;
           if (uReveal < 0.998 && vBotLocalPos.y > frontY) discard;

           float distFront = frontY - vBotLocalPos.y;
           if (uReveal < 0.998 && distFront >= 0.0 && distFront < band) {
             float edgeT = 1.0 - distFront / band;
             vec3 liqTint = vec3(0.76, 0.64, 0.99);
             vec3 meniscus = vec3(0.533, 0.286, 0.933);
             gl_FragColor.rgb = mix(gl_FragColor.rgb, liqTint, edgeT * 0.42 * (1.0 - uReveal * 0.6));
             gl_FragColor.rgb += meniscus * pow(edgeT, 3.0) * 1.1;
           }

           if (uSpeechAura > 0.002) {
             float sliceIdx = floor(vBotLocalPos.y * 14.0 + floor(uTime * 18.0) * 0.35);
             float sliceMask = step(0.76, botHash(vec2(sliceIdx, floor(uTime * 14.0))));
             float scanWave = 0.5 + 0.5 * sin(vBotLocalPos.y * 28.0 - uTime * 22.0);
             vec3 glitchTint = mix(vec3(0.533, 0.286, 0.933), vec3(0.72, 0.88, 1.0), sliceMask);
             gl_FragColor.rgb += glitchTint * uSpeechAura * (0.14 + 0.28 * sliceMask + 0.1 * scanWave);
           }

           float glowMix = clamp(uHoverAmt * 0.26 + uPulseAmt * 0.42 + uSpeechAura * 0.18, 0.0, 0.62);
           if (glowMix > 0.001) {
             gl_FragColor.rgb += vec3(0.533, 0.286, 0.933) * glowMix;
           }
           #include <dithering_fragment>`,
        );
    };
  };

  const botRoot = new THREE.Group();
  botRoot.position.set(0, 0, 0);
  scene.add(botRoot);

  const botPivot = new THREE.Group();
  botRoot.add(botPivot);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f0fc,
    metalness: 0.96,
    roughness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.25,
  });
  injectBotShader(chromeMat, 'chrome');

  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e1630,
    metalness: 0.35,
    roughness: 0.11,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.1,
  });
  injectBotShader(visorMat, 'visor');

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfbf8ff });
  injectBotShader(eyeMat, 'eye');

  const headGeo = new THREE.SphereGeometry(1, 44, 32);
  const headMesh = new THREE.Mesh(headGeo, chromeMat);
  headMesh.scale.set(1.1, 1.0, 0.98);
  botPivot.add(headMesh);

  const visorGeo = new THREE.SphereGeometry(
    1.016,
    36,
    24,
    Math.PI / 2 - 1.02,
    2.04,
    Math.PI / 2 - 0.5,
    1.0,
  );
  const visorMesh = new THREE.Mesh(visorGeo, visorMat);
  visorMesh.scale.set(1.1, 1.0, 0.98);
  botPivot.add(visorMesh);

  const eyeGeo = new THREE.CapsuleGeometry(0.075, 0.2, 8, 16);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.3, 0.03, 0.99);
  leftEye.scale.set(1, 1, 0.45);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.3, 0.03, 0.99);
  rightEye.scale.set(1, 1, 0.45);
  botPivot.add(leftEye, rightEye);

  const stemGeo = new THREE.CylinderGeometry(0.022, 0.03, 0.42, 16);
  const stemMesh = new THREE.Mesh(stemGeo, chromeMat);
  stemMesh.position.set(0, 1.15, 0);
  const antennaTipMat = new THREE.MeshPhysicalMaterial({
    color: 0xa474f7,
    emissive: 0x8849ee,
    emissiveIntensity: 0.72,
    metalness: 0.25,
    roughness: 0.12,
    clearcoat: 0.9,
  });
  injectBotShader(antennaTipMat, 'antenna');
  const ballGeo = new THREE.SphereGeometry(0.105, 20, 16);
  const ballMesh = new THREE.Mesh(ballGeo, antennaTipMat);
  ballMesh.position.set(0, 1.38, 0);
  botPivot.add(stemMesh, ballMesh);

  const earRingGeo = new THREE.TorusGeometry(0.2, 0.065, 16, 28);
  const earCapGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.08, 20);
  for (const dir of [-1, 1]) {
    const ring = new THREE.Mesh(earRingGeo, chromeMat);
    ring.position.set(dir * 1.1, 0, 0);
    ring.rotation.y = Math.PI / 2;
    const cap = new THREE.Mesh(earCapGeo, visorMat);
    cap.position.set(dir * 1.11, 0, 0);
    cap.rotation.z = Math.PI / 2;
    botPivot.add(ring, cap);
  }

  const haloGeo = new THREE.TorusGeometry(0.78, 0.052, 16, 44);
  const haloMesh = new THREE.Mesh(haloGeo, chromeMat);
  haloMesh.position.set(0, -1.26, 0);
  haloMesh.rotation.x = 0.92 * (Math.PI / 2);
  botPivot.add(haloMesh);

  // Orbiting 3D Digital Marketing Prop + Metric Sparks around Kyro
  const marketingProps = buildMarketingPropMeshes(THREE, chromeMat);
  const propOrbitGroup = new THREE.Group();
  propOrbitGroup.position.set(-1.72, 0.42, -0.15);
  botRoot.add(propOrbitGroup);
  const propKeys: MarketingPropKey[] = ['cinema', 'growth', 'signal', 'seo'];
  const propScales: Record<MarketingPropKey, number> = {
    cinema: 0,
    growth: 0,
    signal: 0,
    seo: 0,
  };
  for (const k of propKeys) {
    const g = marketingProps.groups[k];
    g.visible = false;
    g.scale.setScalar(0.01);
    propOrbitGroup.add(g);
  }
  const sparkOrbitGroup = new THREE.Group();
  botRoot.add(sparkOrbitGroup);
  for (const spark of marketingProps.sparks) {
    sparkOrbitGroup.add(spark);
  }

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(36, 27, 53, 0.18)');
  sGrad.addColorStop(0.52, 'rgba(136, 73, 238, 0.09)');
  sGrad.addColorStop(1, 'rgba(245, 243, 250, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const shadowGeo = new THREE.PlaneGeometry(2.5, 0.68);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, -1.78, -0.35);
  botRoot.add(shadowPlane);

  const pulseRingGeo = new THREE.RingGeometry(0.985, 1.035, 64);
  const pulseRingMat = new THREE.MeshBasicMaterial({
    color: 0x8849ee,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pulseRingMesh = new THREE.Mesh(pulseRingGeo, pulseRingMat);
  pulseRingMesh.visible = false;
  botRoot.add(pulseRingMesh);

  const auraCanvas = document.createElement('canvas');
  auraCanvas.width = 160;
  auraCanvas.height = 160;
  const aCtx = auraCanvas.getContext('2d')!;
  const aGrad = aCtx.createRadialGradient(80, 80, 14, 80, 80, 78);
  aGrad.addColorStop(0, 'rgba(136, 73, 238, 0.44)');
  aGrad.addColorStop(0.42, 'rgba(184, 140, 250, 0.24)');
  aGrad.addColorStop(0.74, 'rgba(156, 206, 255, 0.08)');
  aGrad.addColorStop(1, 'rgba(245, 243, 250, 0)');
  aCtx.fillStyle = aGrad;
  aCtx.fillRect(0, 0, 160, 160);
  const speechAuraTex = new THREE.CanvasTexture(auraCanvas);
  speechAuraTex.colorSpace = THREE.SRGBColorSpace;
  const speechAuraMat = new THREE.MeshBasicMaterial({
    map: speechAuraTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const speechAuraGeo = new THREE.PlaneGeometry(3.8, 3.8);
  const speechAuraPlane = new THREE.Mesh(speechAuraGeo, speechAuraMat);
  speechAuraPlane.position.set(0, 0.04, -0.7);
  speechAuraPlane.visible = false;
  botRoot.add(speechAuraPlane);

  const glitchCanvas = document.createElement('canvas');
  glitchCanvas.width = 192;
  glitchCanvas.height = 192;
  const gCtx = glitchCanvas.getContext('2d')!;
  gCtx.translate(96, 96);
  for (let s = 0; s < 18; s++) {
    const startA = (s / 18) * Math.PI * 2;
    const sweep = s % 3 === 0 ? 0.19 : 0.09;
    gCtx.beginPath();
    gCtx.arc(0, 0, 78 + (s % 2) * 3, startA, startA + sweep);
    gCtx.strokeStyle = s % 4 === 0 ? 'rgba(126, 210, 255, 0.72)' : 'rgba(136, 73, 238, 0.78)';
    gCtx.lineWidth = s % 3 === 0 ? 3.2 : 1.8;
    gCtx.stroke();
  }
  const glitchRingTex = new THREE.CanvasTexture(glitchCanvas);
  glitchRingTex.colorSpace = THREE.SRGBColorSpace;
  const glitchRingMat = new THREE.MeshBasicMaterial({
    map: glitchRingTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const glitchRingGeo = new THREE.PlaneGeometry(3.35, 3.35);
  const glitchRingMesh = new THREE.Mesh(glitchRingGeo, glitchRingMat);
  glitchRingMesh.position.set(0, 0.06, -0.45);
  glitchRingMesh.visible = false;
  botRoot.add(glitchRingMesh);

  const hemiLight = new THREE.HemisphereLight(0xfaf6ff, 0x452b73, 0.65);
  const keyLight = new THREE.DirectionalLight(0xfff9f4, 1.35);
  keyLight.position.set(4, 6, 8);
  const rimLight = new THREE.DirectionalLight(0xc299ff, 0.95);
  rimLight.position.set(-5, -2, 5);
  scene.add(hemiLight, keyLight, rimLight);

  let viewW = Math.max(320, window.innerWidth);
  let viewH = Math.max(320, window.innerHeight);
  let visibleHAtZ0 = 10;
  let visibleWAtZ0 = 16;
  let keyframes: BotScrollKeyframe[] = [];

  function refreshMetrics() {
    viewW = Math.max(320, window.innerWidth);
    viewH = Math.max(320, window.innerHeight);
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    renderer.setSize(viewW, viewH, false);

    visibleHAtZ0 = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    visibleWAtZ0 = visibleHAtZ0 * camera.aspect;
    keyframes = buildBotScrollKeyframes(getAnchors(), viewW <= 760, viewW);
    if (ScrollTrigger && typeof ScrollTrigger.refresh === 'function') {
      ScrollTrigger.refresh();
    }
  }

  refreshMetrics();

  const initPose = evaluateBotScrollPose(window.scrollY || 0, keyframes);
  let curXNdc = initPose.xNdc;
  let curYNdc = initPose.yNdc;
  let curSizePx = initPose.sizePx;
  let curBaseYaw = initPose.baseYaw;
  let curBasePitch = initPose.basePitch;
  let curBaseRoll = initPose.roll;
  let activeStage = initPose.activeStage;

  let isCurrentlySpeaking = false;
  const roboAudio = createRoboKidAudio(speaking => {
    isCurrentlySpeaking = speaking;
    if (speechEl) speechEl.classList.toggle('speaking', speaking);
  });

  let narrationStage = activeStage;
  let narrationText = getBotSectionScript(activeStage).text;
  let lastBubbleSide: 'left' | 'right' | 'below' = 'right';
  let speechFxElapsed = -1;
  let speechEventsCount = 0;

  let glitchTimer = 0;
  function triggerSpeechVisualEffect() {
    speechEventsCount += 1;
    speechFxElapsed = 0;
    if (speechEl) {
      speechEl.classList.add('speech-glitch');
      window.clearTimeout(glitchTimer);
      glitchTimer = window.setTimeout(() => speechEl.classList.remove('speech-glitch'), 760);
    }
    if (!reducedMotion) {
      speechAuraPlane.visible = true;
      glitchRingMesh.visible = true;
    }
  }

  function syncSoundButton() {
    if (!soundToggleEl) return;
    const isMuted = roboAudio.isMuted();
    soundToggleEl.setAttribute('aria-pressed', String(!isMuted));
    soundToggleEl.setAttribute(
      'aria-label',
      isMuted ? 'Unmute Kyro robo-kid sound' : 'Mute Kyro robo-kid sound',
    );
    soundToggleEl.classList.toggle('muted', isMuted);
  }
  syncSoundButton();

  const onSoundToggle = (e: Event) => {
    e.stopPropagation();
    roboAudio.toggleMute();
    syncSoundButton();
  };
  if (soundToggleEl) {
    soundToggleEl.addEventListener('click', onSoundToggle);
  }

  let pulseActive = false;
  let pulseElapsed = 0;
  let botClicks = 0;
  let autoPulsesFired = 0;
  let reactionMode = 0;
  let nextAutoPulseAt = performance.now() + 1800;

  let activePropKey: MarketingPropKey = resolveMarketingPropForStage(activeStage);
  let narrationBadgeText = getBotSectionScript(activeStage).badge;

  function triggerPulse(options: { silent?: boolean; auto?: boolean; cycleTip?: boolean } = {}) {
    if (options.auto && (botUniforms.uReveal.value < 0.65 || pulseActive)) return;

    pulseActive = true;
    pulseElapsed = 0;
    if (options.auto) {
      autoPulsesFired += 1;
    } else {
      botClicks += 1;
    }
    reactionMode = (botClicks + autoPulsesFired) % 2;
    pulseRingMesh.visible = true;
    pulseRingMesh.scale.setScalar(1.0);
    pulseRingMat.opacity = 0.82;
    nextAutoPulseAt = performance.now() + 7800;

    if (!options.auto && options.cycleTip) {
      const tip = getKyroMarketingTip(botClicks - 1);
      narrationBadgeText = tip.badge;
      narrationText = tip.text;
      activePropKey = tip.propKey;
      if (speechBadgeEl) speechBadgeEl.textContent = tip.badge;
      if (speechTextEl) speechTextEl.textContent = tip.text;
      onStageSync?.(activeStage, activePropKey);
    }

    if (!options.silent) {
      triggerSpeechVisualEffect();
      roboAudio.playClickChirp();
    }
  }

  function setNarrationStage(stageId: string, playSound: boolean) {
    const script = getBotSectionScript(stageId);
    const changed = stageId !== narrationStage;
    narrationStage = stageId;
    narrationBadgeText = script.badge;
    narrationText = script.text;
    activePropKey = resolveMarketingPropForStage(stageId);
    onStageSync?.(stageId, activePropKey);

    if (speechBadgeEl) speechBadgeEl.textContent = script.badge;
    if (speechTextEl) speechTextEl.textContent = script.text;

    if (changed) {
      triggerSpeechVisualEffect();
      triggerPulse({ silent: true, auto: true });
    }

    if (speechEl && changed && gsap && !reducedMotion) {
      const cardEl = speechEl.firstElementChild || speechEl;
      gsap.fromTo(
        cardEl,
        { opacity: 0.35, scale: 0.94, y: 6 },
        { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: 'power3.out', overwrite: 'auto' },
      );
    }

    if (playSound && changed) {
      roboAudio.playSectionChirp(stageId);
    }
  }

  setNarrationStage(activeStage, false);
  if (speechEl) {
    speechEl.classList.add('ready');
  }

  const triggerAnim = {
    hopY: 0,
    twirlRad: 0,
    glow: 0,
    haloBoost: 0,
    triggersFired: 0,
  };
  let lastFlourishStage = activeStage;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scrollTriggerInstances: any[] = [];

  function fireSectionFlourish(stageId: string, withTwirl: boolean) {
    setNarrationStage(stageId, true);
    if (reducedMotion || stageId === lastFlourishStage) return;
    lastFlourishStage = stageId;
    triggerAnim.triggersFired += 1;
    if (!gsap) return;

    gsap.killTweensOf(triggerAnim, 'hopY,glow,haloBoost');
    const tl = gsap.timeline();
    tl.to(triggerAnim, {
      hopY: 0.24,
      glow: 0.34,
      haloBoost: 2.2,
      duration: 0.26,
      ease: 'power2.out',
    }).to(triggerAnim, {
      hopY: 0,
      glow: 0,
      haloBoost: 0,
      duration: 0.56,
      ease: 'sine.inOut',
    });

    if (withTwirl) {
      gsap.killTweensOf(triggerAnim, 'twirlRad');
      const nextTarget = Math.round(triggerAnim.twirlRad / (Math.PI * 2)) * (Math.PI * 2) + Math.PI * 2;
      gsap.to(triggerAnim, {
        twirlRad: nextTarget,
        duration: 0.92,
        ease: 'power3.inOut',
      });
    }
  }

  if (gsap && ScrollTrigger) {
    const sectionSpecs: Array<{ selector: string; id: string; twirl: boolean }> = [
      { selector: '#about', id: 'about', twirl: true },
      { selector: '#team', id: 'team', twirl: true },
      { selector: '#projects', id: 'projects', twirl: true },
      { selector: '#services', id: 'services', twirl: true },
      { selector: '#testimonials', id: 'testimonials', twirl: false },
      { selector: '#enquiry', id: 'enquiry', twirl: false },
      { selector: '#faq', id: 'faq', twirl: true },
      { selector: '.lp-footer-wrap', id: 'footer', twirl: true },
    ];
    for (const spec of sectionSpecs) {
      const el = document.querySelector(spec.selector);
      if (!el) continue;
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 62%',
        end: 'bottom 38%',
        onEnter: () => fireSectionFlourish(spec.id, spec.twirl),
        onEnterBack: () => fireSectionFlourish(spec.id, false),
      });
      scrollTriggerInstances.push(st);
    }
  }

  let mouseNdcX = 0.08;
  let mouseNdcY = 0.12;
  let pointerMovedRecently = false;
  let hoverTarget = 0;
  let hoverAmt = 0;
  let lastScrollY = window.scrollY || 0;
  let scrollVel = 0;

  let revealElapsed = reducedMotion ? 99 : 0;
  let floatPhase = 0;
  let curLookX = 0;
  let curLookY = 0;
  let curLookZ = 0;

  let nextBlinkAt = performance.now() + 2600;
  let blinkElapsed = -1;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  const _hitMeshes = [headMesh, visorMesh, haloMesh];
  let raycastPending = false;

  const onPointerMove = (e: PointerEvent) => {
    mouseNdcX = (e.clientX / Math.max(1, viewW)) * 2 - 1;
    mouseNdcY = -((e.clientY / Math.max(1, viewH)) * 2 - 1);
    pointerNdc.set(mouseNdcX, mouseNdcY);
    pointerMovedRecently = true;
    raycastPending = true;
  };

  const onPointerDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, select, textarea, label, #drawer-panel')) return;
    const nx = (e.clientX / Math.max(1, viewW)) * 2 - 1;
    const ny = -((e.clientY / Math.max(1, viewH)) * 2 - 1);
    mouseNdcX = nx;
    mouseNdcY = ny;
    pointerNdc.set(nx, ny);
    raycaster.setFromCamera(pointerNdc, camera);
    if (raycaster.intersectObjects(_hitMeshes, false).length > 0) {
      triggerPulse({ cycleTip: true });
    }
  };

  const onResize = () => {
    refreshMetrics();
  };

  let scrollRefreshTimer = 0;
  const onScroll = () => {
    if (!scrollRefreshTimer) {
      scrollRefreshTimer = window.setTimeout(() => {
        scrollRefreshTimer = 0;
        keyframes = buildBotScrollKeyframes(getAnchors(), viewW <= 760, viewW);
      }, 240);
    }
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  canvasEl.addEventListener('webglcontextlost', onContextLost);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!disposed) refreshMetrics();
    });
  }

  let rafId = 0;
  let disposed = false;
  let lastTime = performance.now();

  function scheduleNext(fn: () => void) {
    if (disposed) return;
    if (isSoftwareGl) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            rafId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            rafId = window.setTimeout(fn, 80);
          }
        };
        rafId = window.setTimeout(poll, 8);
      } else {
        rafId = window.setTimeout(fn, 80);
      }
    } else {
      rafId = requestAnimationFrame(fn);
    }
  }

  function step(now: number) {
    if (disposed) return;
    if (document.hidden) {
      lastTime = now;
      rafId = window.setTimeout(() => step(performance.now()), 250);
      return;
    }

    const realDt = clamp((now - lastTime) / 1000, 0.001, 0.25);
    const dt = Math.min(0.05, realDt);
    lastTime = now;
    botUniforms.uTime.value += realDt;

    if (!reducedMotion && botUniforms.uReveal.value < 1) {
      revealElapsed += realDt;
      botUniforms.uReveal.value = easeOutPower2(revealElapsed / 1.35);
    }
    const reveal = botUniforms.uReveal.value;

    const sy = window.scrollY || 0;
    const rawVel = (sy - lastScrollY) / Math.max(0.008, realDt);
    lastScrollY = sy;
    const velAlpha = 1 - Math.exp(-8 * realDt);
    scrollVel += (clamp(rawVel, -4200, 4200) - scrollVel) * velAlpha;

    const targetPose = evaluateBotScrollPose(sy, keyframes);
    if (targetPose.activeStage !== activeStage) {
      const nextStage = targetPose.activeStage;
      activeStage = nextStage;
      setNarrationStage(nextStage, true);
      if (nextStage === 'ribbon' || nextStage === 'hero' || nextStage === 'grid') {
        fireSectionFlourish(nextStage, nextStage === 'ribbon');
      }
    }

    const posAlpha = reducedMotion ? 1 : 1 - Math.exp(-6.8 * realDt);
    curXNdc += (targetPose.xNdc - curXNdc) * posAlpha;
    curYNdc += (targetPose.yNdc - curYNdc) * posAlpha;
    curSizePx += (targetPose.sizePx - curSizePx) * posAlpha;
    curBaseYaw += (targetPose.baseYaw - curBaseYaw) * posAlpha;
    curBasePitch += (targetPose.basePitch - curBasePitch) * posAlpha;
    curBaseRoll += (targetPose.roll - curBaseRoll) * posAlpha;

    const worldX = curXNdc * (visibleWAtZ0 * 0.5);
    const worldY = curYNdc * (visibleHAtZ0 * 0.5);
    botRoot.position.set(worldX, worldY, 0);

    if (speechEl) {
      const bw = speechEl.offsetWidth || 236;
      const bh = speechEl.offsetHeight || 66;
      const placement = computeBotBubblePlacement(curXNdc, curYNdc, curSizePx, viewW, viewH, bw, bh);
      lastBubbleSide = placement.side;
      speechEl.dataset.side = placement.side;
      speechEl.style.transform = `translate3d(${placement.left}px, ${placement.top}px, 0)`;
    }

    if (raycastPending) {
      raycastPending = false;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(_hitMeshes, false);
      hoverTarget = hits.length > 0 ? 1 : 0;
    }
    const hoverAlpha = 1 - Math.exp(-(hoverTarget > hoverAmt ? 10 : 5) * realDt);
    hoverAmt += (hoverTarget - hoverAmt) * hoverAlpha;
    botUniforms.uHoverAmt.value = Math.max(hoverAmt, triggerAnim.glow);

    const worldPerPx = visibleHAtZ0 / Math.max(1, viewH);
    const hoverScale = 1 + hoverAmt * 0.07;
    const finalScale = ((curSizePx * worldPerPx) / 3.15) * hoverScale;
    botRoot.scale.setScalar(finalScale);

    const lookTarget = pointerMovedRecently
      ? computeRelativeLookAt(mouseNdcX, mouseNdcY, curXNdc, curYNdc, scrollVel)
      : { x: 0, y: 0, z: 0 };

    const lookAlpha = 1 - Math.exp(-9.0 * realDt);
    curLookX += (lookTarget.x - curLookX) * lookAlpha;
    curLookY += (lookTarget.y - curLookY) * lookAlpha;
    curLookZ += (lookTarget.z - curLookZ) * lookAlpha;

    if (!reducedMotion && !pulseActive && reveal >= 0.96 && now >= nextAutoPulseAt) {
      triggerSpeechVisualEffect();
      triggerPulse({ silent: true, auto: true });
    }

    let glitchJitterX = 0;
    let glitchJitterY = 0;
    let auraAmt = 0;
    if (speechFxElapsed >= 0) {
      speechFxElapsed += realDt;
      const fxDur = 1.05;
      const fxT = clamp(speechFxElapsed / fxDur, 0, 1);
      auraAmt = fxT < 0.18 ? easeOutPower2(fxT / 0.18) : Math.pow(1 - (fxT - 0.18) / 0.82, 1.45);

      if (!reducedMotion) {
        const glitchWindow = fxT < 0.42 ? 1 - fxT / 0.42 : 0;
        const stepPhase = Math.floor(now / 45);
        const jitterSign = ((stepPhase * 37) % 3) - 1;
        glitchJitterX = jitterSign * 0.045 * glitchWindow;
        glitchJitterY = (((stepPhase * 19) % 3) - 1) * 0.025 * glitchWindow;

        speechAuraPlane.visible = true;
        speechAuraPlane.scale.setScalar(0.92 + auraAmt * 0.28 + Math.sin(now * 0.012) * 0.04);
        speechAuraMat.opacity = auraAmt * 0.72;

        glitchRingMesh.visible = glitchWindow > 0.01 || auraAmt > 0.15;
        glitchRingMesh.rotation.z -= realDt * (1.8 + glitchWindow * 3.6);
        glitchRingMesh.scale.setScalar(0.94 + (1 - fxT) * 0.24);
        glitchRingMesh.position.x = glitchJitterX * 1.4;
        glitchRingMat.opacity = auraAmt * (0.34 + 0.36 * glitchWindow);
      }

      if (speechFxElapsed >= fxDur) {
        speechFxElapsed = -1;
        if (!isCurrentlySpeaking) {
          speechAuraPlane.visible = false;
          glitchRingMesh.visible = false;
        }
      }
    } else if (isCurrentlySpeaking && !reducedMotion) {
      auraAmt = 0.28 + 0.1 * Math.sin(now * 0.016);
      speechAuraPlane.visible = true;
      speechAuraPlane.scale.setScalar(1.0 + Math.sin(now * 0.014) * 0.05);
      speechAuraMat.opacity = auraAmt * 0.65;
      glitchRingMesh.visible = false;
    } else {
      speechAuraPlane.visible = false;
      glitchRingMesh.visible = false;
    }
    botUniforms.uSpeechAura.value = auraAmt;

    let reactX = 0;
    let reactY = 0;
    let reactZ = 0;
    let eyeScaleY = 1;
    let rightEyeScaleY = 1;

    if (pulseActive) {
      pulseElapsed += realDt;
      const pT = clamp(pulseElapsed / 1.15, 0, 1);
      botUniforms.uPulseAmt.value = Math.sin(pT * Math.PI);

      pulseRingMesh.scale.setScalar(1.0 + easeOutPower2(pT) * 2.15);
      pulseRingMat.opacity = Math.pow(1 - pT, 1.45) * 0.54;

      if (reactionMode === 0) {
        if (pulseElapsed < 0.16) {
          const k = easeOutPower2(pulseElapsed / 0.16);
          reactX = -0.42 * k;
          reactY = 0.2 * k;
          eyeScaleY = 1 - 0.18 * k;
          rightEyeScaleY = 1 - 0.85 * k;
        } else {
          const k = easeOutElastic(clamp((pulseElapsed - 0.16) / 0.9, 0, 1));
          reactX = -0.42 * (1 - k);
          reactY = 0.2 * (1 - k);
          eyeScaleY = 0.82 + 0.18 * clamp((pulseElapsed - 0.16) / 0.28, 0, 1);
          rightEyeScaleY = 0.15 + 0.85 * clamp((pulseElapsed - 0.16) / 0.28, 0, 1);
        }
      } else {
        const spinT = clamp(pulseElapsed / 0.95, 0, 1);
        const smoothSpin =
          spinT < 0.5 ? 4 * spinT * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 3) / 2;
        reactY = smoothSpin * Math.PI * 2;
        reactZ = Math.sin(spinT * Math.PI * 2) * 0.22 * (1 - spinT);
      }

      if (pulseElapsed >= 1.15) {
        pulseActive = false;
        pulseRingMesh.visible = false;
        botUniforms.uPulseAmt.value = 0;
      }
    }

    if (!pulseActive) {
      if (blinkElapsed < 0 && now >= nextBlinkAt) {
        blinkElapsed = 0;
      }
      if (blinkElapsed >= 0) {
        blinkElapsed += realDt;
        const half = 0.085;
        if (blinkElapsed < half) {
          eyeScaleY = 1 - 0.9 * (blinkElapsed / half);
        } else if (blinkElapsed < half * 2) {
          eyeScaleY = 0.1 + 0.9 * ((blinkElapsed - half) / half);
        } else {
          blinkElapsed = -1;
          nextBlinkAt = now + 2800 + Math.random() * 2400;
        }
      }
      rightEyeScaleY = eyeScaleY;
    }
    leftEye.scale.y = clamp(eyeScaleY, 0.1, 1);
    rightEye.scale.y = clamp(rightEyeScaleY, 0.1, 1);

    botPivot.rotation.set(
      curBasePitch + curLookX + reactX,
      curBaseYaw + triggerAnim.twirlRad + curLookY + reactY,
      curBaseRoll + curLookZ + reactZ,
    );

    // Keep orbiting 3D prop clear of speech bubble and strictly inside viewport edges
    const nearEdge = Math.abs(curXNdc) > 0.35;
    const targetSideX = nearEdge
      ? curXNdc < 0
        ? 1.12
        : -1.12
      : lastBubbleSide === 'right'
        ? -1.68
        : 1.68;
    const targetSideY = (nearEdge ? 1.56 : 0.48) + Math.sin(floatPhase * 1.15 + 0.7) * 0.14;
    const propFollow = reducedMotion ? 1 : 1 - Math.exp(-5.5 * realDt);
    propOrbitGroup.position.x += (targetSideX - propOrbitGroup.position.x) * propFollow;
    propOrbitGroup.position.y += (targetSideY * reveal - propOrbitGroup.position.y) * propFollow;
    propOrbitGroup.rotation.y += realDt * 0.72;
    propOrbitGroup.rotation.z = Math.sin(floatPhase * 0.8) * 0.09;

    const scaleAlpha = reducedMotion ? 1 : 1 - Math.exp(-9.0 * realDt);
    for (const k of propKeys) {
      const targetS = k === activePropKey ? 0.62 * reveal : 0;
      propScales[k] += (targetS - propScales[k]) * scaleAlpha;
      const g = marketingProps.groups[k];
      if (propScales[k] > 0.025) {
        g.visible = true;
        g.scale.setScalar(propScales[k]);
      } else {
        g.visible = false;
      }
    }

    antennaTipMat.emissiveIntensity =
      0.55 + (isCurrentlySpeaking ? 0.85 : 0.25) * (0.5 + 0.5 * Math.sin(now * 0.01));

    if (!reducedMotion) {
      floatPhase += dt * (1.6 + Math.min(2.0, Math.abs(scrollVel) * 0.001));
      botPivot.position.set(
        glitchJitterX,
        (Math.sin(floatPhase) * targetPose.bobAmp + triggerAnim.hopY + glitchJitterY) * reveal,
        0,
      );
      haloMesh.rotation.z += dt * (0.48 + triggerAnim.haloBoost + Math.min(2.8, Math.abs(scrollVel) * 0.002));
      haloMesh.position.y = -1.26 + Math.sin(floatPhase * 1.4) * 0.04;
      shadowMat.opacity = (0.78 - Math.sin(floatPhase) * 0.12 - triggerAnim.hopY * 0.3) * reveal;

      marketingProps.sparks.forEach((spark, idx) => {
        const ang = floatPhase * 0.9 + (idx * Math.PI) / 2;
        const rad = 1.24 + (idx % 2) * 0.18;
        spark.position.set(
          Math.cos(ang) * rad,
          -0.96 + Math.sin(ang * 2 + floatPhase) * 0.22,
          Math.sin(ang) * 0.62,
        );
        spark.rotation.x += realDt * 1.2;
        spark.rotation.y += realDt * 1.6;
        spark.scale.setScalar(Math.max(0.01, reveal * (0.75 + 0.25 * Math.sin(ang))));
      });
    } else {
      botPivot.position.set(0, 0, 0);
      shadowMat.opacity = 0.78 * reveal;
      marketingProps.sparks.forEach(spark => {
        spark.scale.setScalar(0.01);
      });
    }

    renderer.render(scene, camera);
    scheduleNext(() => step(performance.now()));
  }

  (window as unknown as Record<string, unknown>).__KYRON_BOT__ = {
    getState: () => {
      const audioStats = roboAudio.getStats();
      return {
        activeStage,
        narrationStage,
        narrationBadgeText,
        narrationText,
        bubbleSide: lastBubbleSide,
        soundMuted: audioStats.muted,
        soundsTriggered: audioStats.soundsTriggered,
        xNdc: Number(curXNdc.toFixed(3)),
        yNdc: Number(curYNdc.toFixed(3)),
        sizePx: Math.round(curSizePx),
        reveal: Number(botUniforms.uReveal.value.toFixed(3)),
        lookY: Number(curLookY.toFixed(3)),
        lookX: Number(curLookX.toFixed(3)),
        pulseActive,
        botClicks,
        autoPulsesFired,
        speechAuraAmt: Number(botUniforms.uSpeechAura.value.toFixed(3)),
        speechEventsCount,
        scrollTriggersRegistered: scrollTriggerInstances.length,
        triggersFired: triggerAnim.triggersFired,
        activePropKey,
      };
    },
    triggerPulse,
    toggleSound: () => {
      const m = roboAudio.toggleMute();
      syncSoundButton();
      return m;
    },
    setPointerNdc: (x: number, y: number) => {
      mouseNdcX = x;
      mouseNdcY = y;
      pointerNdc.set(x, y);
      pointerMovedRecently = true;
    },
  };

  step(performance.now());

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearTimeout(rafId);
    clearTimeout(scrollRefreshTimer);
    clearTimeout(glitchTimer);
    if (soundToggleEl) soundToggleEl.removeEventListener('click', onSoundToggle);
    roboAudio.dispose();
    for (const st of scrollTriggerInstances) {
      if (st && typeof st.kill === 'function') st.kill();
    }
    if (gsap) gsap.killTweensOf(triggerAnim);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);
    canvasEl.removeEventListener('webglcontextlost', onContextLost);
    headGeo.dispose();
    visorGeo.dispose();
    eyeGeo.dispose();
    stemGeo.dispose();
    ballGeo.dispose();
    earRingGeo.dispose();
    earCapGeo.dispose();
    haloGeo.dispose();
    shadowGeo.dispose();
    pulseRingGeo.dispose();
    speechAuraGeo.dispose();
    glitchRingGeo.dispose();
    chromeMat.dispose();
    visorMat.dispose();
    eyeMat.dispose();
    antennaTipMat.dispose();
    marketingProps.dispose();
    shadowMat.dispose();
    shadowTex.dispose();
    pulseRingMat.dispose();
    speechAuraMat.dispose();
    speechAuraTex.dispose();
    glitchRingMat.dispose();
    glitchRingTex.dispose();
    envTexture.dispose();
    renderer.dispose();
  };
}
