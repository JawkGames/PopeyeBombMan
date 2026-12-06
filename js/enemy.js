// All 8 original nautical cartoon enemy archetypes with meaningfully differentiated grid AI & animations.

import { TILE_SIZE, ENEMY_SPECS, SHEET_COLS, cellOf } from './config.js';
import { isTileSolidForEntity } from './collision.js';

const DIRS = [
  { name: 'up',    dx: 0,  dy: -1, opp: 'down' },
  { name: 'down',  dx: 0,  dy: 1,  opp: 'up' },
  { name: 'left',  dx: -1, dy: 0,  opp: 'right' },
  { name: 'right', dx: 1,  dy: 0,  opp: 'left' },
];
const DIR_BY_NAME = Object.fromEntries(DIRS.map((d) => [d.name, d]));

let NEXT_ENEMY_ID = 1;

export class Enemy {
  constructor(type, gx, gy, instantSpawn = false) {
    this.id = NEXT_ENEMY_ID++;
    const spec = ENEMY_SPECS[type] || ENEMY_SPECS.jelly_jumper;
    this.type = spec.id;
    this.spec = spec;
    this.x = gx * TILE_SIZE + TILE_SIZE / 2;
    this.y = gy * TILE_SIZE + TILE_SIZE / 2;
    this.dir = DIRS[Math.floor(Math.random() * 4)].name;
    this.state = instantSpawn ? 'walk' : 'spawn'; // 'spawn', 'walk', 'defeat'
    this.stateTimer = 0;
    this.animTimer = Math.random() * 2;
    this.alive = true;
    this.removed = false;
    this.feintTimer = 1.2 + Math.random() * 1.8;
    this.lastDecisionTile = '';
  }

  defeat() {
    if (!this.alive) return false;
    this.alive = false;
    this.state = 'defeat';
    this.stateTimer = 0;
    return true;
  }

  _canEnterTile(gx, gy, level, bombs) {
    return !isTileSolidForEntity(gx, gy, level, bombs, {
      wallPass: this.spec.passesSoft,
      bombPass: false,
    });
  }

  /**
   * Short-horizon BFS from (sx, sy) toward player's grid tile (tx, ty),
   * optionally avoiding bomb danger tiles for smart enemies (Pirate Rat, Iron Crab, Phantom Captain).
   */
  _bfsNextDir(sx, sy, tx, ty, level, bombs, dangerSet, maxDepth = 14) {
    const queue = [];
    const visited = new Set([`${sx},${sy}`]);

    for (const d of DIRS) {
      const nx = sx + d.dx;
      const ny = sy + d.dy;
      if (!this._canEnterTile(nx, ny, level, bombs)) continue;
      if (dangerSet && dangerSet.has(`${nx},${ny}`)) continue;
      if (nx === tx && ny === ty) return d.name;
      visited.add(`${nx},${ny}`);
      queue.push({ gx: nx, gy: ny, firstDir: d.name, depth: 1 });
    }

    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      if (cur.depth >= maxDepth) continue;
      for (const d of DIRS) {
        const nx = cur.gx + d.dx;
        const ny = cur.gy + d.dy;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (!this._canEnterTile(nx, ny, level, bombs)) continue;
        if (dangerSet && dangerSet.has(key)) continue;
        if (nx === tx && ny === ty) return cur.firstDir;
        visited.add(key);
        queue.push({ gx: nx, gy: ny, firstDir: cur.firstDir, depth: cur.depth + 1 });
      }
    }
    return null;
  }

  _chooseDirectionAtTile(gx, gy, level, bombs, player, dangerSet) {
    const valid = DIRS.filter((d) => this._canEnterTile(gx + d.dx, gy + d.dy, level, bombs));
    if (valid.length === 0) return this.dir;
    if (valid.length === 1) return valid[0].name;

    const ai = this.spec.ai;
    const pTile = player ? player.getGridPos() : { gx: 1, gy: 1 };
    const safeValid = dangerSet
      ? valid.filter((d) => !dangerSet.has(`${gx + d.dx},${gy + d.dy}`))
      : valid;
    const preferPool = safeValid.length > 0 ? safeValid : valid;
    const curOpp = DIR_BY_NAME[this.dir]?.opp;
    const forwardOnly = preferPool.filter((d) => d.name !== curOpp);
    const pool = forwardOnly.length > 0 ? forwardOnly : preferPool;

    // 1. If currently standing in a bomb blast line, smart enemies flee immediately!
    if (dangerSet && dangerSet.has(`${gx},${gy}`) && ['smart_chase', 'fast_chase', 'elite_maze', 'ghost_hunt'].includes(ai)) {
      if (safeValid.length > 0) {
        return safeValid[Math.floor(Math.random() * safeValid.length)].name;
      }
    }

    // 2. Archetype-specific AI decision making
    if (ai === 'wander') {
      // Jelly Jumper: calm gentle wanderer, keeps going straight 70% of time
      if (pool.some((d) => d.name === this.dir) && Math.random() < 0.72) return this.dir;
      return pool[Math.floor(Math.random() * pool.length)].name;
    }

    if (ai === 'patrol') {
      // Crabby: brisk intersection turner, lightly steers toward Popeye on same row/col
      if (gx === pTile.gx || gy === pTile.gy) {
        const toward = pool.find(
          (d) => Math.sign(pTile.gx - gx) === d.dx && Math.sign(pTile.gy - gy) === d.dy
        );
        if (toward && Math.random() < 0.65) return toward.name;
      }
      if (valid.length >= 3 && Math.random() < 0.55) {
        const turns = pool.filter((d) => d.name !== this.dir);
        if (turns.length) return turns[Math.floor(Math.random() * turns.length)].name;
      }
      return pool.some((d) => d.name === this.dir) ? this.dir : pool[Math.floor(Math.random() * pool.length)].name;
    }

    if (ai === 'dash') {
      // Barrel Bandit: aggressive corridor runner, loves straight bursts & snapping toward Popeye
      const dist = Math.abs(pTile.gx - gx) + Math.abs(pTile.gy - gy);
      if (dist <= 7 && Math.random() < 0.6) {
        const best = this._pickGreedyDir(gx, gy, pTile.gx, pTile.gy, pool);
        if (best) return best;
      }
      if (pool.some((d) => d.name === this.dir) && Math.random() < 0.8) return this.dir;
      return pool[Math.floor(Math.random() * pool.length)].name;
    }

    if (ai === 'erratic') {
      // Octo Sneaker: unpredictable sudden turns at every opportunity!
      if (Math.random() < 0.28) {
        return preferPool[Math.floor(Math.random() * preferPool.length)].name;
      }
      const turns = pool.filter((d) => d.name !== this.dir);
      if (turns.length && Math.random() < 0.68) {
        return turns[Math.floor(Math.random() * turns.length)].name;
      }
      return pool[Math.floor(Math.random() * pool.length)].name;
    }

    if (ai === 'ghost_hunt') {
      // Sea Ghost: phases through crates, greedily stalks Popeye through blocks
      if (Math.random() < 0.72) {
        const best = this._pickGreedyDir(gx, gy, pTile.gx, pTile.gy, pool);
        if (best) return best;
      }
      return pool[Math.floor(Math.random() * pool.length)].name;
    }

    if (ai === 'smart_chase' || ai === 'fast_chase' || ai === 'elite_maze') {
      // Pirate Rat, Iron Crab, Phantom Captain: BFS maze hunter + bomb avoidance!
      const depth = ai === 'elite_maze' ? 22 : ai === 'fast_chase' ? 16 : 14;
      const chaseChance = ai === 'elite_maze' ? 0.94 : ai === 'fast_chase' ? 0.84 : 0.78;
      if (player && player.alive && Math.random() < chaseChance) {
        const bfsDir = this._bfsNextDir(gx, gy, pTile.gx, pTile.gy, level, bombs, dangerSet, depth);
        if (bfsDir) return bfsDir;
        const greedy = this._pickGreedyDir(gx, gy, pTile.gx, pTile.gy, pool);
        if (greedy) return greedy;
      }
      return pool[Math.floor(Math.random() * pool.length)].name;
    }

    return pool[Math.floor(Math.random() * pool.length)].name;
  }

  _pickGreedyDir(gx, gy, tx, ty, candidates) {
    let best = null;
    let bestDist = Infinity;
    for (const d of candidates) {
      const dist = Math.abs(gx + d.dx - tx) + Math.abs(gy + d.dy - ty);
      if (dist < bestDist) {
        bestDist = dist;
        best = d.name;
      }
    }
    return best;
  }

  update(dt, level, bombs, player, dangerSet, accessibilityMode = false) {
    this.animTimer += dt;
    this.stateTimer += dt;

    if (this.state === 'spawn') {
      if (this.stateTimer >= 0.55) {
        this.state = 'walk';
        this.stateTimer = 0;
      }
      return;
    }

    if (this.state === 'defeat') {
      if (this.stateTimer >= 0.72) {
        this.removed = true;
      }
      return;
    }

    const speedFactor = accessibilityMode ? 0.84 : 1.0;
    let remaining = this.spec.speed * speedFactor * TILE_SIZE * dt;

    // Octo Sneaker occasional mid-corridor feint!
    if (this.spec.ai === 'erratic') {
      this.feintTimer -= dt;
      if (this.feintTimer <= 0) {
        this.feintTimer = 1.4 + Math.random() * 1.8;
        const gx = Math.floor(this.x / TILE_SIZE);
        const gy = Math.floor(this.y / TILE_SIZE);
        const opp = DIR_BY_NAME[this.dir].opp;
        const oppObj = DIR_BY_NAME[opp];
        if (this._canEnterTile(gx + oppObj.dx, gy + oppObj.dy, level, bombs)) {
          this.dir = opp;
        }
      }
    }

    // Crisp tile-center-aligned grid navigation so enemies NEVER snag or overlap walls!
    let guard = 0;
    while (remaining > 0.001 && guard++ < 6) {
      const gx = Math.floor(this.x / TILE_SIZE);
      const gy = Math.floor(this.y / TILE_SIZE);
      const cx = gx * TILE_SIZE + TILE_SIZE / 2;
      const cy = gy * TILE_SIZE + TILE_SIZE / 2;
      const d = DIR_BY_NAME[this.dir];

      // Distance toward current tile center along movement axis
      const distToCenter = d.dx !== 0 ? (cx - this.x) * d.dx : (cy - this.y) * d.dy;

      if (distToCenter > 0.01 && distToCenter <= remaining) {
        // Snap exactly to tile center & evaluate intersection AI!
        this.x = cx;
        this.y = cy;
        remaining -= distToCenter;
        this.dir = this._chooseDirectionAtTile(gx, gy, level, bombs, player, dangerSet);
        this.lastDecisionTile = `${gx},${gy}`;
        const nd = DIR_BY_NAME[this.dir];
        if (!this._canEnterTile(gx + nd.dx, gy + nd.dy, level, bombs)) break;
      } else if (Math.abs(this.x - cx) < 0.6 && Math.abs(this.y - cy) < 0.6) {
        this.x = cx;
        this.y = cy;
        const tileKey = `${gx},${gy}`;
        const nextBlocked = !this._canEnterTile(gx + d.dx, gy + d.dy, level, bombs);
        if (nextBlocked || this.lastDecisionTile !== tileKey) {
          this.dir = this._chooseDirectionAtTile(gx, gy, level, bombs, player, dangerSet);
          this.lastDecisionTile = tileKey;
        }
        const nd = DIR_BY_NAME[this.dir];
        if (!this._canEnterTile(gx + nd.dx, gy + nd.dy, level, bombs)) break;
        const step = Math.min(remaining, TILE_SIZE * 0.45);
        this.x += nd.dx * step;
        this.y += nd.dy * step;
        remaining -= step;
      } else {
        // Keep moving along current axis, reversing cleanly if a bomb was placed directly ahead
        const nextGx = gx + d.dx;
        const nextGy = gy + d.dy;
        const movingPastCenter = distToCenter <= 0;
        if (movingPastCenter && !this._canEnterTile(nextGx, nextGy, level, bombs)) {
          this.x = cx;
          this.y = cy;
          this.dir = this._chooseDirectionAtTile(gx, gy, level, bombs, player, dangerSet);
          this.lastDecisionTile = `${gx},${gy}`;
          break;
        }
        const step = distToCenter > 0 ? Math.min(remaining, distToCenter) : Math.min(remaining, TILE_SIZE * 0.45);
        this.x += d.dx * step;
        this.y += d.dy * step;
        // Keep perpendicular axis aligned cleanly to corridor center
        if (d.dx !== 0) this.y = cy;
        else this.x = cx;
        remaining -= step;
      }
    }
  }

  draw(ctx, assets) {
    const sheet = assets.getImage(this.spec.sheet);
    if (!sheet) return;

    let col = 0;
    let row = 0;

    if (this.state === 'spawn') {
      row = 2;
      col = 4 + Math.min(3, Math.floor((this.stateTimer / 0.55) * 4));
    } else if (this.state === 'defeat') {
      row = 3;
      col = Math.min(7, Math.floor((this.stateTimer / 0.72) * 8));
    } else {
      const f = Math.floor(this.animTimer * (5 + this.spec.speed)) % 4;
      if (this.dir === 'down') { row = 0; col = f; }
      else if (this.dir === 'up') { row = 0; col = 4 + f; }
      else if (this.dir === 'left') { row = 1; col = f; }
      else { row = 1; col = 4 + f; }
    }

    const drawSize = TILE_SIZE * 1.14;
    const C = cellOf(sheet, SHEET_COLS.enemy);
    ctx.drawImage(
      sheet,
      col * C, row * C, C, C,
      this.x - drawSize / 2, this.y - drawSize / 2 - 2, drawSize, drawSize
    );
  }
}
