import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBotScrollKeyframes,
  evaluateBotScrollPose,
  computeRelativeLookAt,
  clampBotHorizontalForViewport,
  type BotSectionAnchors,
} from './botScrollChoreography.ts';

const SAMPLE_ANCHORS: BotSectionAnchors = {
  trackTop: 0,
  trackScrollSpan: 7200,
  aboutY: 8200,
  teamY: 9000,
  projectsY: 9900,
  servicesY: 11200,
  testimonialsY: 12300,
  enquiryY: 13400,
  faqY: 14500,
  maxScrollY: 15600,
};

describe('botScrollChoreography', () => {
  it('places the robot cleanly in the upper-center Hero pocket above the crosshair and docks cleanly on landing sections', () => {
    const kfs = buildBotScrollKeyframes(SAMPLE_ANCHORS, false, 1440);
    const hero = evaluateBotScrollPose(0, kfs);
    const grid = evaluateBotScrollPose(SAMPLE_ANCHORS.trackScrollSpan * 0.9, kfs);
    const about = evaluateBotScrollPose(SAMPLE_ANCHORS.aboutY - 120, kfs);
    const team = evaluateBotScrollPose((SAMPLE_ANCHORS.teamY ?? 9000) - 120, kfs);
    const projects = evaluateBotScrollPose(SAMPLE_ANCHORS.projectsY - 120, kfs);
    const services = evaluateBotScrollPose(SAMPLE_ANCHORS.servicesY - 120, kfs);
    const faq = evaluateBotScrollPose(SAMPLE_ANCHORS.faqY - 120, kfs);
    const footer = evaluateBotScrollPose(SAMPLE_ANCHORS.maxScrollY, kfs);

    assert.equal(hero.activeStage, 'hero');
    assert.equal(hero.xNdc, 0);
    assert.ok(hero.yNdc >= 0.5 && hero.yNdc <= 0.62, `hero robot sits in golden pocket above crosshair (${hero.yNdc})`);
    assert.ok(hero.sizePx >= 150 && hero.sizePx <= 174, `hero size balanced between navbar and headline (${hero.sizePx})`);
    assert.ok(hero.sizePx > grid.sizePx, 'hero robot scales down gracefully when entering the 3x2 grid');

    // Grid rests cleanly in upper-right balcony
    assert.ok(grid.xNdc > 0.8 && grid.yNdc > 0.45, 'grid robot perches in upper-right balcony');

    // Landing sections use calm alternating lower-flank docks (never hovering mid-screen over headings)
    assert.equal(about.activeStage, 'about');
    assert.ok(about.xNdc > 0.78 && about.yNdc < -0.5, 'about robot docks cleanly in lower-right');
    assert.equal(team.activeStage, 'team');
    assert.ok(team.xNdc < -0.78 && team.yNdc < -0.5, 'team robot docks cleanly in lower-left');
    assert.ok(projects.xNdc > 0.78 && projects.yNdc < -0.5, 'projects robot docks cleanly in lower-right');
    assert.ok(services.xNdc < -0.78 && services.yNdc < -0.5, 'services robot docks cleanly in lower-left');
    assert.ok(faq.xNdc < -0.65 && faq.yNdc < -0.35, 'faq robot sits in lower-left pocket under sticky aside');
    assert.ok(footer.xNdc > 0.78 && footer.yNdc <= -0.7, 'footer robot finishes in lower-right corner below Studio Desk');
  });

  it('hugs the lower perimeter when crossing horizontally between lower-flank docks', () => {
    const kfs = buildBotScrollKeyframes(SAMPLE_ANCHORS, false, 1440);
    const midAboutToTeam = (SAMPLE_ANCHORS.aboutY - 120 + ((SAMPLE_ANCHORS.teamY ?? 9000) - 120)) / 2;
    const midPose = evaluateBotScrollPose(midAboutToTeam, kfs);
    assert.ok(
      midPose.yNdc <= -0.58,
      `expected lower-perimeter swoop (yNdc <= -0.58), got ${midPose.yNdc}`,
    );
  });

  it('keeps robot strictly inside viewport-safe NDC bounds on desktop, MacBook 1280px, and mobile', () => {
    for (const [isMobile, width] of [
      [false, 1440],
      [false, 1280],
      [true, 390],
    ] as const) {
      const kfs = buildBotScrollKeyframes(SAMPLE_ANCHORS, isMobile, width);
      for (let y = -100; y <= SAMPLE_ANCHORS.maxScrollY + 200; y += 350) {
        const pose = evaluateBotScrollPose(y, kfs);
        assert.ok(pose.xNdc >= -0.92 && pose.xNdc <= 0.92, `xNdc ${pose.xNdc} within safe bounds`);
        assert.ok(pose.yNdc >= -0.76 && pose.yNdc <= 0.72, `yNdc ${pose.yNdc} within safe bounds`);
        assert.ok(pose.sizePx >= 72 && pose.sizePx <= 176, `sizePx ${pose.sizePx} readable`);
      }
    }

    const clampedNarrow = clampBotHorizontalForViewport(0.98, 120, 1024, 20);
    assert.ok(clampedNarrow < 0.85, `clamps tightly on narrow viewports (${clampedNarrow})`);
  });

  it('turns the robot head toward the mouse relative to its current screen coordinates', () => {
    const lookLeft = computeRelativeLookAt(-0.5, 0.2, 0.85, -0.58, 0);
    assert.ok(lookLeft.y < -0.4, `expected negative yaw looking left, got ${lookLeft.y}`);

    const lookRight = computeRelativeLookAt(0.5, 0.2, -0.85, -0.58, 0);
    assert.ok(lookRight.y > 0.4, `expected positive yaw looking right, got ${lookRight.y}`);

    const lookUp = computeRelativeLookAt(0, 0.8, 0, -0.58, 0);
    assert.ok(lookUp.x < -0.25, `expected upward pitch (negative rotX), got ${lookUp.x}`);

    const fastScroll = computeRelativeLookAt(0, 0, 0, 0, 5000);
    assert.ok(fastScroll.x > 0.12 && fastScroll.x <= 0.58);
  });
});
