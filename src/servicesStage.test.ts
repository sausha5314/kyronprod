import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  STUDIO_SERVICES,
  wrapServiceIndex,
  computeRelativeOrbitSlot,
  computeServiceCardPose,
  resolveSwipeDelta,
} from './servicesStage.ts';

describe('servicesStage', () => {
  it('defines all four core studio disciplines with scopes and deliverables', () => {
    assert.equal(STUDIO_SERVICES.length, 4);
    assert.deepEqual(
      STUDIO_SERVICES.map(s => s.scope),
      ['ADS', 'CONTENT', 'SEO', 'BRANDING'],
    );
    STUDIO_SERVICES.forEach(s => {
      assert.ok(s.deliverables.length >= 3);
      assert.ok(s.title.length > 4);
    });
  });

  it('wraps circular service indices cleanly in both directions', () => {
    assert.equal(wrapServiceIndex(0, 4), 0);
    assert.equal(wrapServiceIndex(4, 4), 0);
    assert.equal(wrapServiceIndex(-1, 4), 3);
    assert.equal(wrapServiceIndex(-5, 4), 3);
    assert.equal(wrapServiceIndex(6, 4), 2);
  });

  it('computes shortest signed relative orbit slots for front, flanking, and rear plates', () => {
    assert.equal(computeRelativeOrbitSlot(0, 0, 4), 0);
    assert.equal(computeRelativeOrbitSlot(1, 0, 4), 1);
    assert.equal(computeRelativeOrbitSlot(3, 0, 4), -1);
    assert.equal(computeRelativeOrbitSlot(2, 0, 4), 2);

    // When active is index 3 (Branding), index 0 (Ads) sits on the right (+1)
    assert.equal(computeRelativeOrbitSlot(0, 3, 4), 1);
    assert.equal(computeRelativeOrbitSlot(2, 3, 4), -1);
  });

  it('computes 3D orbital poses with active card centered and flanking plates rotated in depth', () => {
    const front = computeServiceCardPose(0, 720, false);
    assert.equal(front.isActive, true);
    assert.equal(front.x, 0);
    assert.equal(front.z, 0);
    assert.equal(front.scale, 1);
    assert.equal(front.opacity, 1);

    const right = computeServiceCardPose(1, 720, false);
    assert.equal(right.isActive, false);
    assert.ok(right.x > 100);
    assert.ok(right.z < -80);
    assert.ok(right.rotateY < 0);
    assert.ok(right.scale < 1);

    const left = computeServiceCardPose(-1, 720, false);
    assert.equal(left.x, -right.x);
    assert.equal(left.rotateY, -right.rotateY);

    const rear = computeServiceCardPose(2, 720, false);
    assert.ok(rear.z < right.z);
    assert.ok(rear.opacity < right.opacity);

    const reduced = computeServiceCardPose(1, 720, true);
    assert.equal(reduced.rotateY, 0);
    assert.equal(reduced.rotateZ, 0);
  });

  it('resolves horizontal drag deltas past swipe threshold cleanly', () => {
    assert.equal(resolveSwipeDelta(-60, 46), 1);
    assert.equal(resolveSwipeDelta(60, 46), -1);
    assert.equal(resolveSwipeDelta(-20, 46), 0);
    assert.equal(resolveSwipeDelta(0, 46), 0);
  });
});
