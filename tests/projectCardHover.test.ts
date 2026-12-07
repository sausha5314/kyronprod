import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MACOS_CARD_HOVER_SPEC, getMacOsCardHoverTarget } from '../src/lib/animations/projectCardHover';

describe('projectCardHover macOS GSAP specification', () => {
  it('increases scale, vertical lift, and layered shadow intensity on hover', () => {
    const rest = getMacOsCardHoverTarget(false, false);
    const hover = getMacOsCardHoverTarget(true, false);

    assert.equal(rest.scale, 1);
    assert.equal(rest.y, 0);
    assert.ok(hover.scale > 1.015 && hover.scale <= 1.04, `subtle macOS scale ${hover.scale}`);
    assert.ok(hover.y < -3 && hover.y >= -10, `gentle upward lift ${hover.y}`);
    assert.ok(hover.imgScale > rest.imgScale, 'inner preview image gently zooms on hover');
    assert.notEqual(hover.boxShadow, rest.boxShadow, 'hover intensifies layered shadow');
    assert.ok(
      hover.boxShadow.includes('rgba(136, 73, 238, 0.26)'),
      'hover shadow blends purple brand depth with ambient elevation',
    );
    assert.ok(MACOS_CARD_HOVER_SPEC.enterDuration >= 0.3 && MACOS_CARD_HOVER_SPEC.leaveDuration >= 0.3);
  });

  it('respects prefers-reduced-motion by disabling transform scaling while preserving shadow emphasis', () => {
    const hoverReduced = getMacOsCardHoverTarget(true, true);
    assert.equal(hoverReduced.scale, 1);
    assert.equal(hoverReduced.y, 0);
    assert.equal(hoverReduced.imgScale, 1);
    assert.equal(hoverReduced.boxShadow, MACOS_CARD_HOVER_SPEC.hover.boxShadow);
  });
});
