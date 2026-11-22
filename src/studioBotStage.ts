import {
  wrapTrackX,
  computeMagneticLineShifts,
  computeBotTargetRotation,
  type MagneticLineInput,
} from './magneticTrack.ts';

interface InitStudioBotOptions {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  THREE: any;
  stageEl: HTMLElement;
  canvasEl: HTMLCanvasElement;
  prevBtn?: HTMLButtonElement | null;
  nextBtn?: HTMLButtonElement | null;
  resetBtn?: HTMLButtonElement | null;
  hintEl?: HTMLElement | null;
}

interface LineRecord {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mesh: any;
  restY: number;
  halfH: number;
  width: number;
  offsetX: number; // left-edge offset inside block
  currentShift: number;
  side: 'above' | 'below';
}

interface TrackBlock {
  baseX: number;
  magnetic: boolean;
  lines: LineRecord[];
}

interface TextStyle {
  font: string;
  color: string;
  sizePx: number;
  align?: 'left' | 'center';
}

const BG_HEX = 0xfbfafe;
const VIOLET_HEX = 0x8849ee;
const INK_COLOR = '#241b35';
const MID_COLOR = '#665b7a';
const VIOLET_COLOR = '#8849ee';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      out.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) out.push(line);
  return out;
}

export function initStudioBotStage(opts: InitStudioBotOptions): void {
  const { THREE, stageEl, canvasEl, prevBtn, nextBtn, resetBtn, hintEl } = opts;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(BG_HEX, 1);

  const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);

  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 60);
  camera.position.set(0, 0, 13);

  // Offscreen render target for the click lens refraction burst
  let bgTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: isSoftwareGl ? THREE.UnsignedByteType : THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });

  // Build calibrated bright-studio PMREM environment with crisp dark-plum contrast
  // bands so chrome reflects sculptural 3D depth on the white #fbfafe stage.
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

    // Sculptural softboxes + deep architectural reflection strips for crisp chrome contour
    addPanel(14, 5, [0, 6, 0], [Math.PI / 2, 0, 0], 0xffffff, 1.2);
    addPanel(3.6, 10, [-6, 0.4, 0], [0, Math.PI / 2, 0], 0xf8f5ff, 1.1);
    addPanel(2.6, 10, [6, 0.4, 0], [0, -Math.PI / 2, 0], 0x24193d, 1.0);
    addPanel(14, 4.2, [0, -1.6, -6], [0, 0, 0], 0x1d1433, 1.0);
    addPanel(5.5, 4.2, [3.2, 2.8, 6], [0, Math.PI, 0], 0xffffff, 1.05);
    addPanel(5.5, 4.2, [-3.4, -2.0, 6], [0, Math.PI, 0], 0x2a1d47, 1.0);
    addPanel(14, 6, [0, -6, 0], [-Math.PI / 2, 0, 0], 0x1a122e, 1.0);
    addPanel(3.8, 8, [-4.5, 0.6, 4.5], [0, Math.PI / 4, 0], 0x8849ee, 0.68);
    addPanel(3.8, 8, [4.5, -1.2, -4.5], [0, -Math.PI * 0.75, 0], 0xb88cfa, 0.62);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(envScene, 0.03);
    pmrem.dispose();
    for (const d of disposables) d.dispose();
    return envRT.texture;
  };
  scene.environment = buildStudioEnv();

  // Shared shader uniforms for liquid-glass reveal & hover violet glow
  const botUniforms = {
    uReveal: { value: reducedMotion ? 1.0 : 0.0 },
    uTime: { value: 0.0 },
    uHoverPos: { value: new THREE.Vector3(0, 0, 1) },
    uHoverAmt: { value: 0.0 },
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const injectBotShader = (mat: any, key: string) => {
    mat.customProgramCacheKey = () => `kyron-bot-${key}`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mat.onBeforeCompile = (shader: any) => {
      shader.uniforms.uReveal = botUniforms.uReveal;
      shader.uniforms.uTime = botUniforms.uTime;
      shader.uniforms.uHoverPos = botUniforms.uHoverPos;
      shader.uniforms.uHoverAmt = botUniforms.uHoverAmt;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vBotLocalPos;
           varying vec3 vBotWorldPos;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vBotLocalPos = position;
           vBotWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uReveal;
           uniform float uTime;
           uniform vec3 uHoverPos;
           uniform float uHoverAmt;
           varying vec3 vBotLocalPos;
           varying vec3 vBotWorldPos;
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
           float band = 0.92;
           float minY = -1.55 - band;
           float maxY = 1.65 + band * 0.25;
           float wave = (botNoise(vBotLocalPos.xz * 2.4 + vec2(uTime * 0.65, -uTime * 0.45)) - 0.5) * 0.95 * (1.0 - uReveal);
           float frontY = mix(minY, maxY, uReveal) + wave;
           if (uReveal < 0.998 && vBotLocalPos.y > frontY) discard;

           float distFront = frontY - vBotLocalPos.y;
           if (uReveal < 0.998 && distFront >= 0.0 && distFront < band) {
             float edgeT = 1.0 - distFront / band;
             vec3 liqTint = vec3(0.76, 0.64, 0.99);
             vec3 meniscus = vec3(0.533, 0.286, 0.933);
             gl_FragColor.rgb = mix(gl_FragColor.rgb, liqTint, edgeT * 0.45 * (1.0 - uReveal * 0.6));
             gl_FragColor.rgb += meniscus * pow(edgeT, 3.0) * 1.15;
           }

           if (uHoverAmt > 0.001) {
             float hd = length(vBotWorldPos - uHoverPos);
             float hFalloff = pow(clamp(1.0 - hd / 1.15, 0.0, 1.0), 3.0);
             gl_FragColor.rgb += vec3(0.533, 0.286, 0.933) * hFalloff * 0.42 * uHoverAmt;
           }
           #include <dithering_fragment>`,
        );
    };
  };

  // --- Build 7-part composite Chrome Bot ---
  const botRoot = new THREE.Group();
  botRoot.position.set(0, 0, -1);
  scene.add(botRoot);

  const botPivot = new THREE.Group();
  botRoot.add(botPivot);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f0fc,
    metalness: 0.98,
    roughness: 0.075,
    clearcoat: 0.55,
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

  // 1. Sculpted Head
  const headGeo = new THREE.SphereGeometry(1, 48, 36);
  const headMesh = new THREE.Mesh(headGeo, chromeMat);
  headMesh.scale.set(1.1, 1.0, 0.98);
  botPivot.add(headMesh);

  // 2. Front Glossy Visor Patch
  const visorGeo = new THREE.SphereGeometry(
    1.016,
    40,
    28,
    Math.PI / 2 - 1.02,
    2.04,
    Math.PI / 2 - 0.5,
    1.0,
  );
  const visorMesh = new THREE.Mesh(visorGeo, visorMat);
  visorMesh.scale.set(1.1, 1.0, 0.98);
  botPivot.add(visorMesh);

  // 3. Expressive Blinking Capsule Eyes
  const eyeGeo = new THREE.CapsuleGeometry(0.075, 0.2, 10, 18);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.3, 0.03, 0.99);
  leftEye.scale.set(1, 1, 0.45);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.3, 0.03, 0.99);
  rightEye.scale.set(1, 1, 0.45);
  botPivot.add(leftEye, rightEye);

  // 4. Antenna Stem + Chrome Sphere Finial
  const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.42, 20), chromeMat);
  stemMesh.position.set(0, 1.15, 0);
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 20), chromeMat);
  ballMesh.position.set(0, 1.38, 0);
  botPivot.add(stemMesh, ballMesh);

  // 5. Chrome Ear Rings + Glossy Caps
  const earRingGeo = new THREE.TorusGeometry(0.2, 0.065, 18, 32);
  const earCapGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24);
  for (const dir of [-1, 1]) {
    const ring = new THREE.Mesh(earRingGeo, chromeMat);
    ring.position.set(dir * 1.1, 0, 0);
    ring.rotation.y = Math.PI / 2;
    const cap = new THREE.Mesh(earCapGeo, visorMat);
    cap.position.set(dir * 1.11, 0, 0);
    cap.rotation.z = Math.PI / 2;
    botPivot.add(ring, cap);
  }

  // 6. Floating Tilted Halo Ring
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 18, 48), chromeMat);
  haloMesh.position.set(0, -1.28, 0);
  haloMesh.rotation.x = 0.92 * (Math.PI / 2);
  botPivot.add(haloMesh);

  // 7. Soft Grounding Lavender Shadow Plane
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(36, 27, 53, 0.16)');
  sGrad.addColorStop(0.5, 'rgba(136, 73, 238, 0.07)');
  sGrad.addColorStop(1, 'rgba(251, 250, 254, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), shadowMat);
  shadowPlane.position.set(0, -1.78, -0.35);
  botRoot.add(shadowPlane);

  // Subtle key + rim fill lights so clearcoat specular highlights sparkle
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(4, 6, 7);
  const rimLight = new THREE.DirectionalLight(0xc7a4ff, 0.9);
  rimLight.position.set(-5, -2, 4);
  scene.add(keyLight, rimLight);

  // --- Click-Triggered Refraction Lens Burst Disc (at z = -7.6, over text plane z = -8) ---
  const lensUniforms = {
    tBg: { value: bgTarget.texture },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uRadiusNdc: { value: 0.001 },
    uDissolve: { value: 0.0 },
    uOpacity: { value: 0.0 },
  };
  const lensMat = new THREE.ShaderMaterial({
    uniforms: lensUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tBg;
      uniform vec2 uResolution;
      uniform vec2 uCenter;
      uniform float uRadiusNdc;
      uniform float uDissolve;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float nd = length(p);
        if (nd > 1.0 || uOpacity <= 0.001) discard;

        float distFade = 1.0 - smoothstep(0.0, 0.8, uDissolve);
        float lightFade = 1.0 - smoothstep(0.0, 0.6, uDissolve);
        float alphaFade = 1.0 - smoothstep(0.75, 1.0, uDissolve);

        vec2 screenUv = gl_FragCoord.xy / uResolution;
        vec2 dir = screenUv - uCenter;
        float pull = 0.5 * 0.30 * nd * nd * distFade;
        float rimPull = smoothstep(0.82, 1.0, nd) * 0.21 * distFade;
        vec2 warped = screenUv - dir * (pull + rimPull);

        float disp = smoothstep(0.55, 1.0, nd) * 0.0068 * distFade;
        vec2 dDir = length(dir) > 0.0001 ? normalize(dir) : vec2(1.0, 0.0);
        float r = texture2D(tBg, clamp(warped + dDir * disp, 0.001, 0.999)).r;
        float g = texture2D(tBg, clamp(warped, 0.001, 0.999)).g;
        float b = texture2D(tBg, clamp(warped - dDir * disp, 0.001, 0.999)).b;
        vec3 col = vec3(r, g, b);

        // Violet-lavender optical shockwave ring & subtle rim shimmer tailored to light background
        float ring = exp(-pow((nd - 0.92) / 0.055, 2.0)) * lightFade;
        float rim = exp(-pow((nd - 0.965) / 0.018, 2.0)) * lightFade;
        float aura = exp(-pow((nd - 0.86) / 0.14, 2.0)) * 0.32 * lightFade;
        vec3 violetRing = vec3(0.533, 0.286, 0.933);
        vec3 lavenderGlow = vec3(0.722, 0.549, 0.980);

        col = mix(col, violetRing, clamp(ring * 0.48 + aura * 0.35, 0.0, 0.62));
        col = mix(col, lavenderGlow, clamp(rim * 0.72, 0.0, 0.72));

        float edgeAlpha = smoothstep(1.0, 0.94, nd) * uOpacity * alphaFade;
        gl_FragColor = vec4(col, edgeAlpha);
      }
    `,
  });
  const lensMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 64), lensMat);
  lensMesh.position.set(0, 0, -7.6);
  lensMesh.visible = false;
  scene.add(lensMesh);

  // --- Text Plane Layer (z = -8) ---
  const textGroup = new THREE.Group();
  textGroup.position.set(0, 0, -8);
  scene.add(textGroup);

  const textMeshesToDispose: Array<{
    geometry: { dispose: () => void };
    material: { map?: { dispose: () => void }; dispose: () => void };
  }> = [];

  let worldPerPxAtText = 0.02;
  let stageW = 1200;
  let stageH = 580;
  let blocks: TrackBlock[] = [];
  let loopLen = 40;
  let headlineBlock: TrackBlock | null = null;

  function makeLineTexture(text: string, style: TextStyle, accentWord?: string) {
    const padX = 12;
    const padY = 8;
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d', { willReadFrequently: true })!;
    mCtx.font = style.font;
    const textW = Math.ceil(mCtx.measureText(text).width);
    const textH = Math.ceil(style.sizePx * 1.38);

    const cw = Math.max(4, textW + padX * 2);
    const ch = Math.max(4, textH + padY * 2);

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(cw * dpr);
    canvas.height = Math.ceil(ch * dpr);
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.scale(dpr, dpr);
    ctx.font = style.font;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    if (accentWord && text.includes(accentWord)) {
      const idx = text.indexOf(accentWord);
      const before = text.slice(0, idx);
      const after = text.slice(idx + accentWord.length);
      let cursorX = padX;
      ctx.fillStyle = style.color;
      ctx.fillText(before, cursorX, ch * 0.5);
      cursorX += ctx.measureText(before).width;

      ctx.fillStyle = VIOLET_COLOR;
      ctx.fillText(accentWord, cursorX, ch * 0.5);
      cursorX += ctx.measureText(accentWord).width;

      ctx.fillStyle = style.color;
      ctx.fillText(after, cursorX, ch * 0.5);
    } else {
      ctx.fillStyle = style.color;
      ctx.fillText(text, padX, ch * 0.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { tex, cw, ch };
  }

  function clearTextScene() {
    while (textGroup.children.length > 0) {
      textGroup.remove(textGroup.children[0]);
    }
    for (const m of textMeshesToDispose) {
      m.geometry.dispose();
      m.material.map?.dispose();
      m.material.dispose();
    }
    textMeshesToDispose.length = 0;
    blocks = [];
    headlineBlock = null;
  }

  function buildTextTrack() {
    clearTextScene();
    const isPhone = stageW <= 640;
    const isTablet = stageW <= 1024;
    const pxToWorld = (px: number) => px * worldPerPxAtText;

    const addLineMesh = (
      text: string,
      style: TextStyle,
      restYpx: number,
      offsetXpx: number,
      side: 'above' | 'below',
      accentWord?: string,
    ): LineRecord => {
      const { tex, cw, ch } = makeLineTexture(text, style, accentWord);
      const w = pxToWorld(cw);
      const h = pxToWorld(ch);
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      textGroup.add(mesh);
      textMeshesToDispose.push(mesh);

      const alignCenter = style.align === 'center';
      return {
        mesh,
        restY: pxToWorld(restYpx),
        halfH: h * 0.42,
        width: w,
        offsetX: alignCenter ? -w * 0.5 : pxToWorld(offsetXpx),
        currentShift: 0,
        side,
      };
    };

    // 1. Centered Hero Editorial Headline Block (baseX = 0, floats cleanly behind Chrome Bot)
    const hlRawLines = [
      { text: 'Shaping bold brands into', accent: undefined },
      { text: 'restless, precise and kinetic', accent: undefined },
      { text: 'Motion™ that people remember.', accent: 'Motion™' },
    ];
    let hlSize = isPhone ? 30 : isTablet ? 48 : 62;
    const fitCtx = document.createElement('canvas').getContext('2d')!;
    fitCtx.font = `400 ${hlSize}px "Playfair Display", Georgia, serif`;
    const widestHlPx = Math.max(...hlRawLines.map(l => fitCtx.measureText(l.text).width));
    const maxHlPx = Math.max(220, stageW - (isPhone ? 40 : 96));
    if (widestHlPx > maxHlPx) {
      hlSize = Math.max(19, Math.floor(hlSize * (maxHlPx / widestHlPx)));
    }
    const hlStep = Math.round(hlSize * 1.24);
    const hlStyle: TextStyle = {
      font: `400 ${hlSize}px "Playfair Display", Georgia, serif`,
      color: INK_COLOR,
      sizePx: hlSize,
      align: 'center',
    };
    const subText = isPhone
      ? 'BHILAI & RAIPUR  ·  KYRON PRODUCTION'
      : 'IN-HOUSE STUDIO  ·  BHILAI & RAIPUR  ·  KYRON PRODUCTION';
    const subSize = isPhone ? 9.5 : 12.5;
    const subStyle: TextStyle = {
      font: `500 ${subSize}px "IBM Plex Mono", monospace`,
      color: MID_COLOR,
      sizePx: subSize,
      align: 'center',
    };

    const hlLines: LineRecord[] = [
      addLineMesh(hlRawLines[0].text, hlStyle, hlStep * 1.05, 0, 'above'),
      addLineMesh(hlRawLines[1].text, hlStyle, 0, 0, 'above'),
      addLineMesh(hlRawLines[2].text, hlStyle, -hlStep * 1.05, 0, 'below', hlRawLines[2].accent),
      addLineMesh(
        subText,
        subStyle,
        -hlStep * 1.05 - (isPhone ? 40 : 60),
        0,
        'below',
      ),
    ];
    headlineBlock = { baseX: 0, magnetic: false, lines: hlLines };
    blocks.push(headlineBlock);

    // 2. Horizontal Story Stops (Kyron Production copy, alternating top & bottom)
    const kickerStyle: TextStyle = {
      font: `500 11.5px "IBM Plex Mono", monospace`,
      color: VIOLET_COLOR,
      sizePx: 11.5,
      align: 'left',
    };
    const bodySize = isPhone ? 18 : 22;
    const bodyStyle: TextStyle = {
      font: `400 ${bodySize}px "Playfair Display", Georgia, serif`,
      color: INK_COLOR,
      sizePx: bodySize,
      align: 'left',
    };
    const listStyle: TextStyle = {
      font: `500 ${isPhone ? 15 : 18}px "Inter Tight", sans-serif`,
      color: INK_COLOR,
      sizePx: isPhone ? 15 : 18,
      align: 'left',
    };
    const numStyle: TextStyle = {
      font: `400 ${isPhone ? 48 : 64}px "Playfair Display", Georgia, serif`,
      color: VIOLET_COLOR,
      sizePx: isPhone ? 48 : 64,
      align: 'left',
    };
    const quoteSize = isPhone ? 24 : 34;
    const quoteStyle: TextStyle = {
      font: `italic 400 ${quoteSize}px "Playfair Display", Georgia, serif`,
      color: INK_COLOR,
      sizePx: quoteSize,
      align: 'left',
    };

    const measureCtx = document.createElement('canvas').getContext('2d')!;
    const maxBlockW = isPhone ? Math.min(stageW - 64, 280) : 340;
    const bandGapPx = isPhone ? 68 : 84;

    interface StopDef {
      side: 'above' | 'below';
      kicker: string;
      kind: 'para' | 'list' | 'chapter' | 'quote';
      text?: string;
      numeral?: string;
      items?: string[];
      cite?: string;
    }

    const stops: StopDef[] = [
      {
        side: 'above',
        kicker: '01 · MOTION',
        kind: 'para',
        text: 'Product films, reels, and 3D loops that capture brand attention in seconds.',
      },
      {
        side: 'below',
        kicker: '02 · CAPABILITIES',
        kind: 'list',
        items: ['Performance Ads', 'In-House Shoot & Film', 'Organic Search & SEO', 'Visual Identity Systems'],
      },
      {
        side: 'above',
        kicker: 'PART ONE · CRAFT',
        kind: 'chapter',
        numeral: 'I',
        text: 'Templates fade in a scroll. In-house direction and weekly shipping compound.',
      },
      {
        side: 'below',
        kicker: 'STUDIO NOTE',
        kind: 'quote',
        text: '“Loud is easy. Memorable takes craft.”',
        cite: '— Kyron Studio, Bhilai & Raipur',
      },
      {
        side: 'above',
        kicker: '03 · TRACK RECORD',
        kind: 'list',
        items: ['12+  Brands Handled', '60+  Posts Published', '07   Industries Served', '100% In-House Production'],
      },
      {
        side: 'below',
        kicker: '04 · IDENTITY',
        kind: 'para',
        text: 'Cohesive brand systems and launch direction that move as cleanly as they sit still.',
      },
      {
        side: 'above',
        kicker: 'PART TWO · RHYTHM',
        kind: 'chapter',
        numeral: 'II',
        text: 'Great campaigns are rhythm you can feel. Cadence decides how a brand grows.',
      },
      {
        side: 'below',
        kicker: 'SELECTED PARTNERS',
        kind: 'list',
        items: ['Veloce Motors', 'Atelier Noir', 'Kinetix Labs', 'DeepWave Marine', 'Aether Audio'],
      },
    ];

    let cursorXpx = stageW * 0.5 + (isPhone ? 90 : 210);

    for (const stop of stops) {
      interface RawLine {
        text: string;
        style: TextStyle;
        stepPx: number;
      }
      const raw: RawLine[] = [{ text: stop.kicker, style: kickerStyle, stepPx: 26 }];

      if (stop.kind === 'para' && stop.text) {
        measureCtx.font = bodyStyle.font;
        for (const l of wrapTextLines(measureCtx, stop.text, maxBlockW)) {
          raw.push({ text: l, style: bodyStyle, stepPx: bodySize + 9 });
        }
      } else if (stop.kind === 'list' && stop.items) {
        for (const it of stop.items) {
          raw.push({ text: it, style: listStyle, stepPx: isPhone ? 25 : 29 });
        }
      } else if (stop.kind === 'chapter' && stop.numeral && stop.text) {
        raw.push({ text: stop.numeral, style: numStyle, stepPx: isPhone ? 54 : 70 });
        measureCtx.font = bodyStyle.font;
        for (const l of wrapTextLines(measureCtx, stop.text, maxBlockW - 20)) {
          raw.push({ text: l, style: bodyStyle, stepPx: bodySize + 8 });
        }
      } else if (stop.kind === 'quote' && stop.text) {
        measureCtx.font = quoteStyle.font;
        for (const l of wrapTextLines(measureCtx, stop.text, maxBlockW + 40)) {
          raw.push({ text: l, style: quoteStyle, stepPx: Math.round(quoteSize * 1.18) });
        }
        if (stop.cite) {
          raw.push({ text: stop.cite, style: { ...kickerStyle, color: MID_COLOR }, stepPx: 26 });
        }
      }

      const totalHpx = raw.reduce((acc, r) => acc + r.stepPx, 0);
      const startYpx = stop.side === 'above' ? bandGapPx + totalHpx : -bandGapPx;
      let yCursor = startYpx;
      let maxLineWpx = 200;
      const lines: LineRecord[] = [];

      for (const r of raw) {
        const lineY = yCursor - r.stepPx * 0.5;
        const rec = addLineMesh(r.text, r.style, lineY, 0, stop.side);
        lines.push(rec);
        maxLineWpx = Math.max(maxLineWpx, rec.width / worldPerPxAtText);
        yCursor -= r.stepPx;
      }

      blocks.push({ baseX: pxToWorld(cursorXpx), magnetic: true, lines });
      const advancePx = Math.max(0.72 * maxLineWpx, isPhone ? 170 : 230) + (isPhone ? 72 : 105);
      cursorXpx += advancePx;
    }

    loopLen = pxToWorld(cursorXpx + (isPhone ? 160 : 280) + stageW * 0.5);
  }

  // --- Sizing ---
  function updateBotScale() {
    const visibleHAtBot = 2 * (camera.position.z - botRoot.position.z) * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const worldPerPxAtBot = visibleHAtBot / Math.max(1, stageH);
    const targetBotPx = stageW <= 640 ? 152 : stageW <= 1024 ? 172 : 196;
    // Bot total vertical span is roughly 3.1 world units
    const s = (targetBotPx * worldPerPxAtBot) / 3.1;
    botRoot.scale.setScalar(s);
  }

  function resize() {
    const rect = stageEl.getBoundingClientRect();
    stageW = Math.max(300, Math.round(rect.width));
    stageH = Math.max(420, Math.round(rect.height));
    camera.aspect = stageW / stageH;
    camera.updateProjectionMatrix();
    renderer.setSize(stageW, stageH, false);

    bgTarget.dispose();
    bgTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(stageW * dpr)),
      Math.max(1, Math.round(stageH * dpr)),
      {
        type: isSoftwareGl ? THREE.UnsignedByteType : THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: false,
      },
    );
    lensUniforms.tBg.value = bgTarget.texture;
    lensUniforms.uResolution.value.set(stageW * dpr, stageH * dpr);

    const visibleHAtText = 2 * (camera.position.z - textGroup.position.z) * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    worldPerPxAtText = visibleHAtText / stageH;

    updateBotScale();
    buildTextTrack();
  }

  // --- Interaction & Animation State ---
  let inView = false;
  let revealStarted = reducedMotion;
  let revealElapsed = reducedMotion ? 99 : 0;
  let trackTarget = 0; // world units scrolled
  let trackOffset = 0;
  let trackVel = 0;
  let userHasDragged = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragMoved = 0;

  let pointerNormX = 0.25;
  let pointerNormY = -0.18;
  let hoverTarget = 0;
  let hoverAmt = 0;
  let lastInteractionAt = performance.now();
  let sleeping = false;
  let sleepFactor = 0;

  // Blink state
  let nextBlinkAt = performance.now() + 2800;
  let blinkElapsed = -1;

  // Click pulse & hit reaction state
  let pulseActive = false;
  let pulseElapsed = 0;
  let reactionMode = 0; // alternates 0 (recoil) and 1 (360 spin)
  let botClicks = 0;
  let shakeElapsed = -1;
  let maxLineShift = 0;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  const _hitMeshes = [headMesh, visorMesh, haloMesh];
  let raycastQueued = false;

  const markActive = () => {
    const wasSleeping = sleeping;
    lastInteractionAt = performance.now();
    sleeping = false;
    if (wasSleeping) shakeElapsed = 0;
  };

  function triggerBotPulse() {
    if (botUniforms.uReveal.value < 0.8 || pulseActive) return;
    pulseActive = true;
    pulseElapsed = 0;
    botClicks += 1;
    reactionMode = botClicks % 2;
    shakeElapsed = -1;
    lensMesh.visible = true;
    lensMesh.scale.setScalar(0.01);
    lensUniforms.uDissolve.value = 0;
    lensUniforms.uOpacity.value = 1;
  }

  function hideHint() {
    if (hintEl && !hintEl.dataset.hidden) {
      hintEl.dataset.hidden = '1';
      hintEl.style.opacity = '0.55';
    }
  }

  // Pointer & Drag events on stage
  stageEl.addEventListener('pointermove', (e: PointerEvent) => {
    markActive();
    const rect = stageEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerNormX = ((x / rect.width) * 2 - 1);
    pointerNormY = ((y / rect.height) * 2 - 1);
    pointerNdc.set(pointerNormX, -pointerNormY);
    raycastQueued = true;

    if (isDragging) {
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragMoved += Math.abs(dx);
      const worldDx = dx * worldPerPxAtText * 1.15;
      trackTarget -= worldDx;
      trackVel = -worldDx;
      userHasDragged = true;
      hideHint();
    }
  });

  stageEl.addEventListener('pointerdown', (e: PointerEvent) => {
    if ((e.target as HTMLElement)?.closest('button')) return;
    markActive();
    isDragging = true;
    dragStartX = e.clientX;
    dragLastX = e.clientX;
    dragMoved = 0;
    stageEl.style.cursor = 'grabbing';
    stageEl.setPointerCapture?.(e.pointerId);
  });

  stageEl.addEventListener('pointerup', (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    stageEl.style.cursor = hoverTarget > 0.5 ? 'pointer' : 'grab';
    if (dragMoved < 7 && Math.abs(e.clientX - dragStartX) < 7) {
      // Check if user clicked on the chrome bot
      const rect = stageEl.getBoundingClientRect();
      pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(_hitMeshes, false);
      if (hits.length > 0) {
        triggerBotPulse();
      }
    }
  });

  stageEl.addEventListener('pointerleave', () => {
    isDragging = false;
    hoverTarget = 0;
    stageEl.style.cursor = 'grab';
  });

  // Only consume horizontal trackpad swipes so vertical page scroll is never hijacked
  stageEl.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15 && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        markActive();
        trackTarget += e.deltaX * worldPerPxAtText * 1.05;
        userHasDragged = true;
        hideHint();
      }
    },
    { passive: false },
  );

  // Subtle stage navigation controls
  prevBtn?.addEventListener('click', () => {
    markActive();
    userHasDragged = true;
    trackTarget -= 420 * worldPerPxAtText;
    hideHint();
  });
  nextBtn?.addEventListener('click', () => {
    markActive();
    userHasDragged = true;
    trackTarget += 420 * worldPerPxAtText;
    hideHint();
  });
  resetBtn?.addEventListener('click', () => {
    markActive();
    userHasDragged = false;
    trackTarget = 0;
    trackVel = 0;
  });

  // Pause WebGL loop automatically when scrolled offscreen
  let rafId = 0;
  let lastTime = performance.now();

  function scheduleNext(fn: () => void) {
    if (!inView) return;
    if (isSoftwareGl) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (!inView) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            rafId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            rafId = window.setTimeout(fn, 72);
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

  let floatPhase = 0;
  let curRotX = 0;
  let curRotY = 0;
  let curRotZ = 0;

  function step(now: number) {
    // Use real elapsed time (up to 0.5s) for reveal/pulse clocks so software WebGL
    // pacing never stalls the liquid-glass pour or click lens burst.
    const realDt = clamp((now - lastTime) / 1000, 0.001, 0.5);
    const dt = Math.min(0.05, realDt);
    lastTime = now;
    const dtScale = realDt * 60;

    botUniforms.uTime.value += realDt;

    // 1. Liquid-glass reveal progression (real-time 1.8s pour)
    if (revealStarted && !reducedMotion && botUniforms.uReveal.value < 1) {
      revealElapsed += realDt;
      botUniforms.uReveal.value = easeOutPower2(revealElapsed / 1.8);
    }
    const reveal = botUniforms.uReveal.value;
    shadowMat.opacity = 0.85 * reveal;

    // 2. Raycast hover detection (throttled per frame)
    if (raycastQueued && !isDragging) {
      raycastQueued = false;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(_hitMeshes, false);
      if (hits.length > 0) {
        hoverTarget = 1;
        botUniforms.uHoverPos.value.copy(hits[0].point);
        stageEl.style.cursor = 'pointer';
      } else {
        hoverTarget = 0;
        stageEl.style.cursor = 'grab';
      }
    }
    const hoverEase = hoverTarget > hoverAmt ? 0.1 : 0.05;
    hoverAmt += (hoverTarget - hoverAmt) * (1 - Math.pow(1 - hoverEase, dtScale));
    botUniforms.uHoverAmt.value = hoverAmt;

    // 3. Sleep check after 30s idle (desktop)
    if (stageW > 760 && reveal >= 0.99 && !pulseActive && now - lastInteractionAt > 30000) {
      sleeping = true;
    }
    const sleepEase = 1 - Math.pow(1 - 0.04, dtScale);
    sleepFactor += ((sleeping ? 1 : 0) - sleepFactor) * sleepEase;

    // 4. Bot head follow + float + halo spin + blink + click reaction
    const baseTarget = sleeping
      ? { x: 0.42, y: 0, z: 0.12 }
      : computeBotTargetRotation(pointerNormX, pointerNormY);

    let reactionRotX = 0;
    let reactionRotY = 0;
    let reactionRotZ = 0;
    let eyeScaleY = 1 - 0.8 * sleepFactor;

    if (pulseActive) {
      pulseElapsed += realDt;
      const lensT = clamp(pulseElapsed / 2.6, 0, 1);
      const scaleVal = easeOutExpo(lensT) * 10.0;
      lensMesh.scale.setScalar(Math.max(0.01, scaleVal));
      if (scaleVal > 6.14) {
        const disT = clamp((pulseElapsed - 0.8) / 0.85, 0, 1);
        lensUniforms.uDissolve.value = disT;
      }

      if (reactionMode === 0) {
        // Recoil then elastic settle
        if (pulseElapsed < 0.16) {
          const k = easeOutPower2(pulseElapsed / 0.16);
          reactionRotX = -0.45 * k;
          reactionRotY = 0.18 * k;
          eyeScaleY = 1 - 0.85 * k;
        } else if (pulseElapsed < 1.06) {
          const k = easeOutElastic((pulseElapsed - 0.16) / 0.9);
          reactionRotX = -0.45 * (1 - k);
          reactionRotY = 0.18 * (1 - k);
          eyeScaleY = 0.15 + 0.85 * clamp((pulseElapsed - 0.16) / 0.28, 0, 1);
        }
      } else {
        // Full 360 Y-spin + Z wobble
        const spinT = clamp(pulseElapsed / 1.05, 0, 1);
        const smoothSpin = spinT < 0.5 ? 4 * spinT * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 3) / 2;
        reactionRotY = smoothSpin * Math.PI * 2;
        reactionRotZ = Math.sin(spinT * Math.PI * 2) * 0.24 * (1 - spinT);
      }

      if (pulseElapsed >= 1.85) {
        pulseActive = false;
        lensMesh.visible = false;
        shakeElapsed = 0;
      }
    }

    // Head shake after pulse or wake
    let shakeY = 0;
    if (shakeElapsed >= 0) {
      shakeElapsed += realDt;
      if (shakeElapsed < 0.09) shakeY = 0.22 * (shakeElapsed / 0.09);
      else if (shakeElapsed < 0.21) shakeY = 0.22 - 0.4 * ((shakeElapsed - 0.09) / 0.12);
      else if (shakeElapsed < 0.32) shakeY = -0.18 + 0.28 * ((shakeElapsed - 0.21) / 0.11);
      else if (shakeElapsed < 0.5) shakeY = 0.1 * (1 - (shakeElapsed - 0.32) / 0.18);
      else shakeElapsed = -1;
    }

    // Periodic blink every 3–5s
    if (!sleeping && !pulseActive) {
      if (blinkElapsed < 0 && now >= nextBlinkAt) {
        blinkElapsed = 0;
      }
      if (blinkElapsed >= 0) {
        blinkElapsed += realDt;
        const half = 0.09;
        if (blinkElapsed < half) {
          eyeScaleY = 1 - 0.9 * (blinkElapsed / half);
        } else if (blinkElapsed < half * 2) {
          eyeScaleY = 0.1 + 0.9 * ((blinkElapsed - half) / half);
        } else {
          blinkElapsed = -1;
          nextBlinkAt = now + 3000 + Math.random() * 2000;
        }
      }
    }
    leftEye.scale.y = clamp(eyeScaleY, 0.1, 1);
    rightEye.scale.y = clamp(eyeScaleY, 0.1, 1);

    const rotAlpha = 1 - Math.pow(1 - 0.08, dtScale);
    if (!pulseActive) {
      curRotX += (baseTarget.x - curRotX) * rotAlpha;
      curRotY += (baseTarget.y - curRotY) * rotAlpha;
      curRotZ += (baseTarget.z - curRotZ) * rotAlpha;
    }
    botPivot.rotation.set(
      curRotX + reactionRotX,
      curRotY + reactionRotY + shakeY,
      curRotZ + reactionRotZ,
    );

    if (!reducedMotion) {
      const floatSpeed = 1.5 - 1.15 * sleepFactor;
      const floatAmp = 0.18 + 0.12 * sleepFactor;
      floatPhase += dt * floatSpeed;
      botPivot.position.y = Math.sin(floatPhase) * floatAmp * reveal;
      haloMesh.rotation.z += dt * 0.35;
    } else {
      botPivot.position.y = 0;
    }

    // 5. Horizontal Track Motion (gentle auto-glide when idle + drag inertia + smooth easing)
    if (!isDragging) {
      if (!reducedMotion && !userHasDragged && hoverTarget < 0.5) {
        trackTarget += 24 * worldPerPxAtText * dt;
      }
      trackTarget += trackVel * dtScale * 0.25;
      trackVel *= Math.pow(0.95, dtScale);
      if (Math.abs(trackVel) < 0.0005) trackVel = 0;
    }
    const trackEase = 1 - Math.pow(1 - 0.12, dtScale);
    trackOffset += (trackTarget - trackOffset) * trackEase;

    // 6. Magnetic Make-Space around Chrome Bot Oval Keep-Out Zone
    const ovalScale = stageW <= 640 ? 0.7875 : 1.0;
    const rx = 3.25 * ovalScale;
    const ry = 3.25 * ovalScale;
    const pad = 0.32;
    let peakShift = 0;

    for (const block of blocks) {
      const wrappedX = wrapTrackX(block.baseX - trackOffset, loopLen);
      if (!block.magnetic) {
        for (const line of block.lines) {
          line.currentShift = 0;
          line.mesh.position.set(
            wrappedX + line.offsetX + line.width * 0.5,
            line.restY,
            0,
          );
        }
        continue;
      }

      const aboveInput: MagneticLineInput[] = [];
      const aboveRefs: LineRecord[] = [];
      const belowInput: MagneticLineInput[] = [];
      const belowRefs: LineRecord[] = [];

      for (const line of block.lines) {
        const minX = wrappedX + line.offsetX;
        const maxX = minX + line.width;
        const entry: MagneticLineInput = {
          restY: line.restY,
          halfH: line.halfH,
          minX,
          maxX,
          currentShift: line.currentShift,
          side: line.side,
        };
        if (line.side === 'above') {
          aboveInput.push(entry);
          aboveRefs.push(line);
        } else {
          belowInput.push(entry);
          belowRefs.push(line);
        }
      }

      const aboveShifts = computeMagneticLineShifts(aboveInput, 0, rx, ry, pad, Math.min(dtScale, 4));
      for (let i = 0; i < aboveRefs.length; i++) {
        const line = aboveRefs[i];
        line.currentShift = aboveShifts[i];
        peakShift = Math.max(peakShift, line.currentShift);
        line.mesh.position.set(
          wrappedX + line.offsetX + line.width * 0.5,
          line.restY + line.currentShift,
          0,
        );
      }

      const belowShifts = computeMagneticLineShifts(belowInput, 0, rx, ry, pad, Math.min(dtScale, 4));
      for (let i = 0; i < belowRefs.length; i++) {
        const line = belowRefs[i];
        line.currentShift = belowShifts[i];
        peakShift = Math.max(peakShift, line.currentShift);
        line.mesh.position.set(
          wrappedX + line.offsetX + line.width * 0.5,
          line.restY - line.currentShift,
          0,
        );
      }
    }
    maxLineShift = peakShift;

    // 7. Render (two-pass when lens burst is active, single-pass otherwise)
    if (pulseActive && lensMesh.visible) {
      botRoot.visible = false;
      lensMesh.visible = false;
      renderer.setRenderTarget(bgTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      botRoot.visible = true;
      lensMesh.visible = true;
    }
    renderer.render(scene, camera);

    scheduleNext(() => step(performance.now()));
  }

  // Context loss guard
  canvasEl.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    inView = false;
  });

  // Expose deterministic test handle
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).__getStudioBotState = () => ({
    reveal: Number(botUniforms.uReveal.value.toFixed(3)),
    trackOffset: Number(trackOffset.toFixed(3)),
    pulseActive,
    botClicks,
    sleeping,
    maxLineShift: Number(maxLineShift.toFixed(3)),
    blockCount: blocks.length,
    isSoftwareGl,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).__triggerStudioBotPulse = () => triggerBotPulse();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).__setStudioBotTrack = (pxOffset: number) => {
    userHasDragged = true;
    trackTarget = pxOffset * worldPerPxAtText;
    trackOffset = trackTarget;
  };

  // Start after fonts load so Playfair Display + Inter Tight + IBM Plex Mono render crisply
  const start = () => {
    resize();
    const io = new IntersectionObserver(
      entries => {
        const visible = entries.some(e => e.isIntersecting);
        if (visible && !inView) {
          inView = true;
          revealStarted = true;
          lastTime = performance.now();
          step(lastTime);
        } else if (!visible && inView) {
          inView = false;
          cancelAnimationFrame(rafId);
          clearTimeout(rafId);
        }
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(stageEl);

    const ro = new ResizeObserver(() => resize());
    ro.observe(stageEl);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start);
  } else {
    start();
  }
}
