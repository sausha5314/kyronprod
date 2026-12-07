import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MOBILE_MENU_ITEMS,
  MOBILE_MENU_BREAKPOINT_PX,
  resolveMobileMenuActiveId,
  shouldAutoCloseMobileMenu,
  nextMobileMenuState,
} from '../src/data/mobileMenu';

describe('mobileMenu', () => {
  it('defines ordered studio navigation chapters with unique anchors and section ids', () => {
    assert.equal(MOBILE_MENU_ITEMS.length, 7);
    const seenIds = new Set<string>();
    const seenHrefs = new Set<string>();
    for (const item of MOBILE_MENU_ITEMS) {
      assert.match(item.num, /^0[1-9]$/);
      assert.ok(item.label.length >= 3);
      assert.ok(item.subtitle.length >= 4);
      assert.ok(item.href.startsWith('#'));
      seenIds.add(item.sectionId);
      seenHrefs.add(item.href);
    }
    assert.equal(seenIds.size, MOBILE_MENU_ITEMS.length);
    assert.equal(seenHrefs.size, MOBILE_MENU_ITEMS.length);
  });

  it('resolves active section ids cleanly and falls back safely', () => {
    assert.equal(resolveMobileMenuActiveId('track'), 'track');
    assert.equal(resolveMobileMenuActiveId('team'), 'team');
    assert.equal(resolveMobileMenuActiveId('testimonials'), 'testimonials');
    assert.equal(resolveMobileMenuActiveId('faq'), 'faq');
    assert.equal(resolveMobileMenuActiveId('enquiry'), 'testimonials');
    assert.equal(resolveMobileMenuActiveId('unknown-section'), 'track');
  });

  it('handles open, close, toggle, navigation, escape, and desktop resize auto-close transitions', () => {
    assert.equal(nextMobileMenuState(false, 'open'), true);
    assert.equal(nextMobileMenuState(false, 'toggle'), true);
    assert.equal(nextMobileMenuState(true, 'toggle'), false);
    assert.equal(nextMobileMenuState(true, 'navigate'), false);
    assert.equal(nextMobileMenuState(true, 'escape'), false);
    assert.equal(nextMobileMenuState(true, 'close'), false);
    assert.equal(nextMobileMenuState(true, 'resize-desktop'), false);

    assert.equal(shouldAutoCloseMobileMenu(390), false);
    assert.equal(shouldAutoCloseMobileMenu(MOBILE_MENU_BREAKPOINT_PX), false);
    assert.equal(shouldAutoCloseMobileMenu(MOBILE_MENU_BREAKPOINT_PX + 1), true);
    assert.equal(shouldAutoCloseMobileMenu(1440), true);
  });
});
