import test from 'node:test';
import assert from 'node:assert/strict';

interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
  vw: number;
  vh: number;
}

function toggleSelectedCard(currentSelected: number, clickedIndex: number): number {
  if (clickedIndex < 0) return -1;
  return currentSelected === clickedIndex ? -1 : clickedIndex;
}

function shouldShowCaseButton(
  p: number,
  hoveredIndex: number,
  selectedIndex: number,
): boolean {
  return p > 0.86 && hoveredIndex >= 0 && hoveredIndex === selectedIndex;
}

function clamp(x: number, a = 0, b = 1): number {
  return Math.min(b, Math.max(a, x));
}

function projectCaseButtonScreenPos(
  rect: GridRect,
  width: number,
  height: number,
): {sx: number; sy: number} {
  return {
    sx: clamp((0.5 + rect.x / rect.vw) * width, 76, width - 76),
    sy: clamp((0.5 - (rect.y - rect.h * 0.24) / rect.vh) * height, 56, height - 56),
  };
}

test('toggleSelectedCard selects, switches, and deselects deterministically', () => {
  assert.equal(toggleSelectedCard(-1, 2), 2);
  assert.equal(toggleSelectedCard(2, 4), 4);
  assert.equal(toggleSelectedCard(4, 4), -1);
  assert.equal(toggleSelectedCard(4, -1), -1);
});

test('shouldShowCaseButton only activates in grid state when hovered card is selected', () => {
  assert.equal(shouldShowCaseButton(0.5, 1, 1), false);
  assert.equal(shouldShowCaseButton(0.95, 1, -1), false);
  assert.equal(shouldShowCaseButton(0.95, 2, 1), false);
  assert.equal(shouldShowCaseButton(0.95, -1, 1), false);
  assert.equal(shouldShowCaseButton(0.95, 1, 1), true);
});

test('projectCaseButtonScreenPos places button inside lower card bounds for desktop and mobile', () => {
  const desktopCard: GridRect = {
    x: 0,
    y: 1.5,
    w: 2.2,
    h: 1.38,
    vw: 8.9,
    vh: 5.04,
  };
  const dPos = projectCaseButtonScreenPos(desktopCard, 1440, 900);
  assert.equal(Math.round(dPos.sx), 720);
  assert.ok(dPos.sy > 180 && dPos.sy < 450, `unexpected desktop sy: ${dPos.sy}`);

  const mobileCard: GridRect = {
    x: -1.1,
    y: 0,
    w: 1.9,
    h: 1.2,
    vw: 4.5,
    vh: 9.7,
  };
  const mPos = projectCaseButtonScreenPos(mobileCard, 390, 844);
  assert.ok(mPos.sx >= 76 && mPos.sx <= 314, `mobile sx out of clamp: ${mPos.sx}`);
  assert.ok(mPos.sy >= 56 && mPos.sy <= 788, `mobile sy out of clamp: ${mPos.sy}`);
});
