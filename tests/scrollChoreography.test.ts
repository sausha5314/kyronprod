import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePageScrollProgress,
  resolveActiveSection,
  formatCounterAtProgress,
  computeTransitionBridgeBlend,
} from '../src/lib/animations/scrollChoreography';

test('computePageScrollProgress maps full hero-to-footer scroll cleanly into [0, 1]', () => {
  assert.equal(computePageScrollProgress(0, 12000, 900), 0);
  assert.equal(computePageScrollProgress(11100, 12000, 900), 1);
  assert.ok(Math.abs(computePageScrollProgress(5550, 12000, 900) - 0.5) < 1e-6);
  assert.equal(computePageScrollProgress(-100, 12000, 900), 0);
  assert.equal(computePageScrollProgress(15000, 12000, 900), 1);
  assert.equal(computePageScrollProgress(200, 800, 900), 0);
});

test('resolveActiveSection highlights the right nav link as the user scrolls through sections', () => {
  const sections = [
    { id: 'track', top: 0 },
    { id: 'about', top: 8100 },
    { id: 'projects', top: 9600 },
    { id: 'services', top: 11200 },
    { id: 'testimonials', top: 12400 },
    { id: 'enquiry', top: 13400 },
  ];
  assert.equal(resolveActiveSection(0, sections), 'track');
  assert.equal(resolveActiveSection(7500, sections), 'track');
  assert.equal(resolveActiveSection(8000, sections, 140), 'about');
  assert.equal(resolveActiveSection(9520, sections, 140), 'projects');
  assert.equal(resolveActiveSection(12350, sections, 140), 'testimonials');
  assert.equal(resolveActiveSection(14000, sections, 140), 'enquiry');
});

test('formatCounterAtProgress rolls metrics cleanly from 0 to target with suffix', () => {
  assert.equal(formatCounterAtProgress(12, '+', 0), '0+');
  assert.equal(formatCounterAtProgress(12, '+', 1), '12+');
  assert.equal(formatCounterAtProgress(100, '%', 1), '100%');
  const mid = Number(formatCounterAtProgress(60, '+', 0.35).replace('+', ''));
  assert.ok(mid > 30 && mid < 60, `Expected eased mid value between 30 and 60, got ${mid}`);
});

test('computeTransitionBridgeBlend stays hidden during ribbon and reveals smoothly at settled grid', () => {
  const early = computeTransitionBridgeBlend(0.5);
  assert.equal(early.cueOpacity, 0);
  assert.equal(early.cueLiftPx, 14);

  const mid = computeTransitionBridgeBlend(0.92);
  assert.ok(mid.cueOpacity > 0.3 && mid.cueOpacity < 0.7);

  const settled = computeTransitionBridgeBlend(1.0);
  assert.equal(settled.cueOpacity, 1);
  assert.equal(settled.cueLiftPx, 0);
});
