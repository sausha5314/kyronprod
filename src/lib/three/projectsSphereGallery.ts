import {
  SPHERE_GALLERY_ITEMS,
  SPHERE_COUNT,
  SPHERE_VIDEO_ASPECT,
  getSphereVideoUrl,
  getSphereFallbackPoster,
  computeFibonacciSpherePoint,
  computeSphereMetrics,
  shouldPauseSphereVideo,
  createInitialSphereGalleryState,
  nextSphereGalleryState,
  type SphereGalleryState,
  type GalleryViewMode,
  type SphereMediaItem,
} from '@/data/sphereGalleryData';

interface GsapLike {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  to: (...args: any[]) => unknown;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fromTo: (...args: any[]) => unknown;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  killTweensOf: (...args: any[]) => unknown;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  quickTo: (target: any, prop: string, vars?: Record<string, any>) => (v: number) => void;
}

export interface SphereGalleryOptions {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  THREE: any;
  theaterEl: HTMLElement;
  canvasWrapEl: HTMLElement;
  captionTitleEl: HTMLElement;
  captionCatEl: HTMLElement;
  hintEl: HTMLElement;
  cursorLabelEl: HTMLElement;
  overviewEl: HTMLElement;
  overviewTitleEl: HTMLElement;
  overviewMetaEl: HTMLElement;
  overviewDescEl: HTMLElement;
  overviewCloseBtn: HTMLElement;
  zoomActionsEl: HTMLElement;
  zoomOverviewBtn: HTMLElement;
  zoomCollapseBtn: HTMLElement;
  indexGridEl: HTMLElement;
  indexViewBubbleEl: HTMLElement;
  lightboxEl: HTMLElement;
  lightboxVideoEl: HTMLVideoElement;
  lightboxTitleEl: HTMLElement;
  lightboxMetaEl: HTMLElement;
  lightboxDescEl: HTMLElement;
  lightboxCloseBtn: HTMLElement;
  dockEl: HTMLElement;
  dockMenuPanelEl: HTMLElement;
  dockMenuBtnEl: HTMLElement;
  viewPanels: Record<GalleryViewMode, HTMLElement>;
  gsap: GsapLike;
  reducedMotion: boolean;
  onRequestProject?: (title: string) => void;
}

interface PlaneRecord {
  index: number;
  item: SphereMediaItem;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mesh: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  baseDir: any;
  baseRadius: number;
  video: HTMLVideoElement | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  videoTex: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  placeholderTex: any;
  hasVideoFrame: boolean;
  playing: boolean;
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

function getCanvasFontFamilies() {
  const cs = getComputedStyle(document.documentElement);
  const mono = cs.getPropertyValue('--font-ibm-plex-mono').trim() || '"IBM Plex Mono", monospace';
  const sans = cs.getPropertyValue('--font-inter-tight').trim() || '"Inter Tight", system-ui, sans-serif';
  const serif = cs.getPropertyValue('--font-playfair-display').trim() || '"Playfair Display", Georgia, serif';
  return { mono, sans, serif };
}

function paintCardCanvas(
  c: HTMLCanvasElement,
  item: SphereMediaItem,
  posterImg?: HTMLImageElement | null,
) {
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const fonts = getCanvasFontFamilies();
  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.58, '#f6f2fc');
  grad.addColorStop(1, '#ece5fb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  if (posterImg && posterImg.complete && posterImg.naturalWidth > 0) {
    const scale = Math.max(c.width / posterImg.naturalWidth, c.height / posterImg.naturalHeight);
    const dw = posterImg.naturalWidth * scale;
    const dh = posterImg.naturalHeight * scale;
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.drawImage(posterImg, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    ctx.restore();

    const scrim = ctx.createLinearGradient(0, 0, 0, c.height);
    scrim.addColorStop(0, 'rgba(20, 14, 34, 0.36)');
    scrim.addColorStop(0.42, 'rgba(20, 14, 34, 0.14)');
    scrim.addColorStop(1, 'rgba(18, 12, 30, 0.84)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, c.width, c.height);
  } else {
    const glow = ctx.createRadialGradient(
      c.width * 0.78,
      c.height * 0.22,
      12,
      c.width * 0.78,
      c.height * 0.22,
      230,
    );
    glow.addColorStop(0, `${item.accentHex}30`);
    glow.addColorStop(1, 'rgba(245,243,250,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, c.width, c.height);
  }

  const hasImg = Boolean(posterImg && posterImg.complete && posterImg.naturalWidth > 0);
  ctx.strokeStyle = hasImg ? 'rgba(255,255,255,0.22)' : 'rgba(36,27,53,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);

  ctx.fillStyle = hasImg ? 'rgba(255,255,255,0.88)' : 'rgba(136,73,238,0.12)';
  ctx.fillRect(22, 22, 160, 30);
  ctx.fillStyle = '#241b35';
  ctx.font = `500 13px ${fonts.mono}`;
  ctx.fillText(`${item.index}  ${item.category.toUpperCase()}`, 32, 42);

  // Play emblem top-right
  ctx.save();
  ctx.beginPath();
  ctx.arc(c.width - 38, 37, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(136,73,238,0.88)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(c.width - 42, 31);
  ctx.lineTo(c.width - 32, 37);
  ctx.lineTo(c.width - 42, 43);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = hasImg ? '#ffffff' : '#241b35';
  ctx.font = `600 32px ${fonts.sans}`;
  ctx.fillText(item.title, 24, c.height - 46);

  ctx.fillStyle = hasImg ? 'rgba(255,255,255,0.82)' : '#6b5e85';
  ctx.font = `italic 400 18px ${fonts.serif}`;
  ctx.fillText(`${item.category}, ${item.year}`, 24, c.height - 22);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createPlaceholderTexture(THREE: any, item: SphereMediaItem, index: number) {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 270;
  paintCardCanvas(c, item, null);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    paintCardCanvas(c, item, img);
    tex.needsUpdate = true;
  };
  img.src = getSphereFallbackPoster(index);

  return tex;
}

export function initProjectsSphereGallery(opts: SphereGalleryOptions) {
  const {
    THREE,
    theaterEl,
    canvasWrapEl,
    captionTitleEl,
    captionCatEl,
    hintEl,
    cursorLabelEl,
    overviewEl,
    overviewTitleEl,
    overviewMetaEl,
    overviewDescEl,
    overviewCloseBtn,
    zoomActionsEl,
    zoomOverviewBtn,
    zoomCollapseBtn,
    indexGridEl,
    indexViewBubbleEl,
    lightboxEl,
    lightboxVideoEl,
    lightboxTitleEl,
    lightboxMetaEl,
    lightboxDescEl,
    lightboxCloseBtn,
    dockEl,
    dockMenuPanelEl,
    dockMenuBtnEl,
    viewPanels,
    gsap,
    reducedMotion,
  } = opts;

  const isSoftwareGl = detectSoftwareGl();
  let state: SphereGalleryState = createInitialSphereGalleryState();
  let isVisible = false;
  let isOccluded = false;
  let frameId = 0;
  let loopRunning = false;
  let hasInteracted = false;
  let videosInitialized = false;
  let lastCullMs = 0;
  let disposed = false;
  const videoTimers: number[] = [];

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 12);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let renderer: any = null;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xf5f3fa, 0);
    renderer.domElement.className = 'kp-sphere-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D video sphere gallery');
    canvasWrapEl.innerHTML = '';
    canvasWrapEl.appendChild(renderer.domElement);
  } catch {
    renderer = null;
  }

  const sphereGroup = new THREE.Group();
  scene.add(sphereGroup);

  const sharedGeo = new THREE.PlaneGeometry(1, 1);
  const sphereItems = SPHERE_GALLERY_ITEMS.slice(0, SPHERE_COUNT);

  let metrics = computeSphereMetrics(
    canvasWrapEl.clientWidth || 1180,
    canvasWrapEl.clientHeight || 660,
  );

  const _invGroupQuat = new THREE.Quaternion();
  const _qYaw = new THREE.Quaternion();
  const _qPitch = new THREE.Quaternion();
  const _qIdle = new THREE.Quaternion();
  const _worldPos = new THREE.Vector3();
  const _targetWorldPos = new THREE.Vector3();
  const _localTarget = new THREE.Vector3();
  const _axisY = new THREE.Vector3(0, 1, 0);
  const _axisX = new THREE.Vector3(1, 0, 0);
  const _idleAxis = new THREE.Vector3(
    Math.sin((23 * Math.PI) / 180),
    Math.cos((23 * Math.PI) / 180),
    0,
  ).normalize();
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  let pointerInside = false;
  let pointerClientX = 0;
  let pointerClientY = 0;
  let pointerNeedsRaycast = false;
  let hoveredIdx = -1;

  const spin = {
    velX: 0,
    velY: 0,
    rawX: 0,
    rawY: 0,
    smoothX: 0,
    smoothY: 0,
  };
  const anim = {
    expand: 0,
    overview: 0,
  };
  let lastZoomedIndex: number | null = null;

  const planes: PlaneRecord[] = sphereItems.map((item, i) => {
    const unitPt = computeFibonacciSpherePoint(i, SPHERE_COUNT, 1);
    const baseDir = new THREE.Vector3(unitPt.x, unitPt.y, unitPt.z);
    const placeholderTex = createPlaceholderTexture(THREE, item, i);
    const mat = new THREE.MeshBasicMaterial({
      map: placeholderTex,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(sharedGeo, mat);
    mesh.userData.planeIndex = i;
    sphereGroup.add(mesh);

    return {
      index: i,
      item,
      mesh,
      baseDir,
      baseRadius: metrics.radiusPx * metrics.pxToWorld,
      video: null,
      videoTex: null,
      placeholderTex,
      hasVideoFrame: false,
      playing: false,
    };
  });

  const planeMeshes = planes.map(p => p.mesh);

  function initSphereVideos() {
    if (videosInitialized || disposed) return;
    videosInitialized = true;
    planes.forEach((rec, idx) => {
      const tid = window.setTimeout(() => {
        if (disposed || rec.video) return;
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.setAttribute('playsinline', '');
        vid.setAttribute('webkit-playsinline', '');
        vid.preload = 'metadata';
        vid.src = getSphereVideoUrl(rec.item.path);

        const onReady = () => {
          if (disposed || rec.hasVideoFrame) return;
          if (vid.readyState < 2) return;
          rec.hasVideoFrame = true;
          const vtex = new THREE.VideoTexture(vid);
          vtex.colorSpace = THREE.SRGBColorSpace;
          vtex.minFilter = THREE.LinearFilter;
          vtex.magFilter = THREE.LinearFilter;
          vtex.generateMipmaps = false;
          vtex.repeat.set(1, 1);
          vtex.offset.set(0, 0);
          rec.videoTex = vtex;
          rec.mesh.material.map = vtex;
          rec.mesh.material.needsUpdate = true;
          if (isVisible && !isOccluded && state.view === 'sphere') {
            vid.play().then(() => { rec.playing = true; }).catch(() => {});
          }
        };

        vid.addEventListener('loadeddata', onReady, { once: true });
        vid.addEventListener('canplay', onReady, { once: true });
        rec.video = vid;
      }, 120 + idx * 55);
      videoTimers.push(tid);
    });
  }

  function resizeSphere() {
    if (!renderer || disposed) return;
    const w = Math.max(280, canvasWrapEl.clientWidth || theaterEl.clientWidth || 1180);
    const h = Math.max(420, canvasWrapEl.clientHeight || 640);
    metrics = computeSphereMetrics(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const worldRadius = metrics.radiusPx * metrics.pxToWorld;
    planes.forEach(rec => {
      rec.baseRadius = worldRadius;
    });
    theaterEl.classList.toggle('kp-compact-stage', metrics.hideSideLabels);
  }

  const moveCursorX = gsap.quickTo(cursorLabelEl, 'x', { duration: 0.45, ease: 'power3.out' });
  const moveCursorY = gsap.quickTo(cursorLabelEl, 'y', { duration: 0.45, ease: 'power3.out' });
  let cursorLabelVisible = false;

  function setCursorLabel(show: boolean, label?: string) {
    if (label) cursorLabelEl.textContent = label;
    if (cursorLabelVisible === show) return;
    cursorLabelVisible = show;
    cursorLabelEl.classList.toggle('visible', show);
  }

  function updateCaption(idx: number) {
    if (idx < 0 || idx >= planes.length) {
      captionTitleEl.textContent = '';
      captionCatEl.textContent = '';
      return;
    }
    const item = planes[idx].item;
    captionTitleEl.textContent = item.title;
    captionCatEl.textContent = `${item.category} · ${item.year}`;
    if (!reducedMotion) {
      gsap.fromTo(
        [captionTitleEl, captionCatEl],
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.48, stagger: 0.04, ease: 'expo.out', overwrite: 'auto' },
      );
    }
  }

  function pauseAllSphereVideos() {
    planes.forEach(rec => {
      if (rec.video && rec.playing) {
        rec.video.pause();
        rec.playing = false;
      }
    });
  }

  const indexTileLoaders: Array<() => void> = [];
  let indexLazyObserver: IntersectionObserver | null = null;

  function primeVisibleIndexTiles() {
    for (let i = 0; i < Math.min(9, indexTileLoaders.length); i++) {
      indexTileLoaders[i]();
    }
  }

  function syncUiFromState(prev: SphereGalleryState, next: SphereGalleryState) {
    const viewKeys: GalleryViewMode[] = ['sphere', 'index', 'reels'];
    viewKeys.forEach(key => {
      const panel = viewPanels[key];
      if (!panel) return;
      const active = next.view === key;
      panel.classList.toggle('active', active);
      panel.setAttribute('aria-hidden', String(!active));
    });

    dockEl.querySelectorAll<HTMLButtonElement>('[data-gallery-tab]').forEach(btn => {
      const isAct = btn.dataset.galleryTab === next.view;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    dockMenuBtnEl.classList.toggle('open', next.dockMenuOpen);
    dockMenuBtnEl.setAttribute('aria-expanded', String(next.dockMenuOpen));
    dockMenuPanelEl.classList.toggle('open', next.dockMenuOpen);
    dockMenuPanelEl.setAttribute('aria-hidden', String(!next.dockMenuOpen));

    if (prev.zoomedIndex !== next.zoomedIndex) {
      if (next.zoomedIndex !== null) {
        lastZoomedIndex = next.zoomedIndex;
        const rec = planes[next.zoomedIndex];
        if (rec?.video) {
          rec.video.play().then(() => { rec.playing = true; }).catch(() => {});
        }
        updateCaption(next.zoomedIndex);
        hintEl.classList.add('hidden');
        zoomActionsEl.classList.add('visible');
        zoomActionsEl.setAttribute('aria-hidden', 'false');
        if (reducedMotion) {
          anim.expand = 1;
        } else {
          gsap.to(anim, { expand: 1, duration: 0.8, ease: 'power4.out', overwrite: 'auto' });
        }
      } else {
        setCursorLabel(false);
        zoomActionsEl.classList.remove('visible');
        zoomActionsEl.setAttribute('aria-hidden', 'true');
        if (!hasInteracted) hintEl.classList.remove('hidden');
        if (reducedMotion) {
          anim.expand = 0;
          lastZoomedIndex = null;
        } else {
          gsap.to(anim, {
            expand: 0,
            duration: 0.72,
            ease: 'power4.out',
            overwrite: 'auto',
            onComplete: () => {
              if (state.zoomedIndex === null) lastZoomedIndex = null;
            },
          });
        }
      }
    }

    if (prev.overviewOpen !== next.overviewOpen || (next.overviewOpen && prev.zoomedIndex !== next.zoomedIndex)) {
      if (next.overviewOpen && next.zoomedIndex !== null) {
        const item = planes[next.zoomedIndex].item;
        overviewTitleEl.textContent = item.title;
        overviewMetaEl.textContent = `${item.category}, ${item.year}`;
        overviewDescEl.textContent = item.description;
        overviewEl.classList.add('open');
        overviewEl.setAttribute('aria-hidden', 'false');
        zoomOverviewBtn.textContent = 'Hide Overview';
        setCursorLabel(cursorLabelVisible, 'Close');
        if (reducedMotion) {
          anim.overview = 1;
          overviewEl.style.opacity = '';
          overviewEl.style.transform = '';
        } else {
          gsap.to(anim, { overview: 1, duration: 0.72, ease: 'power4.out', overwrite: 'auto' });
          gsap.fromTo(
            overviewEl,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, delay: 0.08, ease: 'expo.out', overwrite: 'auto' },
          );
        }
      } else {
        gsap.killTweensOf(overviewEl);
        overviewEl.classList.remove('open');
        overviewEl.setAttribute('aria-hidden', 'true');
        overviewEl.style.opacity = '';
        overviewEl.style.transform = '';
        zoomOverviewBtn.textContent = 'Overview';
        setCursorLabel(cursorLabelVisible, 'Overview');
        if (reducedMotion) {
          anim.overview = 0;
        } else {
          gsap.to(anim, { overview: 0, duration: 0.55, ease: 'power4.out', overwrite: 'auto' });
        }
      }
    }

    if (prev.lightboxIndex !== next.lightboxIndex) {
      if (next.lightboxIndex !== null) {
        const item = SPHERE_GALLERY_ITEMS[next.lightboxIndex];
        lightboxTitleEl.textContent = item.title;
        lightboxMetaEl.textContent = `${item.category}, ${item.year}`;
        lightboxDescEl.textContent = item.description;
        lightboxVideoEl.src = getSphereVideoUrl(item.path);
        lightboxVideoEl.play().catch(() => {});
        lightboxEl.classList.add('open');
        lightboxEl.setAttribute('aria-hidden', 'false');
        document.body.classList.add('kp-lightbox-open');
        requestAnimationFrame(() => lightboxCloseBtn.focus({ preventScroll: true }));
      } else {
        lightboxEl.classList.remove('open');
        lightboxEl.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('kp-lightbox-open');
        lightboxVideoEl.pause();
        lightboxVideoEl.removeAttribute('src');
        lightboxVideoEl.load();
      }
    }

    if (next.view === 'sphere' && isVisible && !isOccluded) {
      resizeSphere();
      startLoop();
    } else if (next.view !== 'sphere') {
      gsap.killTweensOf(anim);
      anim.expand = 0;
      anim.overview = 0;
      lastZoomedIndex = null;
      pauseAllSphereVideos();
      stopLoop();
      if (next.view === 'index') {
        primeVisibleIndexTiles();
      }
    }
  }

  function dispatch(action: Parameters<typeof nextSphereGalleryState>[1]) {
    const prev = state;
    const next = nextSphereGalleryState(prev, action);
    state = next;
    syncUiFromState(prev, next);
  }

  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let dragTotalPath = 0;

  const canvasEl = renderer ? (renderer.domElement as HTMLCanvasElement) : null;

  const onCanvasPointerDown = (e: PointerEvent) => {
    if (state.view !== 'sphere') return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    dragTotalPath = 0;
    canvasEl?.setPointerCapture?.(e.pointerId);
    if (canvasEl) canvasEl.style.cursor = 'grabbing';
  };

  const onCanvasPointerMove = (e: PointerEvent) => {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    pointerClientX = e.clientX - rect.left;
    pointerClientY = e.clientY - rect.top;
    pointerNdc.x = (pointerClientX / Math.max(1, rect.width)) * 2 - 1;
    pointerNdc.y = -(pointerClientY / Math.max(1, rect.height)) * 2 + 1;
    pointerInside = true;
    pointerNeedsRaycast = true;

    if (state.zoomedIndex !== null) {
      moveCursorX(pointerClientX + 14);
      moveCursorY(pointerClientY + 14);
    }

    if (dragging) {
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      dragTotalPath += Math.hypot(dx, dy);

      if (state.zoomedIndex === null && dragTotalPath > 4) {
        hasInteracted = true;
        hintEl.classList.add('hidden');
        spin.velX += dx * 0.001;
        spin.velY += dy * 0.001;
      }
    }
  };

  const onCanvasPointerUp = (e: PointerEvent) => {
    if (!dragging || !canvasEl) return;
    dragging = false;
    canvasEl.releasePointerCapture?.(e.pointerId);
    const moved = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);

    if (moved < 6 && dragTotalPath < 10) {
      const rect = canvasEl.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(planeMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.planeIndex as number;
        hasInteracted = true;
        dispatch({ type: 'click-plane', index: hitIdx });
      } else if (state.zoomedIndex !== null) {
        dispatch({ type: 'collapse-zoom' });
      }
    }
    canvasEl.style.cursor = 'grab';
  };

  const onCanvasPointerLeave = () => {
    pointerInside = false;
    dragging = false;
    hoveredIdx = -1;
    setCursorLabel(false);
    if (state.zoomedIndex === null) updateCaption(-1);
  };

  const onCanvasWheel = (e: WheelEvent) => {
    if (state.view !== 'sphere' || state.zoomedIndex !== null) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX > absY * 1.15 || e.shiftKey) {
      e.preventDefault();
      hasInteracted = true;
      hintEl.classList.add('hidden');
      const delta = absX > absY ? e.deltaX : e.deltaY;
      spin.velX += delta * 0.00022;
    }
  };

  if (canvasEl) {
    canvasEl.addEventListener('pointerdown', onCanvasPointerDown);
    canvasEl.addEventListener('pointermove', onCanvasPointerMove);
    canvasEl.addEventListener('pointerup', onCanvasPointerUp);
    canvasEl.addEventListener('pointerleave', onCanvasPointerLeave);
    canvasEl.addEventListener('wheel', onCanvasWheel, { passive: false });
  }

  const moveBubbleX = gsap.quickTo(indexViewBubbleEl, 'x', { duration: 0.45, ease: 'power3.out' });
  const moveBubbleY = gsap.quickTo(indexViewBubbleEl, 'y', { duration: 0.45, ease: 'power3.out' });

  function loadIndexTileFrame(tile: HTMLElement, vid: HTMLVideoElement, path: string) {
    if (tile.dataset.loaded === '1') return;
    tile.dataset.loaded = '1';
    vid.preload = 'metadata';
    vid.src = `${getSphereVideoUrl(path)}#t=0.35`;
    const markReady = () => tile.classList.add('ready');
    vid.addEventListener('loadeddata', markReady, { once: true });
    vid.addEventListener('canplay', markReady, { once: true });
  }

  function buildIndexGrid() {
    indexGridEl.innerHTML = '';
    indexTileLoaders.length = 0;
    if (indexLazyObserver) indexLazyObserver.disconnect();

    indexLazyObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const tile = entry.target as HTMLElement;
          const idx = Number(tile.dataset.itemIdx);
          if (Number.isInteger(idx) && indexTileLoaders[idx]) {
            indexTileLoaders[idx]();
          }
          indexLazyObserver?.unobserve(tile);
        });
      },
      { root: viewPanels.index, rootMargin: '160px 0px', threshold: 0.01 },
    );

    SPHERE_GALLERY_ITEMS.forEach((item, idx) => {
      const tile = document.createElement('article');
      tile.className = 'kp-idx-tile';
      tile.dataset.itemIdx = String(idx);

      const media = document.createElement('button');
      media.type = 'button';
      media.className = 'kp-idx-media';
      media.setAttribute('aria-label', `Watch ${item.title} (${item.category}, ${item.year})`);

      const skel = document.createElement('div');
      skel.className = 'kp-idx-skel';
      const poster = document.createElement('img');
      poster.className = 'kp-idx-poster';
      poster.src = getSphereFallbackPoster(idx);
      poster.alt = '';
      poster.loading = 'lazy';
      poster.decoding = 'async';
      poster.setAttribute('aria-hidden', 'true');
      const skelTitle = document.createElement('span');
      skelTitle.className = 'kp-idx-skel-title';
      skelTitle.textContent = item.title;
      const playBadge = document.createElement('span');
      playBadge.className = 'kp-idx-play-badge';
      playBadge.setAttribute('aria-hidden', 'true');
      playBadge.textContent = '▶';
      skel.append(poster, skelTitle, playBadge);

      const vid = document.createElement('video');
      vid.crossOrigin = 'anonymous';
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.preload = 'none';
      vid.setAttribute('aria-hidden', 'true');

      const chip = document.createElement('span');
      chip.className = 'kp-idx-chip';
      chip.textContent = `${item.index}  ${item.category}`;

      media.append(skel, vid, chip);

      const foot = document.createElement('div');
      foot.className = 'kp-idx-foot';
      const titleDiv = document.createElement('div');
      titleDiv.className = 'kp-idx-title';
      titleDiv.textContent = item.title;
      const catDiv = document.createElement('div');
      catDiv.className = 'kp-idx-cat';
      catDiv.textContent = `${item.category}, ${item.year}`;
      foot.append(titleDiv, catDiv);

      tile.append(media, foot);
      indexGridEl.appendChild(tile);

      const loader = () => loadIndexTileFrame(tile, vid, item.path);
      indexTileLoaders.push(loader);
      indexLazyObserver?.observe(tile);

      media.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        loader();
        vid.play().then(() => tile.classList.add('playing')).catch(() => {});
        indexViewBubbleEl.classList.add('show');
      });
      media.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        moveBubbleX(e.clientX);
        moveBubbleY(e.clientY);
      });
      media.addEventListener('pointerleave', () => {
        tile.classList.remove('playing');
        vid.pause();
        indexViewBubbleEl.classList.remove('show');
      });
      media.addEventListener('click', () => {
        indexViewBubbleEl.classList.remove('show');
        dispatch({ type: 'open-lightbox', index: idx });
      });
    });
  }

  buildIndexGrid();

  const tabListeners: Array<() => void> = [];
  dockEl.querySelectorAll<HTMLButtonElement>('[data-gallery-tab]').forEach(btn => {
    const handler = () => {
      const nextView = (btn.dataset.galleryTab || 'sphere') as GalleryViewMode;
      dispatch({ type: 'switch-view', view: nextView });
    };
    btn.addEventListener('click', handler);
    tabListeners.push(() => btn.removeEventListener('click', handler));
  });

  const dockBrandBtn = dockEl.querySelector<HTMLButtonElement>('#kpDockBrand');
  const onDockBrandClick = () => dispatch({ type: 'switch-view', view: 'sphere' });
  dockBrandBtn?.addEventListener('click', onDockBrandClick);

  const onDockMenuBtnClick = (e: MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: 'toggle-dock-menu' });
  };
  dockMenuBtnEl.addEventListener('click', onDockMenuBtnClick);

  dockMenuPanelEl.querySelectorAll<HTMLButtonElement>('[data-dock-route]').forEach(btn => {
    const handler = () => {
      const nextView = (btn.dataset.dockRoute || 'sphere') as GalleryViewMode;
      dispatch({ type: 'switch-view', view: nextView });
    };
    btn.addEventListener('click', handler);
    tabListeners.push(() => btn.removeEventListener('click', handler));
  });

  const onDocClick = (e: MouseEvent) => {
    if (!state.dockMenuOpen) return;
    const t = e.target as Node;
    if (!dockMenuPanelEl.contains(t) && !dockMenuBtnEl.contains(t)) {
      dispatch({ type: 'close-dock-menu' });
    }
  };
  document.addEventListener('click', onDocClick);

  const onOverviewClose = () => dispatch({ type: 'collapse-zoom' });
  const onZoomOverview = () => {
    if (state.overviewOpen) dispatch({ type: 'close-overview' });
    else dispatch({ type: 'open-overview' });
  };
  const onZoomCollapse = () => dispatch({ type: 'collapse-zoom' });
  const onLightboxClose = () => dispatch({ type: 'close-lightbox' });
  const onLightboxBackdrop = (e: MouseEvent) => {
    if (e.target === lightboxEl) dispatch({ type: 'close-lightbox' });
  };

  overviewCloseBtn.addEventListener('click', onOverviewClose);
  zoomOverviewBtn.addEventListener('click', onZoomOverview);
  zoomCollapseBtn.addEventListener('click', onZoomCollapse);
  lightboxCloseBtn.addEventListener('click', onLightboxClose);
  lightboxEl.addEventListener('click', onLightboxBackdrop);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (
      state.lightboxIndex !== null ||
      state.dockMenuOpen ||
      state.overviewOpen ||
      state.zoomedIndex !== null
    ) {
      dispatch({ type: 'escape' });
    }
  };
  window.addEventListener('keydown', onKeyDown);

  function updateSphereFrame(nowMs: number) {
    if (!renderer || !canvasEl || disposed) return;
    if (state.zoomedIndex === null) {
      spin.rawX += spin.velX;
      spin.rawY += spin.velY;
      spin.velX *= 0.94;
      spin.velY *= 0.94;

      const prevSmoothX = spin.smoothX;
      const prevSmoothY = spin.smoothY;
      spin.smoothX += (spin.rawX - spin.smoothX) * 0.11;
      spin.smoothY += (spin.rawY - spin.smoothY) * 0.11;

      const dYaw = spin.smoothX - prevSmoothX;
      const dPitch = spin.smoothY - prevSmoothY;

      if (Math.abs(dYaw) > 1e-6) {
        _qYaw.setFromAxisAngle(_axisY, dYaw);
        sphereGroup.quaternion.premultiply(_qYaw);
      }
      if (Math.abs(dPitch) > 1e-6) {
        _qPitch.setFromAxisAngle(_axisX, dPitch);
        sphereGroup.quaternion.premultiply(_qPitch);
      }

      if (!hasInteracted && !reducedMotion) {
        _qIdle.setFromAxisAngle(_idleAxis, 0.0014);
        sphereGroup.quaternion.premultiply(_qIdle);
      }
    }

    _invGroupQuat.copy(sphereGroup.quaternion).invert();

    const expand = anim.expand;
    const ov = anim.overview;
    const activeZoom = state.zoomedIndex ?? lastZoomedIndex;
    const stageW = Math.max(280, canvasWrapEl.clientWidth || 1180);
    const stageH = Math.max(420, canvasWrapEl.clientHeight || 640);
    const pxW = metrics.pxToWorld;

    const bandPx = (metrics.isPhone ? 210 : 250) * ov;
    const availH = Math.max(150, stageH - bandPx - 36);
    let zoomH = availH * 0.68;
    let zoomW = zoomH * SPHERE_VIDEO_ASPECT;
    const maxW = stageW - (metrics.isPhone ? 28 : 112);
    if (zoomW > maxW) {
      zoomW = maxW;
      zoomH = zoomW / SPHERE_VIDEO_ASPECT;
    }
    const zoomWorldW = zoomW * pxW;
    const zoomWorldH = zoomH * pxW;
    const zoomShiftY = (bandPx * 0.34 + 14) * pxW;

    const basePlaneW = metrics.planeSizePx * pxW;
    const basePlaneH = basePlaneW / SPHERE_VIDEO_ASPECT;

    const shouldCull = nowMs - lastCullMs >= 300;
    if (shouldCull) lastCullMs = nowMs;

    for (let i = 0; i < planes.length; i++) {
      const rec = planes[i];
      const mesh = rec.mesh;
      const isZoomed = activeZoom === i;

      if (isZoomed && expand > 0.001) {
        _targetWorldPos.set(0, zoomShiftY, 3.4);
        _localTarget.copy(_targetWorldPos).applyQuaternion(_invGroupQuat);

        mesh.position.set(
          THREE.MathUtils.lerp(rec.baseDir.x * rec.baseRadius, _localTarget.x, expand),
          THREE.MathUtils.lerp(rec.baseDir.y * rec.baseRadius, _localTarget.y, expand),
          THREE.MathUtils.lerp(rec.baseDir.z * rec.baseRadius, _localTarget.z, expand),
        );
        mesh.scale.set(
          THREE.MathUtils.lerp(basePlaneW, zoomWorldW, expand),
          THREE.MathUtils.lerp(basePlaneH, zoomWorldH, expand),
          1,
        );
        mesh.material.opacity = 1;
        mesh.renderOrder = 10;
      } else {
        const push = 1 + 0.8 * expand;
        mesh.position.set(
          rec.baseDir.x * rec.baseRadius * push,
          rec.baseDir.y * rec.baseRadius * push,
          rec.baseDir.z * rec.baseRadius * push,
        );
        mesh.scale.set(basePlaneW, basePlaneH, 1);
        mesh.material.opacity = THREE.MathUtils.lerp(1, 0.1, expand);
        mesh.renderOrder = 1;
      }

      mesh.quaternion.copy(_invGroupQuat);

      if (shouldCull && rec.video && rec.hasVideoFrame) {
        _worldPos.copy(rec.baseDir).applyQuaternion(sphereGroup.quaternion);
        const pauseIt = shouldPauseSphereVideo(
          _worldPos.z,
          rec.playing,
          state.zoomedIndex !== null && state.zoomedIndex !== i,
        );
        if (pauseIt && rec.playing) {
          rec.video.pause();
          rec.playing = false;
        } else if (!pauseIt && !rec.playing) {
          rec.video.play().then(() => { rec.playing = true; }).catch(() => {});
        }
      }
    }

    if (pointerInside && pointerNeedsRaycast && !dragging) {
      pointerNeedsRaycast = false;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(planeMeshes, false);
      const nextHover = hits.length > 0 ? (hits[0].object.userData.planeIndex as number) : -1;

      if (state.zoomedIndex !== null) {
        const overZoomed = nextHover === state.zoomedIndex;
        setCursorLabel(overZoomed, state.overviewOpen ? 'Close' : 'Overview');
        canvasEl.style.cursor = overZoomed ? 'pointer' : 'default';
      } else {
        setCursorLabel(false);
        if (nextHover !== hoveredIdx) {
          hoveredIdx = nextHover;
          updateCaption(hoveredIdx);
        }
        if (nextHover >= 0) {
          canvasEl.style.cursor = 'pointer';
        } else {
          const distFromCenter = Math.hypot(
            pointerClientX - stageW * 0.5,
            pointerClientY - stageH * 0.5,
          );
          const grabRadius = metrics.radiusPx + metrics.planeSizePx * 0.55;
          canvasEl.style.cursor = distFromCenter <= grabRadius ? 'grab' : 'default';
        }
      }
    }

    renderer.render(scene, camera);
  }

  function afterDraw(cb: () => void) {
    if (!renderer) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = typeof gl.fenceSync === 'function'
      ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      : null;
    gl.flush();
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (!loopRunning || disposed) {
        gl.deleteSync(sync);
        return;
      }
      const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (!loopRunning || disposed) return;
    updateSphereFrame(performance.now());
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (loopRunning || !renderer || disposed) return;
    loopRunning = true;
    initSphereVideos();
    tick();
  }

  function stopLoop() {
    if (!loopRunning) return;
    loopRunning = false;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  }

  function syncLoopVisibility() {
    if (isVisible && !isOccluded && state.view === 'sphere') {
      resizeSphere();
      startLoop();
    } else {
      pauseAllSphereVideos();
      stopLoop();
    }
  }

  const observer = new IntersectionObserver(
    entries => {
      const entry = entries[0];
      isVisible = Boolean(entry?.isIntersecting);
      syncLoopVisibility();
    },
    { threshold: 0.05 },
  );
  observer.observe(theaterEl);

  const onResize = () => {
    if (state.view === 'sphere') resizeSphere();
  };
  window.addEventListener('resize', onResize, { passive: true });
  resizeSphere();

  return {
    getState: () => ({
      ...state,
      planeCount: planes.length,
      indexCount: SPHERE_GALLERY_ITEMS.length,
      hoveredTitle: hoveredIdx >= 0 ? planes[hoveredIdx].item.title : null,
      expandProgress: Number(anim.expand.toFixed(2)),
      overviewProgress: Number(anim.overview.toFixed(2)),
      isLoopRunning: loopRunning,
      isOccluded,
      isSoftwareGl,
    }),
    setOccluded: (occluded: boolean) => {
      const nextOcc = Boolean(occluded);
      if (nextOcc === isOccluded) return;
      isOccluded = nextOcc;
      syncLoopVisibility();
    },
    selectPlane: (index: number) => dispatch({ type: 'click-plane', index }),
    openOverview: () => dispatch({ type: 'open-overview' }),
    collapseZoom: () => dispatch({ type: 'collapse-zoom' }),
    switchView: (view: GalleryViewMode) => dispatch({ type: 'switch-view', view }),
    toggleDockMenu: () => dispatch({ type: 'toggle-dock-menu' }),
    openLightbox: (index: number) => dispatch({ type: 'open-lightbox', index }),
    closeLightbox: () => dispatch({ type: 'close-lightbox' }),
    dispose: () => {
      disposed = true;
      stopLoop();
      videoTimers.forEach(t => window.clearTimeout(t));
      observer.disconnect();
      indexLazyObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocClick);
      tabListeners.forEach(fn => fn());
      dockBrandBtn?.removeEventListener('click', onDockBrandClick);
      dockMenuBtnEl.removeEventListener('click', onDockMenuBtnClick);
      overviewCloseBtn.removeEventListener('click', onOverviewClose);
      zoomOverviewBtn.removeEventListener('click', onZoomOverview);
      zoomCollapseBtn.removeEventListener('click', onZoomCollapse);
      lightboxCloseBtn.removeEventListener('click', onLightboxClose);
      lightboxEl.removeEventListener('click', onLightboxBackdrop);
      document.body.classList.remove('kp-lightbox-open');
      if (canvasEl) {
        canvasEl.removeEventListener('pointerdown', onCanvasPointerDown);
        canvasEl.removeEventListener('pointermove', onCanvasPointerMove);
        canvasEl.removeEventListener('pointerup', onCanvasPointerUp);
        canvasEl.removeEventListener('pointerleave', onCanvasPointerLeave);
        canvasEl.removeEventListener('wheel', onCanvasWheel);
      }
      pauseAllSphereVideos();
      planes.forEach(p => {
        if (p.video) {
          p.video.pause();
          p.video.removeAttribute('src');
          p.video.load();
        }
        p.placeholderTex.dispose();
        p.videoTex?.dispose();
        p.mesh.material.dispose();
      });
      sharedGeo.dispose();
      renderer?.dispose();
    },
  };
}
