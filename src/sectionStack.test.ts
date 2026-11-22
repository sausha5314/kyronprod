import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStickyTopOffset,
  computeStackRecedePose,
  computeLandingDeckMetrics,
  resolveCardSnapAlignment,
  shouldEnableMandatoryDeckSnap,
  computeSectionSlideUpSpec,
} from './sectionStack';

test('sectionStack', async t => {
  await t.test('pins sections that fit viewport right below the navbar and allows tall sections to scroll fully before stacking', () => {
    // 832px available (900 - 68)
    assert.equal(computeStickyTopOffset(832, 900, 68), 68);
    assert.equal(computeStickyTopOffset(700, 900, 68), 68);

    // Tall section (1180px on 900px viewport) pins at -280px so bottom is fully reachable before next card covers it
    assert.equal(computeStickyTopOffset(1180, 900, 68), -280);
  });

  await t.test('resolves center snap alignment for viewport-fitting sections and start alignment for tall sections', () => {
    assert.equal(resolveCardSnapAlignment(832, 900, 68), 'center');
    assert.equal(resolveCardSnapAlignment(855, 900, 68), 'center');
    assert.equal(resolveCardSnapAlignment(1120, 900, 68), 'start');
  });

  await t.test('enables mandatory deck scroll snapping only inside the stacked landing deck, pauses inside tall section reading spans, and honors reduced motion', () => {
    const tallRanges = [{ id: 'services', startY: 11020, endY: 11430 }];
    assert.equal(shouldEnableMandatoryDeckSnap(0, 8400, false, tallRanges), false);
    assert.equal(shouldEnableMandatoryDeckSnap(8399, 8400, false, tallRanges), false);
    assert.equal(shouldEnableMandatoryDeckSnap(8400, 8400, false, tallRanges), true);
    assert.equal(shouldEnableMandatoryDeckSnap(10200, 8400, false, tallRanges), true);
    // Resting at top of tall section or scrolling inside its reading span -> allow free scroll
    assert.equal(shouldEnableMandatoryDeckSnap(11028, 8400, false, tallRanges), false);
    assert.equal(shouldEnableMandatoryDeckSnap(11240, 8400, false, tallRanges), false);
    // Past tall section reading span (transitioning to next card) -> snap resumes
    assert.equal(shouldEnableMandatoryDeckSnap(11600, 8400, false, tallRanges), true);
    assert.equal(shouldEnableMandatoryDeckSnap(10200, 8400, true, tallRanges), false);
  });

  await t.test('computes staggered slide-up content entrance specs for stacked cards and honors reduced motion', () => {
    const first = computeSectionSlideUpSpec(0, false, false);
    const third = computeSectionSlideUpSpec(2, false, false);
    const theater = computeSectionSlideUpSpec(0, false, true);
    const reduced = computeSectionSlideUpSpec(2, true, false);

    assert.equal(first.fromY, 30);
    assert.equal(first.fromOpacity, 0);
    assert.equal(first.delay, 0);
    assert.ok(third.delay > first.delay && third.delay <= 0.28);
    assert.ok(theater.fromOpacity > 0 && theater.fromY > 0);
    assert.deepEqual(reduced, { fromY: 0, fromOpacity: 1, duration: 0, delay: 0 });
  });

  await t.test('computes smooth receding scale, lift, radius, and scrim opacity and honors reduced motion', () => {
    const start = computeStackRecedePose(0, false);
    assert.deepEqual(start, { scale: 1, yPx: 0, dimOpacity: 0, radiusPx: 0 });

    const mid = computeStackRecedePose(0.5, false);
    assert.ok(mid.scale < 1 && mid.scale > 0.94);
    assert.ok(mid.yPx < 0);
    assert.ok(mid.dimOpacity > 0 && mid.dimOpacity < 0.14);
    assert.ok(mid.radiusPx > 0);

    const end = computeStackRecedePose(1, false);
    assert.ok(Math.abs(end.scale - 0.948) < 0.002);
    assert.equal(end.yPx, -18);
    assert.equal(end.dimOpacity, 0.13);
    assert.equal(end.radiusPx, 28);

    const reduced = computeStackRecedePose(0.8, true);
    assert.deepEqual(reduced, { scale: 1, yPx: 0, dimOpacity: 0, radiusPx: 0 });
  });

  await t.test('assigns ascending z-indices and snap alignments across the full studio-to-faq landing stack', () => {
    const metrics = computeLandingDeckMetrics(
      [
        { id: 'about', height: 832 },
        { id: 'team', height: 832 },
        { id: 'projects', height: 832 },
        { id: 'services', height: 1120 },
        { id: 'testimonials', height: 860 },
        { id: 'enquiry', height: 832 },
        { id: 'faq', height: 832 },
      ],
      900,
      68,
      10,
    );

    assert.equal(metrics.length, 7);
    assert.equal(metrics[0].id, 'about');
    assert.equal(metrics[0].zIndex, 10);
    assert.equal(metrics[0].snapAlign, 'center');
    assert.equal(metrics[2].id, 'projects');
    assert.equal(metrics[2].fitsViewport, true);
    assert.equal(metrics[2].snapAlign, 'center');
    assert.equal(metrics[2].stickyTopPx, 68);
    assert.equal(metrics[3].id, 'services');
    assert.equal(metrics[3].fitsViewport, false);
    assert.equal(metrics[3].snapAlign, 'start');
    assert.equal(metrics[3].stickyTopPx, -220);
    assert.equal(metrics[6].zIndex, 16);
  });
});
