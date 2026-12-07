export interface MagneticLineInput {
  restY: number;
  halfH: number;
  minX: number;
  maxX: number;
  currentShift: number;
  side: 'above' | 'below';
}

export interface BotRotationTarget {
  x: number;
  y: number;
  z: number;
}

export function wrapTrackX(x: number, loopLen: number): number {
  if (loopLen <= 0) return x;
  const half = loopLen * 0.5;
  return ((((x + half) % loopLen) + loopLen) % loopLen) - half;
}

export function computeOvalHalfHeight(
  distX: number,
  rx: number,
  ry: number,
  padding: number,
): number {
  const absD = Math.abs(distX);
  if (rx <= 0 || absD >= rx) return 0;
  const ratio = absD / rx;
  return ry * Math.sqrt(Math.max(0, 1 - ratio * ratio)) + padding;
}

export function spanDistanceX(botX: number, minX: number, maxX: number): number {
  if (botX < minX) return minX - botX;
  if (botX > maxX) return botX - maxX;
  return 0;
}

export function computeMagneticLineShifts(
  lines: readonly MagneticLineInput[],
  botX: number,
  rx: number,
  ry: number,
  padding: number,
  dtScale = 1,
): number[] {
  const n = lines.length;
  if (n === 0) return [];

  const order = lines
    .map((line, idx) => ({ idx, distY: Math.abs(line.restY) }))
    .sort((a, b) => a.distY - b.distY)
    .map(item => item.idx);

  const nextShifts = new Array<number>(n).fill(0);
  let innerShift = 0;
  let prevOuterEdgeAbs = 0;
  let hasPrev = false;

  for (let k = 0; k < order.length; k++) {
    const idx = order[k];
    const line = lines[idx];
    const d = spanDistanceX(botX, line.minX, line.maxX);
    const keepOutH = computeOvalHalfHeight(d, rx, ry, padding);

    let need = 0;
    if (keepOutH > 0) {
      if (line.side === 'above') {
        const bottomEdge = line.restY - line.halfH;
        need = Math.max(0, keepOutH - bottomEdge);
      } else {
        const topEdge = line.restY + line.halfH;
        need = Math.max(0, keepOutH + topEdge);
      }
    }

    need = Math.max(need, innerShift);

    const baseEase = Math.max(0.1, 0.14 - 0.012 * k);
    const alpha = 1 - Math.pow(1 - baseEase, Math.max(0.25, dtScale));
    let shifted = line.currentShift + (need - line.currentShift) * alpha;

    const absRest = Math.abs(line.restY);
    if (hasPrev) {
      const minCenterAbs = prevOuterEdgeAbs + line.halfH + 0.06;
      const currentCenterAbs = absRest + shifted;
      if (currentCenterAbs < minCenterAbs) {
        shifted = Math.max(shifted, minCenterAbs - absRest);
      }
    }

    nextShifts[idx] = shifted;
    innerShift = shifted;
    prevOuterEdgeAbs = absRest + shifted + line.halfH;
    hasPrev = true;
  }

  return nextShifts;
}

export function computeBotTargetRotation(normX: number, normY: number): BotRotationTarget {
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return {
    x: clamp(normY, -0.62, 0.62),
    y: clamp(normX, -0.59, 0.59),
    z: clamp(0.2 * normX, -0.25, 0.25),
  };
}
