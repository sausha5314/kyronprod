import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOT_SECTION_SCRIPTS,
  ROBO_CLICK_MELODY,
  getBotSectionScript,
  computeBotBubblePlacement,
  KYRO_MARKETING_TIPS,
  getKyroMarketingTip,
} from '../src/data/botNarration';

describe('botNarration & speech bubble placement', () => {
  it('provides concise section explanations and valid robo-kid melodies for every stage', () => {
    const expectedStages = [
      'hero',
      'ribbon',
      'grid',
      'about',
      'team',
      'projects',
      'services',
      'testimonials',
      'enquiry',
      'faq',
      'footer',
    ];

    for (const id of expectedStages) {
      const script = getBotSectionScript(id);
      assert.equal(script.id, id);
      assert.ok(script.badge.length >= 3, `stage ${id} has readable badge`);
      assert.ok(script.text.length >= 24 && script.text.length <= 105, `stage ${id} concise explanation`);
      assert.ok(script.melody.length >= 2, `stage ${id} has multi-note robo-kid chirp`);
      for (const note of script.melody) {
        assert.ok(note.freq >= 350 && note.freq <= 1600, 'playful robo-kid pitch range');
        assert.ok(note.dur > 0.04 && note.dur <= 0.25, 'snappy chirp note duration');
      }
    }

    assert.ok(BOT_SECTION_SCRIPTS.about.text.includes('Kyron Productions'));
    assert.ok(BOT_SECTION_SCRIPTS.footer.text.includes('@kyron.productions'));
    assert.ok(ROBO_CLICK_MELODY.length >= 3);
  });

  it('positions the speech bubble strictly inside viewport bounds without covering the robot', () => {
    const heroPos = computeBotBubblePlacement(0, 0.56, 138, 1440, 900, 240, 68);
    assert.equal(heroPos.side, 'right');
    assert.ok(heroPos.left > 720 + 69, 'hero bubble clears right edge of centered robot');
    assert.ok(heroPos.top >= 82, 'hero bubble stays below top navbar');

    const rightDock = computeBotBubblePlacement(0.915, -0.58, 92, 1440, 900, 240, 68);
    assert.equal(rightDock.side, 'left');
    assert.ok(rightDock.left + 240 < 1440 - 60, 'right-flank bubble stays cleanly left of robot');
    assert.ok(rightDock.top + 68 <= 900 - 18, 'right-flank bubble never clips bottom');

    const leftDock = computeBotBubblePlacement(-0.915, -0.58, 90, 1440, 900, 240, 68);
    assert.equal(leftDock.side, 'right');
    assert.ok(leftDock.left >= 100, 'left-flank bubble clears right side of left-docked robot');

    const mobileHero = computeBotBubblePlacement(0, 0.52, 102, 390, 844, 232, 64);
    assert.ok(mobileHero.left >= 12 && mobileHero.left + 232 <= 378, 'mobile bubble never overflows');
  });

  it('cycles Kyro digital marketing tips with matching 3D prop keys cleanly', () => {
    assert.equal(KYRO_MARKETING_TIPS.length, 4);
    assert.equal(getKyroMarketingTip(0).propKey, 'cinema');
    assert.equal(getKyroMarketingTip(1).propKey, 'growth');
    assert.equal(getKyroMarketingTip(4).badge, KYRO_MARKETING_TIPS[0].badge);
  });
});
