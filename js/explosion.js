// Cross-shaped Bomberman explosions, soft-block destruction, chain reactions, and classic risk-reward penalties.

import { TILE_SIZE, PLAYER_DEFAULTS, SHEET_COLS, cellOf } from './config.js';

export class Explosion {
  constructor(originGx, originGy, cells, isChain = false, durationMul = 1) {
    this.originGx = originGx;
    this.originGy = originGy;
    this.cells = cells; // [{ gx, gy, spriteCol }]
    this.isChain = isChain;
    this.duration = PLAYER_DEFAULTS.EXPLOSION_DURATION * durationMul;
    this.durationMul = durationMul;
    this.elapsed = 0;
    this.killCount = 0;
    this.penaltyTriggered = false;
  }

  get active() {
    return this.elapsed < this.duration;
  }

  get lethal() {
    // Ateş ekranda göründüğü sürece öldürür (sadece patlama anı değil)
    return this.elapsed < this.duration;
  }

  update(dt) {
    this.elapsed += dt;
  }

  containsTile(gx, gy) {
    return this.cells.some((c) => c.gx === gx && c.gy === gy);
  }

  /**
   * Patlama çizimi: tek parça artı (+) — yatay ve dikey çubuklar boydan boya uzanır,
   * ortada yıldızlı patlama üstte durur (kare kare 5 parça yerine).
   */
  draw(ctx, explosionSheet) {
    const T = TILE_SIZE;
    const p = Math.min(1, this.elapsed / this.duration);
    // Kalınlık: hızlı açılır, sonda incelir
    const grow = p < 0.14 ? 0.45 + (p / 0.14) * 0.55 : p > 0.7 ? 1 - ((p - 0.7) / 0.3) * 0.6 : 1;
    const alpha = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;
    const thick = T * 0.66 * grow;

    let left = this.originGx;
    let right = this.originGx;
    let top = this.originGy;
    let bottom = this.originGy;
    for (const c of this.cells) {
      if (c.gy === this.originGy) { left = Math.min(left, c.gx); right = Math.max(right, c.gx); }
      if (c.gx === this.originGx) { top = Math.min(top, c.gy); bottom = Math.max(bottom, c.gy); }
    }
    const cx = this.originGx * T + T / 2;
    const cy = this.originGy * T + T / 2;
    const inset = T * 0.1;
    const bars = [
      [left * T + inset, cy, (right + 1) * T - inset, cy],
      [cx, top * T + inset, cx, (bottom + 1) * T - inset],
    ];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    // Katmanlar: koyu kontur > turuncu > sarı > beyaz çekirdek (çubuklar birbirine kaynaşır)
    const layers = [
      [thick + 6, '#7A2A08'],
      [thick, '#FF7A1A'],
      [thick * 0.66, '#FFC233'],
      [thick * 0.36, '#FFF4B8'],
      [thick * 0.14, '#FFFFFF'],
    ];
    for (const [w, col] of layers) {
      ctx.lineWidth = Math.max(1, w);
      ctx.strokeStyle = col;
      ctx.beginPath();
      for (const [x1, y1, x2, y2] of bars) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    }
    // Ortadaki yıldızlı patlama üstte
    if (explosionSheet) {
      let row = 0;
      if (p < 0.18) row = 0;
      else if (p < 0.56) row = 1;
      else if (p < 0.8) row = 2;
      else row = 3;
      const s = T * 1.45 * (0.8 + grow * 0.2);
      const C = cellOf(explosionSheet, SHEET_COLS.explosions);
      ctx.drawImage(explosionSheet, 0, row * C, C, C, cx - s / 2, cy - s / 2, s, s);
    }
    ctx.restore();
  }
}

export class ExplosionManager {
  constructor() {
    this.explosions = [];
  }

  clear() {
    this.explosions = [];
  }

  /**
   * Compute authentic Bomberman cross blast from (gx, gy) up to fireRange.
   * Indestructible '#' stops blast before entering.
   * Destructible 'S' stops blast AFTER destroying that block.
   */
  spawnFromBomb(bomb, level, bombManager, hooks = {}) {
    const cells = [{ gx: bomb.gx, gy: bomb.gy, spriteCol: 0 }];

    // Check exposed exit & power-up on the center blast tile itself!
    if (level.isExitExposedAt(bomb.gx, bomb.gy)) {
      if (hooks.onExitBlasted) hooks.onExitBlasted(bomb.gx, bomb.gy);
    }
    const centerPu = level.getExposedPowerupAt(bomb.gx, bomb.gy);
    if (centerPu && centerPu.graceTimer <= 0) {
      level.destroyExposedPowerup(centerPu);
      if (hooks.onPowerupBlasted) hooks.onPowerupBlasted(bomb.gx, bomb.gy, centerPu);
    }

    const dirs = [
      { dx: 0, dy: -1, midCol: 2, endCol: 3 }, // up
      { dx: 0, dy: 1,  midCol: 2, endCol: 4 }, // down
      { dx: -1, dy: 0, midCol: 1, endCol: 5 }, // left
      { dx: 1, dy: 0,  midCol: 1, endCol: 6 }, // right
    ];

    for (const d of dirs) {
      for (let r = 1; r <= bomb.fireRange; r++) {
        const tx = bomb.gx + d.dx * r;
        const ty = bomb.gy + d.dy * r;
        if (tx < 0 || ty < 0 || tx >= level.width || ty >= level.height) break;

        const tile = level.grid[ty][tx];
        if (tile === '#') break;

        if (tile === 'S') {
          // Classic rule: destroying a soft obstacle STOPS that direction of the blast!
          const reveal = level.destroySoftBlock(tx, ty);
          if (hooks.onBlockDestroyed) hooks.onBlockDestroyed(tx, ty, reveal);
          if (!bomb.pierce) break;
          // Delici Patlama: sandığı kırıp yoluna devam eder
          cells.push({ gx: tx, gy: ty, spriteCol: d.midCol });
          continue;
        }

        // Trigger chain reaction if another bomb occupies this tile!
        const otherBomb = bombManager.getBombAt(tx, ty);
        if (otherBomb) {
          otherBomb.triggerChain(PLAYER_DEFAULTS.CHAIN_DELAY);
        }

        // Classic risk-reward: blasting an ALREADY exposed exit or powerup triggers penalty!
        if (level.isExitExposedAt(tx, ty)) {
          if (hooks.onExitBlasted) hooks.onExitBlasted(tx, ty);
        }
        const exposedPu = level.getExposedPowerupAt(tx, ty);
        if (exposedPu && exposedPu.graceTimer <= 0) {
          level.destroyExposedPowerup(exposedPu);
          if (hooks.onPowerupBlasted) hooks.onPowerupBlasted(tx, ty, exposedPu);
        }

        // Determine if next tile would be blocked so we draw crisp rounded endcap
        const nextX = tx + d.dx;
        const nextY = ty + d.dy;
        const nextBlocked =
          r === bomb.fireRange ||
          nextX < 0 || nextY < 0 || nextX >= level.width || nextY >= level.height ||
          level.grid[nextY][nextX] === '#' ||
          (level.grid[nextY][nextX] === 'S' && !bomb.pierce);

        cells.push({
          gx: tx,
          gy: ty,
          spriteCol: nextBlocked ? d.endCol : d.midCol,
        });
      }
    }

    const exp = new Explosion(bomb.gx, bomb.gy, cells, bomb.chained, bomb.flameMul || 1);
    this.explosions.push(exp);
    return exp;
  }

  isTileLethal(gx, gy) {
    for (const exp of this.explosions) {
      if (exp.lethal && exp.containsTile(gx, gy)) return exp;
    }
    return null;
  }

  /** Bir varlığın kutusu (yarı genişlik "half") herhangi bir yanan kareye değiyor mu */
  isBoxInLethalBlast(px, py, half) {
    const minGx = Math.floor((px - half) / TILE_SIZE);
    const maxGx = Math.floor((px + half) / TILE_SIZE);
    const minGy = Math.floor((py - half) / TILE_SIZE);
    const maxGy = Math.floor((py + half) / TILE_SIZE);
    for (let gy = minGy; gy <= maxGy; gy++) {
      for (let gx = minGx; gx <= maxGx; gx++) {
        const exp = this.isTileLethal(gx, gy);
        if (exp) return exp;
      }
    }
    return null;
  }

  isPointInLethalBlast(px, py) {
    const gx = Math.floor(px / TILE_SIZE);
    const gy = Math.floor(py / TILE_SIZE);
    return this.isTileLethal(gx, gy);
  }

  update(dt) {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const exp = this.explosions[i];
      exp.update(dt);
      if (!exp.active) this.explosions.splice(i, 1);
    }
  }

  draw(ctx, explosionSheet) {
    for (const exp of this.explosions) {
      exp.draw(ctx, explosionSheet);
    }
  }
}
