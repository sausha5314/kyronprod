import test from 'node:test';
import assert from 'node:assert/strict';

const SPRING_K = 95;
const SPRING_D = 18.5;

function stepSpring(
  p: number,
  vel: number,
  target: number,
  dt: number,
): {p: number; vel: number} {
  const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
  const steps = Math.max(1, Math.ceil(clampedDt / (1 / 120)));
  const h = clampedDt / steps;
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
  return {p, vel};
}

test('spring starts with gentle acceleration rather than jumping at peak speed', () => {
  const f1 = stepSpring(0, 0, 0.8, 1 / 60);
  const f2 = stepSpring(f1.p, f1.vel, 0.8, 1 / 60);
  const d1 = f1.p;
  const d2 = f2.p - f1.p;
  assert.ok(d1 > 0, 'first frame moves toward target');
  assert.ok(d2 > d1, 'second frame accelerates smoothly (ease-in)');
});

test('spring converges cleanly to target even with coarse 20fps dt', () => {
  let state = {p: 0.2, vel: 0};
  for (let i = 0; i < 60; i++) {
    state = stepSpring(state.p, state.vel, 0.75, 0.05);
  }
  assert.equal(state.p, 0.75);
  assert.equal(state.vel, 0);
});

test('spring clamps cleanly at [0, 1] boundaries and reverses cleanly', () => {
  let state = {p: 0.8, vel: 0};
  for (let i = 0; i < 120; i++) {
    state = stepSpring(state.p, state.vel, 1, 1 / 60);
  }
  assert.equal(state.p, 1);
  assert.equal(state.vel, 0);

  for (let i = 0; i < 180; i++) {
    state = stepSpring(state.p, state.vel, 0, 1 / 60);
  }
  assert.equal(state.p, 0);
  assert.equal(state.vel, 0);
});
