import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SPHERE_GALLERY_ITEMS,
  SPHERE_COUNT,
  SPHERE_MEDIA_BASE_URL,
  getSphereVideoUrl,
  getSphereFallbackPoster,
  computeFibonacciSpherePoint,
  computeSphereMetrics,
  shouldPauseSphereVideo,
  createInitialSphereGalleryState,
  nextSphereGalleryState,
} from '../src/data/sphereGalleryData';

describe('sphereGalleryData', () => {
  it('provides 24 curated 16:9 media items with valid R2 MP4 URLs and metadata', () => {
    assert.equal(SPHERE_GALLERY_ITEMS.length, 24);
    assert.equal(SPHERE_COUNT, 20);
    const ids = new Set<string>();
    for (const item of SPHERE_GALLERY_ITEMS) {
      ids.add(item.id);
      assert.match(item.index, /^\d{2}$/);
      assert.ok(item.title.length >= 2);
      assert.ok(item.category.length >= 2);
      assert.ok(item.description.length >= 20);
      const url = getSphereVideoUrl(item.path);
      assert.ok(url.startsWith(SPHERE_MEDIA_BASE_URL));
      assert.ok(url.endsWith('.mp4'));
    }
    assert.equal(ids.size, 24);
  });

  it('distributes Fibonacci sphere points evenly on the unit sphere surface', () => {
    const r = 200;
    const pts = Array.from({ length: SPHERE_COUNT }, (_, i) =>
      computeFibonacciSpherePoint(i, SPHERE_COUNT, r),
    );
    assert.ok(pts[0].y < -150);
    assert.ok(pts[SPHERE_COUNT - 1].y > 150);
    for (const p of pts) {
      const mag = Math.hypot(p.x, p.y, p.z);
      assert.ok(Math.abs(mag - r) < 1e-6, `expected radius ${r}, got ${mag}`);
    }
  });

  it('computes viewport-aware sphere metrics for desktop, laptop, and mobile phones', () => {
    const wide = computeSphereMetrics(1680, 900);
    const desktop = computeSphereMetrics(1200, 720);
    const phone = computeSphereMetrics(360, 560);
    assert.equal(desktop.isPhone, false);
    assert.equal(desktop.hideSideLabels, false);
    assert.ok(desktop.pxToWorld > 0);
    assert.ok(desktop.planeSizePx >= 150);
    assert.ok(wide.planeSizePx > desktop.planeSizePx);
    assert.ok(desktop.centerScalePx > desktop.planeSizePx);

    assert.equal(phone.isPhone, true);
    assert.equal(phone.hideSideLabels, true);
    assert.equal(phone.planeSizePx, 106);
    assert.ok(phone.radiusPx < desktop.radiusPx);
  });

  it('applies far-hemisphere video pause hysteresis and zoomed-other pausing', () => {
    assert.equal(shouldPauseSphereVideo(-0.4, true, false), true);
    assert.equal(shouldPauseSphereVideo(0.2, false, false), false);
    assert.equal(shouldPauseSphereVideo(-0.18, true, false), false);
    assert.equal(shouldPauseSphereVideo(-0.18, false, false), true);
    assert.equal(shouldPauseSphereVideo(0.9, true, true), true);
  });

  it('transitions gallery view, zoom, overview, dock menu, lightbox, and escape deterministically', () => {
    let s = createInitialSphereGalleryState();
    assert.equal(s.view, 'sphere');
    assert.equal(s.zoomedIndex, null);

    s = nextSphereGalleryState(s, { type: 'click-plane', index: 3 });
    assert.equal(s.zoomedIndex, 3);
    assert.equal(s.overviewOpen, false);

    s = nextSphereGalleryState(s, { type: 'click-plane', index: 3 });
    assert.equal(s.zoomedIndex, 3);
    assert.equal(s.overviewOpen, true);

    s = nextSphereGalleryState(s, { type: 'escape' });
    assert.equal(s.overviewOpen, false);
    assert.equal(s.zoomedIndex, 3);

    s = nextSphereGalleryState(s, { type: 'escape' });
    assert.equal(s.zoomedIndex, null);

    s = nextSphereGalleryState(s, { type: 'switch-view', view: 'index' });
    assert.equal(s.view, 'index');
    s = nextSphereGalleryState(s, { type: 'open-lightbox', index: 5 });
    assert.equal(s.lightboxIndex, 5);
    s = nextSphereGalleryState(s, { type: 'escape' });
    assert.equal(s.lightboxIndex, null);
  });

  it('provides cyclic local poster URLs for all sphere/index fallback cards', () => {
    const first = getSphereFallbackPoster(0);
    const wrapped = getSphereFallbackPoster(7);
    assert.ok(first.startsWith('/images/'));
    assert.equal(wrapped, first);
  });
});
