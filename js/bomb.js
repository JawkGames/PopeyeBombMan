// Bomb placement, animated countdown fuse, remote detonation, and chain-reaction scheduling.

import { TILE_SIZE, PLAYER_DEFAULTS, SHEET_COLS, cellOf } from './config.js';

let NEXT_BOMB_ID = 1;

export class Bomb {
  constructor(gx, gy, fireRange, isRemote = false, opts = {}) {
    this.id = NEXT_BOMB_ID++;
    this.gx = gx;
    this.gy = gy;
    this.x = gx * TILE_SIZE + TILE_SIZE / 2;
    this.y = gy * TILE_SIZE + TILE_SIZE / 2;
    this.fireRange = fireRange;
    this.isRemote = isRemote;
    this.timer = opts.fuse || PLAYER_DEFAULTS.BOMB_FUSE;
    this.flameMul = opts.flameMul || 1;   // Uzun Alev gücü
    this.pierce = Boolean(opts.pierce);   // Delici Patlama gücü
    this.mine = Boolean(opts.mine);       // Mayın Bomba gücü (düşman menzile girince patlar)
    this.animTimer = 0;
    this.exploded = false;
    this.chained = false;
    this.chainTimer = 0;
    this.fuseSfxTimer = 0.25;
  }

  triggerChain(delay = PLAYER_DEFAULTS.CHAIN_DELAY) {
    if (this.exploded || this.chained) return;
    this.chained = true;
    this.chainTimer = delay;
  }

  update(dt) {
    this.animTimer += dt;
    if (this.chained) {
      this.chainTimer -= dt;
      if (this.chainTimer <= 0) return true; // explode now!
      return false;
    }
    if (!this.isRemote) {
      this.timer -= dt;
      if (this.timer <= 0) return true;
    }
    return false;
  }

  draw(ctx, bombSheet) {
    if (!bombSheet) return;
    const row = this.isRemote ? 1 : 0;
    let col = 0;
    if (this.mine && !this.chained) {
      // Mayın: menzil uyarı halkası
      const p = (this.animTimer * 1.6) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 70, 90, ${0.75 * (1 - p)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, TILE_SIZE * (0.35 + p * 0.45), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (this.chained || (!this.isRemote && this.timer < 0.7)) {
      // Rapid red-hot critical pulse!
      col = 4 + (Math.floor(this.animTimer * 14) % 2);
    } else {
      col = Math.floor(this.animTimer * 6.5) % 4;
    }
    const drawSize = TILE_SIZE * 1.12;
    const C = cellOf(bombSheet, SHEET_COLS.bombs);
    ctx.drawImage(
      bombSheet,
      col * C, row * C, C, C,
      this.x - drawSize / 2, this.y - drawSize / 2 - 2, drawSize, drawSize
    );
  }
}

export class BombManager {
  constructor() {
    this.bombs = [];
  }

  clear() {
    this.bombs = [];
  }

  countActive() {
    return this.bombs.length;
  }

  hasBombAt(gx, gy) {
    return this.bombs.some((b) => !b.exploded && b.gx === gx && b.gy === gy);
  }

  getBombAt(gx, gy) {
    return this.bombs.find((b) => !b.exploded && b.gx === gx && b.gy === gy) || null;
  }

  placeBomb(gx, gy, fireRange, maxBombs, isRemote, opts = {}) {
    if (this.bombs.length >= maxBombs) return null;
    if (this.hasBombAt(gx, gy)) return null;
    const bomb = new Bomb(gx, gy, fireRange, isRemote, opts);
    this.bombs.push(bomb);
    return bomb;
  }

  detonateOldestRemote() {
    const target = this.bombs.find((b) => !b.exploded && b.isRemote && !b.chained);
    if (!target) return null;
    target.triggerChain(0.01);
    return target;
  }

  /**
   * Returns a Set of `"gx,gy"` danger tiles threatened by currently ticking/remote bombs
   * (used by intelligent enemy AI such as Pirate Rat & Phantom Captain).
   */
  getDangerTileSet(level) {
    const danger = new Set();
    for (const b of this.bombs) {
      if (b.exploded) continue;
      for (const key of this.blastTilesOf(b, level)) danger.add(key);
    }
    return danger;
  }

  /** Bir bombanın patlama haçının kaplayacağı karolar ("gx,gy") */
  blastTilesOf(b, level) {
    const tiles = [`${b.gx},${b.gy}`];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      for (let r = 1; r <= b.fireRange; r++) {
        const tx = b.gx + dx * r;
        const ty = b.gy + dy * r;
        if (tx < 0 || ty < 0 || tx >= level.width || ty >= level.height) break;
        const cell = level.grid[ty][tx];
        if (cell === '#') break;
        tiles.push(`${tx},${ty}`);
        if (cell === 'S' && !b.pierce) break;
      }
    }
    return tiles;
  }

  update(dt, onExplode, onFuseTick) {
    const toExplode = [];
    for (const b of this.bombs) {
      if (!b.isRemote && onFuseTick) {
        b.fuseSfxTimer -= dt;
        if (b.fuseSfxTimer <= 0) {
          b.fuseSfxTimer = b.timer < 0.7 ? 0.18 : 0.42;
          onFuseTick(b);
        }
      }
      if (b.update(dt)) {
        toExplode.push(b);
      }
    }
    for (const b of toExplode) {
      if (b.exploded) continue;
      b.exploded = true;
      this.bombs = this.bombs.filter((x) => x.id !== b.id);
      if (onExplode) onExplode(b);
    }
  }

  draw(ctx, bombSheet) {
    for (const b of this.bombs) {
      b.draw(ctx, bombSheet);
    }
  }
}
