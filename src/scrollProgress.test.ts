import test from 'node:test';
import assert from 'node:assert/strict';

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function computeTrackScrollProgress(scrollY: number, trackHeight: number, viewportHeight: number): number {
  const scrollable = trackHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  return clamp(scrollY / scrollable, 0, 1);
}

function toAriaProgressPercent(p: number): number {
  return Math.round(clamp(p, 0, 1) * 100);
}

test('computeTrackScrollProgress maps 900vh track scroll positions linearly into [0, 1]', () => {
  const vh = 900;
  const trackHeight = 9 * vh; // 900vh = 8100px, scrollable = 7200px
  assert.equal(computeTrackScrollProgress(0, trackHeight, vh), 0);
  assert.equal(computeTrackScrollProgress(3600, trackHeight, vh), 0.5);
  assert.equal(computeTrackScrollProgress(7200, trackHeight, vh), 1);
});

test('computeTrackScrollProgress clamps overscroll and guards degenerate heights', () => {
  assert.equal(computeTrackScrollProgress(-120, 8100, 900), 0);
  assert.equal(computeTrackScrollProgress(99999, 8100, 900), 1);
  assert.equal(computeTrackScrollProgress(100, 900, 900), 0);
});

test('toAriaProgressPercent rounds progress cleanly for accessible progressbar attributes', () => {
  assert.equal(toAriaProgressPercent(0), 0);
  assert.equal(toAriaProgressPercent(0.354), 35);
  assert.equal(toAriaProgressPercent(0.996), 100);
});
