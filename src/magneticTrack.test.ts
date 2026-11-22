import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapTrackX,
  computeOvalHalfHeight,
  spanDistanceX,
  computeMagneticLineShifts,
  computeBotTargetRotation,
  type MagneticLineInput,
} from './magneticTrack.ts';

test('wrapTrackX loops coordinates seamlessly into [-L/2, L/2)', () => {
  const L = 40;
  assert.equal(wrapTrackX(0, L), 0);
  assert.equal(wrapTrackX(19.5, L), 19.5);
  assert.equal(wrapTrackX(21, L), -19);
  assert.equal(wrapTrackX(-21, L), 19);
  assert.equal(wrapTrackX(60, L), -20);
});

test('computeOvalHalfHeight peaks at center and returns 0 outside oval radius', () => {
  const rx = 3.4;
  const ry = 4.0543;
  const pad = 0.35;
  assert.ok(Math.abs(computeOvalHalfHeight(0, rx, ry, pad) - (ry + pad)) < 1e-6);
  assert.equal(computeOvalHalfHeight(rx, rx, ry, pad), 0);
  assert.equal(computeOvalHalfHeight(rx + 2, rx, ry, pad), 0);
  const mid = computeOvalHalfHeight(rx * 0.5, rx, ry, pad);
  assert.ok(mid > pad && mid < ry + pad);
});

test('computeMagneticLineShifts parts lines inside-out with zero overlap on every single frame and settles back when clear', () => {
  // Three lines above center, closest at y=1.6, outer at y=2.6 and y=3.6
  let lines: MagneticLineInput[] = [
    { restY: 3.6, halfH: 0.32, minX: -1.5, maxX: 1.5, currentShift: 0, side: 'above' },
    { restY: 2.6, halfH: 0.32, minX: -1.5, maxX: 1.5, currentShift: 0, side: 'above' },
    { restY: 1.6, halfH: 0.32, minX: -1.5, maxX: 1.5, currentShift: 0, side: 'above' },
  ];

  // Verify strict non-overlap on EVERY intermediate frame while passing directly over bot
  for (let i = 0; i < 45; i++) {
    const next = computeMagneticLineShifts(lines, 0, 3.4, 3.2, 0.35, 1);
    lines = lines.map((l, idx) => ({ ...l, currentShift: next[idx] }));

    const yInner = lines[2].restY + lines[2].currentShift;
    const yMid = lines[1].restY + lines[1].currentShift;
    const yOuter = lines[0].restY + lines[0].currentShift;
    assert.ok(
      yMid - lines[1].halfH >= yInner + lines[2].halfH,
      `Frame ${i}: inner overlapped mid (${yInner}, ${yMid})`,
    );
    assert.ok(
      yOuter - lines[0].halfH >= yMid + lines[1].halfH,
      `Frame ${i}: mid overlapped outer (${yMid}, ${yOuter})`,
    );
  }

  // Innermost line (index 2) must push up past keep-out height
  const innerBottom = lines[2].restY - lines[2].halfH + lines[2].currentShift;
  assert.ok(innerBottom > 3.4, `Expected inner line bottom > 3.4, got ${innerBottom}`);

  // Once block moves clear of the bot (minX=8, maxX=11), shifts ease back toward 0 without overlap
  lines = lines.map(l => ({ ...l, minX: 8, maxX: 11 }));
  assert.equal(spanDistanceX(0, 8, 11), 8);
  for (let i = 0; i < 60; i++) {
    const next = computeMagneticLineShifts(lines, 0, 3.4, 3.2, 0.35, 1);
    lines = lines.map((l, idx) => ({ ...l, currentShift: next[idx] }));
  }
  for (const l of lines) {
    assert.ok(l.currentShift < 0.05, `Expected shift to settle near 0, got ${l.currentShift}`);
  }
});

test('computeBotTargetRotation clamps extreme pointer offsets to natural head limits', () => {
  const extreme = computeBotTargetRotation(3.0, -3.0);
  assert.equal(extreme.x, -0.62);
  assert.equal(extreme.y, 0.59);
  assert.equal(extreme.z, 0.25);

  const center = computeBotTargetRotation(0, 0);
  assert.deepEqual(center, { x: 0, y: 0, z: 0 });
});
