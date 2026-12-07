import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STACK_RAIL_SECTIONS,
  resolveStackRailState,
} from '../src/lib/animations/stackRailNav';

test('stackRailNav', async t => {
  await t.test('defines all seven stacked landing sections in order from Studio to FAQ', () => {
    assert.equal(STACK_RAIL_SECTIONS.length, 7);
    assert.deepEqual(
      STACK_RAIL_SECTIONS.map(s => s.id),
      ['about', 'team', 'projects', 'services', 'testimonials', 'enquiry', 'faq'],
    );
    assert.equal(STACK_RAIL_SECTIONS[0].num, '01');
    assert.equal(STACK_RAIL_SECTIONS[6].num, '07');
  });

  await t.test('hides rail in the 3D hero and highlights active section with exact progress ratio inside the deck', () => {
    const heroState = resolveStackRailState('track', 1200, 8000);
    assert.equal(heroState.visible, false);
    assert.equal(heroState.activeId, 'about');
    assert.equal(heroState.progressRatio, 0);

    const studioState = resolveStackRailState('about', 8300, 8000);
    assert.equal(studioState.visible, true);
    assert.equal(studioState.activeIndex, 0);
    assert.equal(studioState.activeNum, '01');
    assert.equal(studioState.counterLabel, '01 / 07');
    assert.equal(studioState.progressRatio, 0);

    const servicesState = resolveStackRailState('services', 11028, 8000);
    assert.equal(servicesState.visible, true);
    assert.equal(servicesState.activeId, 'services');
    assert.equal(servicesState.activeIndex, 3);
    assert.equal(servicesState.activeNum, '04');
    assert.equal(servicesState.progressRatio, 0.5);

    const faqState = resolveStackRailState('faq', 14200, 8000);
    assert.equal(faqState.visible, true);
    assert.equal(faqState.activeIndex, 6);
    assert.equal(faqState.counterLabel, '07 / 07');
    assert.equal(faqState.progressRatio, 1);
  });
});
