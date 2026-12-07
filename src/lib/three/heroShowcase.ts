import * as THREE from 'three';
import { HERO_WORK_ITEMS } from '@/data/work';
import { SITE_CONFIG } from '@/config/site';
import { computeTransitionBridgeBlend } from '@/lib/animations/scrollChoreography';

export interface InitHeroShowcaseOptions {
  trackEl: HTMLElement;
  stageEl: HTMLElement;
  canvasEl: HTMLCanvasElement;
  l1El: HTMLElement;
  l2El: HTMLElement;
  capEl: HTMLElement;
  glowEl: HTMLElement;
  crossEl: HTMLElement;
  locEl: HTMLElement;
  ruleEl: HTMLElement;
  heroScrollCueEl: HTMLElement;
  stageCueEl: HTMLElement;
  nameEl: HTMLElement;
  caseBtnEl: HTMLButtonElement;
  onOpenCaseStudy: (index: number) => void;
  onWebGlFallback?: () => void;
}

export interface HeroShowcaseController {
  prevStop: () => void;
  nextStop: () => void;
  scrollToProgress: (u: number) => void;
  setSelectedCard: (idx: number) => void;
  getSelectedIndex: () => number;
  getProgress: () => number;
  dispose: () => void;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

const CARD_W = 2.1;
const CARD_H = 1.32;
const GAP = 0.03;
const STEP = CARD_W + GAP;
const NX = 28;
const NY = 3;
const CARD_ASPECT = CARD_W / CARD_H;
const FOV = 35;
const GZ = 8;
const PH0 = -1.5;
const PH1 = Math.PI * 2 + 1.35;
const SAMPLES = 1200;
const SPRING_K = 95;
const SPRING_D = 18.5;
const GRID_START = 0.62;
const GRID_STAGGER = 0.036;
const GRID_DUR = 0.14;
const RIB_A = 0.14;
const RIB_B = 0.63;
const STOPS = [0, 0.35, 1];

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map,previewMap;uniform vec2 cover,previewCover,uvShift;uniform float aspect,previewReady,videoMix,radius,hover,selected,opacity;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=(1.-smoothstep(-px,px,d))*opacity;
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  float zScale=1.-hover*.055;
  vec2 prevUv=(uv-.5)*previewCover*zScale+.5+uvShift;
  vec2 vidUv=(uv-.5)*cover*zScale+.5+uvShift;
  vec3 baseCol=vec3(.93,.91,.97);
  vec3 prevCol=mix(baseCol,texture2D(previewMap,prevUv).rgb,previewReady);
  vec3 vidCol=texture2D(map,vidUv).rgb;
  vec3 c=mix(prevCol,vidCol,videoMix);
  float bw=mix(.011,.021,selected);
  float edge=smoothstep(-bw-px,-bw,d);
  float rim=clamp(edge*(.55+hover*.25+selected*.45),0.,1.);
  vec3 baseRim=mix(vec3(.78,.73,.88),vec3(.722,.549,.980),hover);
  vec3 rimCol=mix(baseRim,vec3(.533,.286,.933),selected);
  gl_FragColor=vec4(mix(c,rimCol,rim),a);
}`;

interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
  vw: number;
  vh: number;
  c: number;
  r: number;
}

interface CardRecord {
  i: number;
  title: string;
  hasVideo: boolean;
  v: HTMLVideoElement | null;
  tex: THREE.Texture;
  previewTex: THREE.Texture | null;
  geo: THREE.PlaneGeometry;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  rect: GridRect | null;
  hx: number;
  hy: number;
  htx: number;
  hty: number;
  hover: number;
  hoverT: number;
  sel: number;
  selT: number;
  enterQ: number;
  slideY: number;
  previewReady: number;
  videoReady: number;
  videoMix: number;
  videoTarget: number;
}

function setCoverUniform(vec: THREE.Vector2, w: number, h: number) {
  if (!w || !h) return;
  const va = w / h;
  vec.set(va > CARD_ASPECT ? CARD_ASPECT / va : 1, va > CARD_ASPECT ? 1 : va / CARD_ASPECT);
}

function createStudioFallbackPreview(title: string, idx: number): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 1280;
  cv.height = 720;
  const ctx = cv.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 1280, 720);
  bg.addColorStop(0, '#2a1f3d');
  bg.addColorStop(0.55, '#1d162c');
  bg.addColorStop(1, '#362354');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 720);

  const glow = ctx.createRadialGradient(640, 310, 40, 640, 340, 460);
  glow.addColorStop(0, 'rgba(184, 140, 250, .48)');
  glow.addColorStop(0.45, 'rgba(136, 73, 238, .22)');
  glow.addColorStop(1, 'rgba(36, 27, 53, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);

  ctx.strokeStyle = 'rgba(244, 241, 234, .18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 52, 1168, 616);
  ctx.beginPath();
  ctx.arc(640, 330, 175, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(184, 140, 250, .42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const orb = ctx.createRadialGradient(595, 280, 24, 640, 330, 165);
  orb.addColorStop(0, '#f4e6d8');
  orb.addColorStop(0.55, '#b88cfa');
  orb.addColorStop(1, 'rgba(54, 35, 84, .15)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(640, 330, 148, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 241, 234, .88)';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText(`0${idx + 1} / KYRON PRODUCTIONS`, 92, 108);
  ctx.font = '600 54px "Inter Tight", system-ui, sans-serif';
  ctx.fillText(title, 92, 616);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

export function initHeroShowcase(opts: InitHeroShowcaseOptions): HeroShowcaseController {
  const {
    trackEl,
    stageEl,
    canvasEl,
    l1El,
    l2El,
    capEl,
    glowEl,
    crossEl,
    locEl,
    ruleEl,
    heroScrollCueEl,
    stageCueEl,
    nameEl,
    caseBtnEl,
    onOpenCaseStudy,
    onWebGlFallback,
  } = opts;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  } catch {
    onWebGlFallback?.();
    return {
      prevStop: () => {},
      nextStop: () => {},
      scrollToProgress: (u: number) => {
        window.scrollTo({
          top: clamp(u) * Math.max(1, trackEl.offsetHeight - window.innerHeight),
          behavior: 'smooth',
        });
      },
      setSelectedCard: () => {},
      getSelectedIndex: () => -1,
      getProgress: () => 0,
      dispose: () => {},
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  let path: THREE.CatmullRomCurve3;
  let pathLength = 1;
  const pathP: THREE.Vector3[] = [];
  const pathT: THREE.Vector3[] = [];

  function buildPath() {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const ph = mix(PH0, PH1, t);
      const cs = Math.cos(ph);
      const u = 2 * t - 1;
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(
        new THREE.Vector3(
          edge * Math.sin(ph) * depth * 0.561,
          0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
          -depth,
        ),
      );
    }
    path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    pathLength = path.getLength();
    pathP.length = 0;
    pathT.length = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }
  }

  const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
    const f = clamp(s / pathLength) * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.floor(f));
    const k = f - i;
    op.lerpVectors(pathP[i], pathP[i + 1], k);
    ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
  };

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const dummyTex = new THREE.DataTexture(new Uint8Array([237, 232, 247, 255]), 1, 1);
  dummyTex.colorSpace = THREE.NoColorSpace;
  dummyTex.needsUpdate = true;

  let disposed = false;

  const cards: CardRecord[] = HERO_WORK_ITEMS.map((item, i) => {
    const hasVideo = Boolean(item.video);
    let v: HTMLVideoElement | null = null;
    let tex: THREE.Texture = dummyTex;
    if (hasVideo) {
      v = document.createElement('video');
      Object.assign(v, {
        crossOrigin: 'anonymous',
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'auto',
        src: SITE_CONFIG.r2BaseUrl + item.video,
      });
      v.setAttribute('playsinline', '');
      tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
    }

    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        map: { value: tex },
        previewMap: { value: dummyTex },
        cover: { value: new THREE.Vector2(1, 1) },
        previewCover: { value: new THREE.Vector2(1, 1) },
        uvShift: { value: new THREE.Vector2(0, 0) },
        aspect: { value: CARD_ASPECT },
        previewReady: { value: 0 },
        videoMix: { value: 0 },
        radius: { value: 0.042 },
        hover: { value: 0 },
        selected: { value: 0 },
        opacity: { value: 1 },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const rec: CardRecord = {
      i,
      title: item.title,
      hasVideo,
      v,
      tex,
      previewTex: null,
      geo,
      mat,
      mesh,
      rect: null,
      hx: 0,
      hy: 0,
      htx: 0,
      hty: 0,
      hover: 0,
      hoverT: 0,
      sel: 0,
      selT: 0,
      enterQ: 0,
      slideY: 0,
      previewReady: 0,
      videoReady: 0,
      videoMix: 0,
      videoTarget: 0,
    };

    const applyFallbackPreview = () => {
      if (disposed) return;
      const fb = createStudioFallbackPreview(item.title, i);
      rec.previewTex = fb;
      mat.uniforms.previewMap.value = fb;
      setCoverUniform(mat.uniforms.previewCover.value as THREE.Vector2, 1280, 720);
      mat.uniforms.previewReady.value = 1;
      rec.previewReady = 1;
    };

    if (item.preview) {
      texLoader.load(
        item.preview,
        ptex => {
          if (disposed) {
            ptex.dispose();
            return;
          }
          ptex.colorSpace = THREE.NoColorSpace;
          ptex.minFilter = THREE.LinearFilter;
          ptex.magFilter = THREE.LinearFilter;
          ptex.generateMipmaps = false;
          rec.previewTex = ptex;
          mat.uniforms.previewMap.value = ptex;
          const img = ptex.image as { width?: number; height?: number } | undefined;
          setCoverUniform(mat.uniforms.previewCover.value as THREE.Vector2, img?.width || 1280, img?.height || 720);
          mat.uniforms.previewReady.value = 1;
          rec.previewReady = 1;
        },
        undefined,
        applyFallbackPreview,
      );
    } else {
      applyFallbackPreview();
    }

    if (v) {
      v.addEventListener('loadeddata', () => {
        if (disposed) return;
        setCoverUniform(mat.uniforms.cover.value as THREE.Vector2, v.videoWidth, v.videoHeight);
        rec.videoReady = 1;
        rec.videoTarget = 1;
      });
      v.addEventListener('error', () => {
        rec.videoReady = 0;
        rec.videoTarget = 0;
      });
    }

    return rec;
  });

  let W = 1;
  let H = 1;
  let asp = 1;
  let cols = 3;
  let rows = 2;
  let tanH = 0.3153;

  function resize() {
    if (!renderer || disposed) return;
    W = window.innerWidth;
    H = Math.max(1, window.innerHeight);
    asp = W / H;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan((camera.fov * Math.PI) / 360);
    cols = asp < 0.9 ? 2 : 3;
    rows = asp < 0.9 ? 3 : 2;
  }

  resize();
  buildPath();

  function grid(i: number): GridRect {
    const vh = 2 * GZ * tanH;
    const vw = vh * asp;
    const gw = vw * (cols === 3 ? 0.74 : 0.88);
    const gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols;
    const ch = cw / (CARD_W / CARD_H);
    const gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      x: -gw / 2 + cw / 2 + c * (cw + gap),
      y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
      w: cw,
      h: ch,
      vw,
      vh,
      c,
      r,
    };
  }

  let target = 0;
  let p = 0;
  let vel = 0;
  let lastTime = performance.now();

  const readScroll = () => {
    const spanPx = Math.max(1, trackEl.offsetHeight - window.innerHeight);
    target = clamp(window.scrollY / spanPx);
  };
  readScroll();

  const op = new THREE.Vector3();
  const ot = new THREE.Vector3();
  const up = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  const vp = new THREE.Vector3();

  function poseRibbon(c: CardRecord, head: number) {
    const pos = c.geo.attributes.position as THREE.BufferAttribute;
    const centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++) {
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix;
        const lu = ix / NX - 0.5;
        const lv = 0.5 - iy / NY;
        at(centre + lu * CARD_W, op, ot);
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
        vp.copy(op).addScaledVector(up, lv * CARD_H);
        pos.setXYZ(k, vp.x, vp.y, vp.z);
      }
    }
    pos.needsUpdate = true;
  }

  function poseGrid(c: CardRecord, q: number) {
    const g = grid(c.i);
    const pos = c.geo.attributes.position as THREE.BufferAttribute;
    const inv = 1 - q;
    const slideY = -g.h * 0.42 * inv;
    const slideZ = -0.55 * inv;
    const sc = mix(0.94, 1, q);
    const hMix = q * q;
    const ry = c.hx * 0.11 * hMix;
    const rx = -c.hy * 0.11 * hMix + inv * 0.08;
    const lift = (c.hover * 0.18 + c.sel * 0.09) * hMix;
    const cry = Math.cos(ry);
    const sry = Math.sin(ry);
    const crx = Math.cos(rx);
    const srx = Math.sin(rx);

    for (let iy = 0; iy <= NY; iy++) {
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix;
        const x = (ix / NX - 0.5) * g.w * sc;
        const y = (0.5 - iy / NY) * g.h * sc;
        const y1 = y * crx;
        const z1 = y * srx;
        const x2 = x * cry + z1 * sry;
        const z2 = -x * sry + z1 * cry;
        pos.setXYZ(k, g.x + x2, g.y + slideY + y1, -GZ + lift + slideZ + z2);
      }
    }
    pos.needsUpdate = true;
    c.rect = g;
    c.enterQ = q;
    c.slideY = slideY;
  }

  function renderScene() {
    if (!renderer || disposed) return;
    const pp = p;
    const rise = 1 - out(span(pp, 0, 0.12));
    const run1 = mix(-50, 76, span(pp, 0, 0.58));
    const run2 = mix(50, -98, span(pp, 0, 0.58));
    l1El.style.transform = `translate3d(${run1}vw,${rise * 34}vh,0)`;
    l2El.style.transform = `translate3d(${run2}vw,${rise * 34}vh,0)`;

    const capA = 1 - span(pp, 0.52, 0.57);
    capEl.style.opacity = String(capA);
    capEl.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;

    const intro = 1 - span(pp, 0, 0.05);
    crossEl.style.opacity = String(intro);
    glowEl.style.opacity = String(intro);
    locEl.style.opacity = String(intro);
    heroScrollCueEl.style.opacity = String(intro);

    const bridge = computeTransitionBridgeBlend(pp);
    stageCueEl.style.opacity = String(bridge.cueOpacity);
    stageCueEl.style.transform = `translate3d(0,${bridge.cueLiftPx}px,0)`;
    stageCueEl.style.pointerEvents = bridge.cueOpacity > 0.15 ? 'auto' : 'none';

    ruleEl.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
    ruleEl.style.top = '50%';

    const pr = span(pp, RIB_A, RIB_B);
    const head = mix(0, pathLength + cards.length * STEP, pr);
    for (const c of cards) {
      const s = head - c.i * STEP;
      const end = pathLength - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W;
        c.rect = null;
        c.enterQ = 0;
        c.slideY = 0;
        c.mat.uniforms.opacity.value = 1;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        const exitP = mix(RIB_A, RIB_B, (end + c.i * STEP) / (pathLength + cards.length * STEP));
        const startP = Math.max(exitP, GRID_START + c.i * GRID_STAGGER);
        const raw = span(pp, startP, startP + GRID_DUR);
        const q = out(raw);
        const alpha = ease(clamp(raw / 0.75));
        c.mat.uniforms.opacity.value = alpha;
        c.mesh.visible = raw > 0.001;
        if (c.mesh.visible) {
          poseGrid(c, q);
        } else {
          c.rect = null;
          c.enterQ = 0;
          c.slideY = 0;
        }
      } else {
        c.mesh.visible = false;
        c.rect = null;
        c.enterQ = 0;
        c.slideY = 0;
        c.mat.uniforms.opacity.value = 0;
      }
    }
    renderer.render(scene, camera);
  }

  let selectedIndex = -1;
  let hoveredIndex = -1;

  function setSelectedCard(idx: number) {
    selectedIndex = idx;
    for (const c of cards) {
      c.selT = c.i === selectedIndex ? 1 : 0;
    }
  }

  function hitTestGrid(clientX: number, clientY: number) {
    if (p <= 0.86) return null;
    const nx = clientX / W - 0.5;
    const ny = 0.5 - clientY / H;
    for (const c of cards) {
      const g = c.rect;
      if (!g) continue;
      const x = nx * g.vw;
      const y = ny * g.vh;
      if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
        return {
          c,
          lx: clamp((x - g.x) / (g.w * 0.5), -1, 1),
          ly: clamp((y - g.y) / (g.h * 0.5), -1, 1),
        };
      }
    }
    return null;
  }

  function syncCaseButton(hitCard: CardRecord | null) {
    const show = p > 0.86 && hitCard && hitCard.i === selectedIndex && hitCard.rect;
    if (!show || !hitCard?.rect) {
      caseBtnEl.hidden = true;
      caseBtnEl.style.opacity = '0';
      caseBtnEl.style.pointerEvents = 'none';
      return;
    }
    const g = hitCard.rect;
    const sx = clamp((0.5 + g.x / g.vw) * W, 76, W - 76);
    const sy = clamp((0.5 - (g.y - g.h * 0.24) / g.vh) * H, 56, H - 56);
    caseBtnEl.hidden = false;
    caseBtnEl.style.opacity = '1';
    caseBtnEl.style.pointerEvents = 'auto';
    caseBtnEl.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-50%)`;
  }

  function updateHoverState(clientX: number, clientY: number, targetEl: EventTarget | null) {
    const res = hitTestGrid(clientX, clientY);
    const hit = res ? res.c : null;
    hoveredIndex = hit ? hit.i : -1;
    stageEl.style.cursor = hit ? 'pointer' : '';
    for (const c of cards) {
      if (c === hit && res) {
        c.htx = res.lx;
        c.hty = res.ly;
        c.hoverT = 1;
      } else {
        c.htx = 0;
        c.hty = 0;
        c.hoverT = 0;
      }
    }
    const targetNode = targetEl instanceof Node ? targetEl : null;
    const onCaseBtn = targetEl === caseBtnEl || Boolean(targetNode && caseBtnEl.contains(targetNode));
    nameEl.style.opacity = hit && !onCaseBtn ? '1' : '0';
    if (hit && !onCaseBtn) {
      nameEl.textContent = hit.i === selectedIndex ? `${hit.title} · SELECTED` : hit.title;
      nameEl.style.transform = `translate(${clientX + 14}px,${clientY + 16}px)`;
    }
    syncCaseButton(hit);
  }

  function clearHover() {
    hoveredIndex = -1;
    stageEl.style.cursor = '';
    for (const c of cards) {
      c.htx = 0;
      c.hty = 0;
      c.hoverT = 0;
    }
    nameEl.style.opacity = '0';
    syncCaseButton(null);
  }

  const onPointerMove = (e: PointerEvent) => updateHoverState(e.clientX, e.clientY, e.target);
  const onPointerLeave = () => clearHover();
  const onStageClick = (e: MouseEvent) => {
    const el = e.target as HTMLElement | null;
    if (el?.closest('button, a, #drawer')) return;
    if (p <= 0.86) return;
    const res = hitTestGrid(e.clientX, e.clientY);
    if (res) {
      setSelectedCard(selectedIndex === res.c.i ? -1 : res.c.i);
      updateHoverState(e.clientX, e.clientY, e.target);
    } else if (selectedIndex !== -1) {
      setSelectedCard(-1);
      updateHoverState(e.clientX, e.clientY, e.target);
    }
  };

  const onCaseBtnClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex >= 0) onOpenCaseStudy(selectedIndex);
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };

  stageEl.addEventListener('pointermove', onPointerMove);
  stageEl.addEventListener('pointerleave', onPointerLeave);
  stageEl.addEventListener('click', onStageClick);
  caseBtnEl.addEventListener('click', onCaseBtnClick);
  canvasEl.addEventListener('webglcontextlost', onContextLost);
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', readScroll, { passive: true });

  (window as unknown as Record<string, unknown>).__getGridEntranceState = () => ({
    p,
    cards: cards.slice(0, cols * rows).map(c => ({
      i: c.i,
      title: c.title,
      visible: c.mesh.visible,
      q: Number(c.enterQ.toFixed(3)),
      opacity: Number((c.mat.uniforms.opacity.value as number).toFixed(3)),
      slideY: Number(c.slideY.toFixed(3)),
      hasVideo: c.hasVideo,
      previewReady: c.previewReady,
      videoReady: c.videoReady,
      videoMix: Number(c.videoMix.toFixed(3)),
    })),
  });

  let rafId = 0;

  function loop(now = performance.now()) {
    if (disposed) return;
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
    lastTime = now;

    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      vel += ((target - p) * SPRING_K - vel * SPRING_D) * h;
      p += vel * h;
      if (p < 0) {
        p = 0;
        vel = 0;
      } else if (p > 1) {
        p = 1;
        vel = 0;
      }
    }
    if (Math.abs(target - p) < 0.00005 && Math.abs(vel) < 0.0005) {
      p = target;
      vel = 0;
    }
    if (p <= 0.86) {
      clearHover();
      if (selectedIndex !== -1) setSelectedCard(-1);
    }

    const inTrackViewport = window.scrollY < trackEl.offsetHeight + 40;
    const hk = 1 - Math.exp(-10 * dt);
    const vk = 1 - Math.exp(-8 * dt);

    for (const c of cards) {
      c.hx += (c.htx - c.hx) * hk;
      c.hy += (c.hty - c.hy) * hk;
      c.hover += (c.hoverT - c.hover) * hk;
      c.sel += (c.selT - c.sel) * hk;
      c.videoMix += (c.videoTarget - c.videoMix) * vk;
      c.mat.uniforms.hover.value = c.hover;
      c.mat.uniforms.selected.value = c.sel;
      c.mat.uniforms.videoMix.value = c.videoMix;
      (c.mat.uniforms.uvShift.value as THREE.Vector2).set(-c.hx * 0.022, -c.hy * 0.022);
      if (c.v) {
        if (inTrackViewport && c.mesh.visible && c.v.paused) {
          c.v.play().catch(() => {});
        } else if ((!inTrackViewport || !c.mesh.visible) && !c.v.paused) {
          c.v.pause();
        }
      }
    }

    if (inTrackViewport) {
      renderScene();
      if (p > 0.86 && hoveredIndex !== -1 && hoveredIndex === selectedIndex) {
        syncCaseButton(cards[selectedIndex]);
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  const scrollToProgress = (u: number) => {
    window.scrollTo({
      top: clamp(u) * Math.max(1, trackEl.offsetHeight - window.innerHeight),
      behavior: 'smooth',
    });
  };

  return {
    prevStop: () => {
      const prev = [...STOPS].reverse().find(s => s < target - 0.04) ?? 0;
      scrollToProgress(prev);
    },
    nextStop: () => {
      const next = STOPS.find(s => s > target + 0.04) ?? 1;
      scrollToProgress(next);
    },
    scrollToProgress,
    setSelectedCard,
    getSelectedIndex: () => selectedIndex,
    getProgress: () => p,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('click', onStageClick);
      caseBtnEl.removeEventListener('click', onCaseBtnClick);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      cards.forEach(c => {
        if (c.v) {
          c.v.pause();
          c.v.removeAttribute('src');
          c.v.load();
        }
        if (c.tex !== dummyTex) c.tex.dispose();
        c.previewTex?.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      dummyTex.dispose();
      renderer?.dispose();
    },
  };
}
