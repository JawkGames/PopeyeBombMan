// Level instance: manages live grid tiles, breaking crate animations, concealed exit & power-ups, and themed world rendering.

import { TILE_SIZE, POWERUP_SPECS, SHEET_COLS, cellOf } from './config.js';

export class Level {
  constructor(levelData) {
    this.data = levelData;
    this.id = levelData.id;
    this.world = levelData.world || 1;
    this.stage = levelData.stage || 1;
    this.isBonus = Boolean(levelData.isBonus);
    this.width = levelData.width;
    this.height = levelData.height;
    this.timeLimit = levelData.timeLimit || 200;

    // Live mutable 2D char grid
    this.grid = levelData.grid.map((row) => row.split(''));

    // Breaking obstacle animations: [{ gx, gy, timer, duration }]
    this.breakingBlocks = [];

    // Exit hatch state (campaign levels)
    this.exit = levelData.exit
      ? {
          gx: levelData.exit.x,
          gy: levelData.exit.y,
          exposed: false,
          unlocked: false,
          graceTimer: 0,
          penaltyCooldown: 0,
        }
      : null;

    // Power-ups hidden under soft blocks
    this.powerups = (levelData.powerups || []).map((p) => ({
      gx: p.x,
      gy: p.y,
      type: p.type,
      exposed: false,
      collected: false,
      destroyed: false,
      graceTimer: 0,
    }));

    this.animTime = 0;
    this.ambientParticles = this._initAmbientParticles();
  }

  _initAmbientParticles() {
    const items = [];
    // Subtle world-themed atmospheric specks (snowflakes in Frozen Harbor, glowing spores in Caves/Haunted, embers in Shipyard/Fortress)
    for (let i = 0; i < 18; i++) {
      items.push({
        x: Math.random() * this.width * TILE_SIZE,
        y: Math.random() * this.height * TILE_SIZE,
        r: 2 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * 18,
        vy: this.world === 8 ? 22 + Math.random() * 24 : -10 - Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return items;
  }

  destroySoftBlock(gx, gy) {
    if (this.grid[gy][gx] !== 'S') return null;
    this.grid[gy][gx] = '.';
    this.breakingBlocks.push({ gx, gy, timer: 0, duration: 0.34 });

    let revealed = null;
    if (this.exit && this.exit.gx === gx && this.exit.gy === gy && !this.exit.exposed) {
      this.exit.exposed = true;
      this.exit.graceTimer = 0.65; // Immune to the exact blast that uncovered it!
      revealed = { kind: 'exit' };
    }
    for (const p of this.powerups) {
      if (p.gx === gx && p.gy === gy && !p.exposed && !p.collected && !p.destroyed) {
        p.exposed = true;
        p.graceTimer = 0.65;
        revealed = { kind: 'powerup', powerup: p };
      }
    }
    return revealed;
  }

  isExitExposedAt(gx, gy) {
    return Boolean(
      this.exit &&
      this.exit.exposed &&
      this.exit.graceTimer <= 0 &&
      this.exit.penaltyCooldown <= 0 &&
      this.exit.gx === gx &&
      this.exit.gy === gy
    );
  }

  markExitPenaltyTriggered() {
    if (this.exit) this.exit.penaltyCooldown = 1.6;
  }

  getExposedPowerupAt(gx, gy) {
    return (
      this.powerups.find(
        (p) => p.exposed && !p.collected && !p.destroyed && p.gx === gx && p.gy === gy
      ) || null
    );
  }

  destroyExposedPowerup(p) {
    p.destroyed = true;
  }

  collectPowerupAt(gx, gy) {
    const p = this.getExposedPowerupAt(gx, gy);
    if (!p) return null;
    p.collected = true;
    return p;
  }

  setExitUnlocked(unlocked) {
    if (!this.exit) return false;
    const newlyUnlocked = !this.exit.unlocked && unlocked;
    this.exit.unlocked = unlocked;
    return newlyUnlocked;
  }

  getDebrisSpriteType() {
    // Match debris chunks to world obstacle art!
    if (this.world === 2 || this.world === 3 || this.world === 8) return 2; // barrel chunk
    if (this.world === 6) return 3; // cavern rock shard
    return 1; // wooden crate splinter
  }

  update(dt, reducedMotion = false) {
    this.animTime += dt;
    if (this.exit) {
      if (this.exit.graceTimer > 0) this.exit.graceTimer = Math.max(0, this.exit.graceTimer - dt);
      if (this.exit.penaltyCooldown > 0) this.exit.penaltyCooldown = Math.max(0, this.exit.penaltyCooldown - dt);
    }
    for (const p of this.powerups) {
      if (p.graceTimer > 0) p.graceTimer = Math.max(0, p.graceTimer - dt);
    }
    for (let i = this.breakingBlocks.length - 1; i >= 0; i--) {
      this.breakingBlocks[i].timer += dt;
      if (this.breakingBlocks[i].timer >= this.breakingBlocks[i].duration) {
        this.breakingBlocks.splice(i, 1);
      }
    }

    if (!reducedMotion) {
      const maxW = this.width * TILE_SIZE;
      const maxH = this.height * TILE_SIZE;
      for (const a of this.ambientParticles) {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        a.phase += dt * 2.2;
        if (a.y < -10) a.y = maxH + 10;
        if (a.y > maxH + 10) a.y = -10;
        if (a.x < -10) a.x = maxW + 10;
        if (a.x > maxW + 10) a.x = -10;
      }
    }
  }

  draw(ctx, assets, cameraX, viewWidth) {
    const tilesetKey = `tile_${this.data.tileset || `world_${this.world}`}`;
    const tilesImg = assets.getImage(tilesetKey) || assets.getImage('tile_world_1');
    const powerupsImg = assets.getImage('powerups');
    if (!tilesImg) return;
    const C = cellOf(tilesImg, SHEET_COLS.tiles);
    const PC = powerupsImg ? cellOf(powerupsImg, SHEET_COLS.powerups) : 64;

    const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 1);
    const endCol = Math.min(this.width - 1, Math.ceil((cameraX + viewWidth) / TILE_SIZE) + 1);

    // 1. Floor tiles (subtle checkerboard A/B for crisp Bomberman grid clarity!)
    for (let gy = 0; gy < this.height; gy++) {
      for (let gx = startCol; gx <= endCol; gx++) {
        const floorCol = (gx + gy) % 2;
        ctx.drawImage(
          tilesImg,
          floorCol * C, 0, C, C,
          gx * TILE_SIZE, gy * TILE_SIZE, TILE_SIZE, TILE_SIZE
        );
        // Seyrek zemin süsleri (kabuk, çatlak...) — konuma göre sabit, her karede aynı
        const h = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
        if (h % 11 === 0 && this.grid[gy][gx] !== '#') {
          ctx.drawImage(tilesImg, (6 + ((h >> 4) & 1)) * C, C, C, C, gx * TILE_SIZE, gy * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    // 1b. Blokların zemine düşen gölgesi (derinlik hissi)
    for (let gy = 1; gy < this.height; gy++) {
      for (let gx = startCol; gx <= endCol; gx++) {
        const cell = this.grid[gy][gx];
        if (cell === '#' || cell === 'S') continue;
        const above = this.grid[gy - 1][gx];
        if (above !== '#' && above !== 'S') continue;
        const x = gx * TILE_SIZE, y = gy * TILE_SIZE;
        ctx.fillStyle = 'rgba(12,20,40,0.26)'; ctx.fillRect(x, y, TILE_SIZE, 5);
        ctx.fillStyle = 'rgba(12,20,40,0.13)'; ctx.fillRect(x, y + 5, TILE_SIZE, 5);
      }
    }

    // 2. Concealed Exit Door (when exposed)
    if (this.exit && this.exit.exposed) {
      const ex = this.exit.gx * TILE_SIZE;
      const ey = this.exit.gy * TILE_SIZE;
      let col = 0; // closed brass hatch
      if (this.exit.unlocked) {
        col = 1 + (Math.floor(this.animTime * 4) % 2); // glowing pulsing emerald portal!
        ctx.save();
        const pulse = 0.35 + Math.sin(this.animTime * 6) * 0.18;
        ctx.fillStyle = `rgba(90, 255, 190, ${pulse})`;
        ctx.beginPath();
        ctx.arc(ex + TILE_SIZE / 2, ey + TILE_SIZE / 2, TILE_SIZE * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.drawImage(tilesImg, col * C, C, C, C, ex, ey, TILE_SIZE, TILE_SIZE);
    }

    // 3. Exposed Power-Ups (animated gleaming medallions!)
    if (powerupsImg) {
      const puRow = Math.floor(this.animTime * 5.5) % 4;
      for (const p of this.powerups) {
        if (!p.exposed || p.collected || p.destroyed) continue;
        const spec = POWERUP_SPECS[p.type];
        if (!spec) continue;
        const pad = 2;
        ctx.drawImage(
          powerupsImg,
          spec.col * PC, puRow * PC, PC, PC,
          p.gx * TILE_SIZE + pad, p.gy * TILE_SIZE + pad,
          TILE_SIZE - pad * 2, TILE_SIZE - pad * 2
        );
      }
    }

    // 4. Permanent walls ('#') & Destructible soft obstacles ('S') + Perimeter nautical props!
    for (let gy = 0; gy < this.height; gy++) {
      for (let gx = startCol; gx <= endCol; gx++) {
        const cell = this.grid[gy][gx];
        if (cell === '#') {
          const isBorder = gx === 0 || gy === 0 || gx === this.width - 1 || gy === this.height - 1;
          const col = isBorder ? 2 : 3;
          ctx.drawImage(
            tilesImg,
            col * C, 0, C, C,
            gx * TILE_SIZE, gy * TILE_SIZE, TILE_SIZE, TILE_SIZE
          );
          // Subtle perimeter decorations (anchor / lantern / rope) on top & bottom walls!
          if (isBorder && (gy === 0 || gy === this.height - 1) && gx > 1 && gx < this.width - 2 && gx % 6 === 2) {
            const decoCol = 3 + ((gx / 6 + gy) | 0) % 3;
            ctx.save();
            ctx.globalAlpha = 0.85;
            ctx.drawImage(
              tilesImg,
              decoCol * C, C, C, C,
              gx * TILE_SIZE + 8, gy * TILE_SIZE + 8, TILE_SIZE - 16, TILE_SIZE - 16
            );
            ctx.restore();
          }
        } else if (cell === 'S') {
          ctx.drawImage(
            tilesImg,
            4 * C, 0, C, C,
            gx * TILE_SIZE, gy * TILE_SIZE, TILE_SIZE, TILE_SIZE
          );
        }
      }
    }

    // 5. Breaking crate / barrel / rock animation frames (cols 5, 6, 7)
    for (const br of this.breakingBlocks) {
      const pct = br.timer / br.duration;
      const col = pct < 0.34 ? 5 : pct < 0.68 ? 6 : 7;
      ctx.drawImage(
        tilesImg,
        col * C, 0, C, C,
        br.gx * TILE_SIZE, br.gy * TILE_SIZE, TILE_SIZE, TILE_SIZE
      );
    }
  }

  drawAmbientOverlay(ctx, reducedMotion = false) {
    if (reducedMotion) return;
    // World-specific ambient polish (subtle enough to never harm gameplay readability!)
    if (![6, 7, 8, 9, 10].includes(this.world) && !this.isBonus) return;
    ctx.save();
    for (const a of this.ambientParticles) {
      const alpha = 0.25 + 0.2 * Math.sin(a.phase);
      if (this.world === 8) ctx.fillStyle = `rgba(255,255,255,${alpha + 0.25})`; // Snow
      else if (this.world === 6) ctx.fillStyle = `rgba(94,245,255,${alpha})`;    // Cave crystals
      else if (this.world === 7) ctx.fillStyle = `rgba(110,255,180,${alpha})`;   // Ghostly wisps
      else if (this.isBonus) ctx.fillStyle = `rgba(255,240,120,${alpha + 0.15})`;// Gold sparkles
      else ctx.fillStyle = `rgba(255,140,60,${alpha})`;                          // Shipyard/Fortress embers
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
