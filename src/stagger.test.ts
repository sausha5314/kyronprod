import test from 'node:test';
import assert from 'node:assert/strict';

const GRID_START = 0.62;
const GRID_STAGGER = 0.036;
const GRID_DUR = 0.14;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

function computeGridEntrance(pp: number, index: number, exitP: number, cardH = 1.4) {
  const startP = Math.max(exitP, GRID_START + index * GRID_STAGGER);
  const raw = span(pp, startP, startP + GRID_DUR);
  const q = out(raw);
  const opacity = ease(clamp(raw / 0.75));
  const slideY = -cardH * 0.42 * (1 - q);
  return {startP, raw, q, opacity, slideY, visible: raw > 0.001};
}

test('cards enter strictly in staggered index order during the layout stage', () => {
  const states = [0, 1, 2, 3, 4, 5].map(i => computeGridEntrance(0.75, i, 0.56));
  // Earlier cards have strictly greater or equal progress and opacity than later cards
  for (let i = 0; i < states.length - 1; i++) {
    assert.ok(states[i].q >= states[i + 1].q, `card ${i} should lead card ${i + 1}`);
    assert.ok(states[i].opacity >= states[i + 1].opacity, `card ${i} opacity should lead card ${i + 1}`);
  }
  assert.ok(states[0].opacity > 0.99, 'card 0 should be near-fully faded in at p=0.75');
  assert.ok(states[2].opacity > 0.2 && states[2].opacity < 0.9, 'card 2 should be mid-fade at p=0.75');
  assert.equal(states[5].visible, false, 'card 5 should not have entered yet at p=0.75');
});

test('vertical slide smoothly rises from below target slot to zero at full settle', () => {
  const mid = computeGridEntrance(0.68, 0, 0.55, 1.5);
  assert.ok(mid.slideY < 0, 'card starts slightly below its final slot');
  const settled = computeGridEntrance(0.95, 5, 0.59, 1.5);
  assert.equal(settled.q, 1);
  assert.equal(settled.opacity, 1);
  assert.equal(Math.abs(settled.slideY), 0);
});

test('reversing scroll back to ribbon handoff cleanly resets entrance state', () => {
  const before = computeGridEntrance(0.61, 0, 0.55);
  assert.equal(before.visible, false);
  assert.equal(before.opacity, 0);
  assert.equal(before.q, 0);
});
