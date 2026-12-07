'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { Clapperboard, Megaphone, Search, TrendingUp } from 'lucide-react';
import {
  MARKETING_3D_MODELS,
  buildMarketingPropMeshes,
  type MarketingPropKey,
} from '@/lib/three/marketingProps3D';

function ModelTabIcon({ propKey }: { propKey: MarketingPropKey }) {
  switch (propKey) {
    case 'growth':
      return <TrendingUp size={13} strokeWidth={2.1} aria-hidden="true" />;
    case 'cinema':
      return <Clapperboard size={13} strokeWidth={2.1} aria-hidden="true" />;
    case 'signal':
      return <Megaphone size={13} strokeWidth={2.1} aria-hidden="true" />;
    default:
      return <Search size={13} strokeWidth={2.1} aria-hidden="true" />;
  }
}

export function MarketingModelsShowcase({ isVisible }: { isVisible: boolean }) {
  const [selectedKey, setSelectedKey] = useState<MarketingPropKey>('growth');
  const [webglOk, setWebglOk] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const selectedKeyRef = useRef<MarketingPropKey>('growth');
  const dragVelRef = useRef({ x: 0, y: 0.65 });
  const dragStateRef = useRef({ down: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    selectedKeyRef.current = selectedKey;
  }, [selectedKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let renderer: any;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      requestAnimationFrame(() => setWebglOk(false));
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(0, 0.05, 3.25);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x452b73, 0.9);
    const key = new THREE.DirectionalLight(0xfff9f4, 1.55);
    key.position.set(3, 5, 6);
    const rim = new THREE.DirectionalLight(0xc299ff, 1.25);
    rim.position.set(-4, -2, 4);
    scene.add(hemi, key, rim);

    const holder = new THREE.Group();
    scene.add(holder);

    const propsBundle = buildMarketingPropMeshes(THREE);
    const keys: MarketingPropKey[] = ['growth', 'cinema', 'signal', 'seo'];
    const scales: Record<MarketingPropKey, number> = {
      growth: 1,
      cinema: 0.01,
      signal: 0.01,
      seo: 0.01,
    };

    for (const k of keys) {
      const grp = propsBundle.groups[k];
      grp.visible = k === selectedKeyRef.current;
      holder.add(grp);
    }

    const sparkRing = new THREE.Group();
    scene.add(sparkRing);
    for (const s of propsBundle.sparks) {
      sparkRing.add(s);
    }

    const resize = () => {
      const parent = canvas.parentElement;
      const w = Math.max(200, parent?.clientWidth || 320);
      const h = Math.max(150, parent?.clientHeight || 168);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let disposed = false;
    let prev = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      elapsed += dt;

      if (!isVisible) {
        rafId = window.setTimeout(() => tick(performance.now()), 220);
        return;
      }

      if (!dragStateRef.current.down) {
        const baseRotY = reducedMotion ? 0 : 0.65;
        dragVelRef.current.y += (baseRotY - dragVelRef.current.y) * Math.min(1, dt * 3.5);
        dragVelRef.current.x *= Math.max(0, 1 - dt * 5);
        holder.rotation.y += dragVelRef.current.y * dt;
        holder.rotation.x = THREE.MathUtils.clamp(
          holder.rotation.x + dragVelRef.current.x * dt,
          -0.6,
          0.6,
        );
        holder.rotation.x *= Math.max(0, 1 - dt * 1.4);
      }

      holder.position.y = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.06;

      const alpha = reducedMotion ? 1 : 1 - Math.exp(-10 * dt);
      for (const k of keys) {
        const target = k === selectedKeyRef.current ? 1.12 : 0;
        scales[k] += (target - scales[k]) * alpha;
        const g = propsBundle.groups[k];
        if (scales[k] > 0.03) {
          g.visible = true;
          g.scale.setScalar(scales[k]);
        } else {
          g.visible = false;
        }
      }

      propsBundle.sparks.forEach((s, idx) => {
        const a = elapsed * 1.1 + (idx * Math.PI) / 2;
        s.position.set(Math.cos(a) * 1.18, Math.sin(a * 1.6) * 0.34, Math.sin(a) * 0.52);
        s.rotation.x += dt * 1.4;
        s.rotation.y += dt * 1.1;
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      ro?.disconnect();
      propsBundle.dispose();
      renderer.dispose();
    };
  }, [isVisible]);

  const activeSpec =
    MARKETING_3D_MODELS.find(m => m.key === selectedKey) || MARKETING_3D_MODELS[0];

  return (
    <div className="mk-models-box" aria-label="Interactive 3D digital marketing models">
      <div className="mk-models-head">
        <span>STUDIO 3D TOOLBOX</span>
        <em>DRAG TO ROTATE</em>
      </div>

      <div
        className="mk-models-stage"
        onPointerDown={e => {
          dragStateRef.current = { down: true, lastX: e.clientX, lastY: e.clientY };
        }}
        onPointerMove={e => {
          if (!dragStateRef.current.down || !canvasRef.current) return;
          const dx = e.clientX - dragStateRef.current.lastX;
          const dy = e.clientY - dragStateRef.current.lastY;
          dragStateRef.current.lastX = e.clientX;
          dragStateRef.current.lastY = e.clientY;
          dragVelRef.current = { y: dx * 0.08, x: dy * 0.05 };
        }}
        onPointerUp={() => {
          dragStateRef.current.down = false;
        }}
        onPointerLeave={() => {
          dragStateRef.current.down = false;
        }}
      >
        {webglOk ? (
          <canvas ref={canvasRef} className="mk-models-canvas" />
        ) : (
          <div className="mk-models-fallback">
            <ModelTabIcon propKey={selectedKey} />
            <span>{activeSpec.label}</span>
          </div>
        )}
        <motion.div
          key={activeSpec.key}
          className="mk-models-pill"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
        >
          <strong>{activeSpec.metric}</strong>
          <span>{activeSpec.tag}</span>
        </motion.div>
      </div>

      <div className="mk-models-tabs" role="tablist" aria-label="Select 3D marketing model">
        {MARKETING_3D_MODELS.map(model => {
          const active = model.key === selectedKey;
          return (
            <button
              key={model.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`mk-model-tab${active ? ' active' : ''}`}
              onClick={() => setSelectedKey(model.key)}
            >
              <ModelTabIcon propKey={model.key} />
              <span>{model.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      <motion.p
        key={`${activeSpec.key}-desc`}
        className="mk-models-desc"
        initial={{ opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeSpec.description}
      </motion.p>
    </div>
  );
}
