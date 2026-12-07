import test from 'node:test';
import assert from 'node:assert/strict';

function computeParallaxUv(
  uvX: number,
  uvY: number,
  coverX: number,
  coverY: number,
  hx: number,
  hy: number,
  hover: number,
): {u: number; v: number} {
  const scale = 1 - hover * 0.055;
  const shiftX = -hx * 0.022;
  const shiftY = -hy * 0.022;
  return {
    u: (uvX - 0.5) * coverX * scale + 0.5 + shiftX,
    v: (uvY - 0.5) * coverY * scale + 0.5 + shiftY,
  };
}

function computeCardTiltZ(
  x: number,
  y: number,
  hx: number,
  hy: number,
  hover: number,
): number {
  const ry = hx * 0.11;
  const rx = -hy * 0.11;
  const lift = hover * 0.18;
  const z1 = y * Math.sin(rx);
  const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
  return lift + z2;
}

test('parallax UV stays strictly within [0, 1] across extreme hover corners', () => {
  for (const hx of [-1, 0, 1]) {
    for (const hy of [-1, 0, 1]) {
      for (const uvX of [0, 0.5, 1]) {
        for (const uvY of [0, 0.5, 1]) {
          const {u, v} = computeParallaxUv(uvX, uvY, 1, 1, hx, hy, 1);
          assert.ok(u >= 0 && u <= 1, `u out of bounds: ${u}`);
          assert.ok(v >= 0 && v <= 1, `v out of bounds: ${v}`);
        }
      }
    }
  }
});

test('parallax UV shifts opposite to cursor direction on hover', () => {
  const base = computeParallaxUv(0.5, 0.5, 1, 1, 0, 0, 1);
  const rightTop = computeParallaxUv(0.5, 0.5, 1, 1, 1, 1, 1);
  assert.ok(rightTop.u < base.u, 'hovering right shifts center UV left');
  assert.ok(rightTop.v < base.v, 'hovering top shifts center UV down');
});

test('3D tilt tilts hovered quadrant gently back relative to opposite edge', () => {
  const rightEdgeZ = computeCardTiltZ(1, 0, 1, 0, 1);
  const leftEdgeZ = computeCardTiltZ(-1, 0, 1, 0, 1);
  assert.ok(rightEdgeZ < leftEdgeZ, 'hovering right recesses right edge slightly');
});
