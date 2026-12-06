// Crisp Bomberman grid collision, high-speed sub-stepping, NES corner correction, and entity overlap checks.

import { TILE_SIZE, PLAYER_DEFAULTS } from './config.js';

export function worldToGrid(px, py) {
  return {
    gx: Math.floor(px / TILE_SIZE),
    gy: Math.floor(py / TILE_SIZE),
  };
}

export function gridToWorldCenter(gx, gy) {
  return {
    x: gx * TILE_SIZE + TILE_SIZE / 2,
    y: gy * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function isTileSolidForEntity(gx, gy, level, bombs, opts = {}) {
  const {
    wallPass = false,
    bombPass = false,
    passingBombs = null,
    ignoreBombs = false,
  } = opts;

  if (gx < 0 || gy < 0 || gx >= level.width || gy >= level.height) return true;
  const cell = level.grid[gy][gx];
  if (cell === '#') return true;
  if (cell === 'S' && !wallPass) return true;

  if (!ignoreBombs && !bombPass && bombs) {
    for (const b of bombs) {
      if (!b.exploded && b.gx === gx && b.gy === gy) {
        if (passingBombs && passingBombs.has(b.id)) continue;
        return true;
      }
    }
  }
  return false;
}

export function collidesAt(cx, cy, halfSize, level, bombs, opts = {}) {
  const minGx = Math.floor((cx - halfSize) / TILE_SIZE);
  const maxGx = Math.floor((cx + halfSize) / TILE_SIZE);
  const minGy = Math.floor((cy - halfSize) / TILE_SIZE);
  const maxGy = Math.floor((cy + halfSize) / TILE_SIZE);

  for (let gy = minGy; gy <= maxGy; gy++) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      if (isTileSolidForEntity(gx, gy, level, bombs, opts)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Move Popeye smoothly with high-speed sub-stepping AND authentic NES Bomberman corner correction!
 * If the player presses perpendicularly near a corridor opening, gently slide them into alignment.
 */
export function moveWithCornerAssist(entity, dir, dist, level, bombs, opts = {}) {
  const half = (TILE_SIZE * PLAYER_DEFAULTS.HITBOX_RATIO) / 2;
  const assistMargin = TILE_SIZE * (opts.accessibilityMode ? 0.50 : PLAYER_DEFAULTS.CORNER_ASSIST);
  const maxStep = 4; // sub-stepping prevents tunneling at high movement speeds
  let remaining = dist;

  const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;

  let moved = false;

  while (remaining > 0.0001) {
    const step = Math.min(maxStep, remaining);
    remaining -= step;

    const nx = entity.x + dx * step;
    const ny = entity.y + dy * step;

    if (!collidesAt(nx, ny, half, level, bombs, opts)) {
      entity.x = nx;
      entity.y = ny;
      moved = true;
      continue;
    }

    // Blocked directly ahead — try classic Bomberman corner assist!
    const curGx = Math.floor(entity.x / TILE_SIZE);
    const curGy = Math.floor(entity.y / TILE_SIZE);
    const centerX = curGx * TILE_SIZE + TILE_SIZE / 2;
    const centerY = curGy * TILE_SIZE + TILE_SIZE / 2;

    if (dx !== 0) {
      // Moving horizontally: check if aligning to centerY opens the next tile
      const nextGx = curGx + dx;
      const offsetY = entity.y - centerY;
      if (!isTileSolidForEntity(nextGx, curGy, level, bombs, opts) && Math.abs(offsetY) <= assistMargin) {
        const slide = Math.sign(-offsetY) * Math.min(Math.abs(offsetY), step * 1.15);
        if (!collidesAt(entity.x, entity.y + slide, half, level, bombs, opts)) {
          entity.y += slide;
          moved = true;
        }
      } else {
        // Also check neighbor lane if player is clearly leaning into an adjacent open row
        // Joystick/klavye çapraz tutuluyorsa (ör. sol+yukarı) o taraftaki sıraya yönel, payı geniş tut
        const preferV = opts.prefer === 'up' ? -1 : opts.prefer === 'down' ? 1 : 0;
        const altGy = preferV ? curGy + preferV : (offsetY > 0 ? curGy + 1 : curGy - 1);
        const altCenterY = altGy * TILE_SIZE + TILE_SIZE / 2;
        const altReach = TILE_SIZE * (preferV ? 1.05 : 0.7);
        if (
          !isTileSolidForEntity(nextGx, altGy, level, bombs, opts) &&
          !isTileSolidForEntity(curGx, altGy, level, bombs, opts) &&
          Math.abs(entity.y - altCenterY) <= altReach
        ) {
          const slide = Math.sign(altCenterY - entity.y) * Math.min(Math.abs(altCenterY - entity.y), step * 1.15);
          if (!collidesAt(entity.x, entity.y + slide, half, level, bombs, opts)) {
            entity.y += slide;
            moved = true;
          }
        }
      }
    } else if (dy !== 0) {
      // Moving vertically: check if aligning to centerX opens the next tile
      const nextGy = curGy + dy;
      const offsetX = entity.x - centerX;
      if (!isTileSolidForEntity(curGx, nextGy, level, bombs, opts) && Math.abs(offsetX) <= assistMargin) {
        const slide = Math.sign(-offsetX) * Math.min(Math.abs(offsetX), step * 1.15);
        if (!collidesAt(entity.x + slide, entity.y, half, level, bombs, opts)) {
          entity.x += slide;
          moved = true;
        }
      } else {
        const preferH = opts.prefer === 'left' ? -1 : opts.prefer === 'right' ? 1 : 0;
        const altGx = preferH ? curGx + preferH : (offsetX > 0 ? curGx + 1 : curGx - 1);
        const altCenterX = altGx * TILE_SIZE + TILE_SIZE / 2;
        const altReach = TILE_SIZE * (preferH ? 1.05 : 0.7);
        if (
          !isTileSolidForEntity(altGx, nextGy, level, bombs, opts) &&
          !isTileSolidForEntity(altGx, curGy, level, bombs, opts) &&
          Math.abs(entity.x - altCenterX) <= altReach
        ) {
          const slide = Math.sign(altCenterX - entity.x) * Math.min(Math.abs(altCenterX - entity.x), step * 1.15);
          if (!collidesAt(entity.x + slide, entity.y, half, level, bombs, opts)) {
            entity.x += slide;
            moved = true;
          }
        }
      }
    }
  }

  // Clamp strictly inside inner arena perimeter as an extra safety guard
  const minCoord = TILE_SIZE + half;
  const maxCoordX = (level.width - 1) * TILE_SIZE - half;
  const maxCoordY = (level.height - 1) * TILE_SIZE - half;
  entity.x = Math.max(minCoord, Math.min(maxCoordX, entity.x));
  entity.y = Math.max(minCoord, Math.min(maxCoordY, entity.y));

  return moved;
}

export function entitiesOverlap(a, b, radiusSum = TILE_SIZE * 0.56) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy < radiusSum * radiusSum;
}
