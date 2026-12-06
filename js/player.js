// Playable Popeye the Sailor entity — drives all 70 sprite sheet frames, classic NES power-ups, and responsive grid movement.

import { TILE_SIZE, PLAYER_DEFAULTS } from './config.js';
import { moveWithCornerAssist, worldToGrid } from './collision.js';
import { BoostManager } from './boosts.js';

export class Player {
  constructor(spawnGx = 1, spawnGy = 1) {
    this.boosts = new BoostManager();
    this.resetFull(spawnGx, spawnGy, false);
  }

  resetFull(spawnGx = 1, spawnGy = 1, accessibilityMode = false) {
    this.lives = accessibilityMode
      ? PLAYER_DEFAULTS.ACCESSIBILITY_LIVES
      : PLAYER_DEFAULTS.START_LIVES;
    this.maxBombs = PLAYER_DEFAULTS.START_BOMBS;
    this.fireRange = PLAYER_DEFAULTS.START_FIRE;
    this.speedLevel = 0;
    this.wallPass = false;
    this.bombPass = false;
    this.remote = false;
    this.flamePass = false;
    this.boosts.clear();
    this.spawnAt(spawnGx, spawnGy, true);
  }

  restoreFromCheckpoint(cp, spawnGx = 1, spawnGy = 1) {
    this.lives = cp.lives;
    this.applyPowers(cp);
    this.boosts.clear();
    this.spawnAt(spawnGx, spawnGy, true);
  }

  /** Yalnızca kalıcı güçleri uygular (can ve güçlendirmelere dokunmaz) */
  applyPowers(p) {
    this.maxBombs = p.maxBombs;
    this.fireRange = p.fireRange;
    this.speedLevel = p.speedLevel || 0;
    this.wallPass = Boolean(p.wallPass);
    this.bombPass = Boolean(p.bombPass);
    this.remote = Boolean(p.remote);
    this.flamePass = Boolean(p.flamePass);
    this.spinachTimer = 0;
  }

  exportCheckpointData(levelId, score) {
    return {
      level: levelId,
      score,
      lives: this.lives,
      maxBombs: this.maxBombs,
      fireRange: this.fireRange,
      speedLevel: this.speedLevel,
      wallPass: this.wallPass,
      bombPass: this.bombPass,
      remote: this.remote,
      flamePass: this.flamePass,
    };
  }

  spawnAt(gx, gy, grantSpawnShield = true) {
    this.x = gx * TILE_SIZE + TILE_SIZE / 2;
    this.y = gy * TILE_SIZE + TILE_SIZE / 2;
    this.facing = 'down';
    this.moving = false;
    this.alive = true;
    this.passingBombs = new Set();

    // Status timers
    this.spinachTimer = 0;
    this.invincibleTimer = grantSpawnShield ? PLAYER_DEFAULTS.SPAWN_INVINCIBLE : 0;

    // One-shot animation overrides
    this.actionAnim = null; // 'place_bomb', 'remote_detonate', 'spinach', 'powerup', 'damage', 'death', 'victory', 'level_clear', 'game_complete'
    this.actionTimer = 0;
    this.actionDuration = 0;
    this.animTimer = 0;
    this.expression = 'normal';
  }

  /**
   * Faithful 1985 NES Bomberman death progression rule:
   * Permanent upgrades (Bomb Capacity & Fire Power) persist across deaths;
   * Special upgrades (Speed, Wall Pass, Bomb Pass, Remote, Flame Pass) reset on death.
   */
  applyDeathUpgradeLoss() {
    this.speedLevel = 0;
    this.wallPass = false;
    this.bombPass = false;
    this.remote = false;
    this.flamePass = false;
    this.spinachTimer = 0;
  }

  // ===== Güçlendirmelerle birlikte geçerli değerler (kalıcı yükseltme + reklam gücü) =====
  get effMaxBombs() { return Math.min(10, this.maxBombs + this.boosts.sum('bombs')); }
  get effFire() { return Math.min(10, this.fireRange + this.boosts.sum('fire')); }
  get effSpeedLevel() { return Math.min(5, this.speedLevel + this.boosts.sum('speed')); }
  get effRemote() { return this.remote || this.boosts.flag('remote'); }
  get effWallPass() { return this.wallPass || this.boosts.flag('wallPass'); }
  get effBombPass() { return this.bombPass || this.boosts.flag('bombPass'); }
  get effFlamePass() { return this.flamePass || this.boosts.flag('flamePass'); }
  get hasShield() { return this.boosts.flag('shield'); }

  getSpeedPixelsPerSec() {
    const tilesPerSec = PLAYER_DEFAULTS.BASE_SPEED + this.effSpeedLevel * PLAYER_DEFAULTS.SPEED_STEP + (this.spinachTimer > 0 ? 0.55 : 0);
    return tilesPerSec * TILE_SIZE;
  }

  isInvulnerable(isBonusStage = false) {
    return isBonusStage || this.spinachTimer > 0 || this.invincibleTimer > 0 || this.hasShield;
  }

  isProtectedFromExplosions(isBonusStage = false) {
    return this.isInvulnerable(isBonusStage) || this.effFlamePass;
  }

  getGridPos() {
    return worldToGrid(this.x, this.y);
  }

  playAction(animName, duration = 0.28) {
    this.actionAnim = animName;
    this.actionTimer = 0;
    this.actionDuration = duration;
  }

  applyPowerup(type) {
    switch (type) {
      case 'bomb_up':
        this.maxBombs = Math.min(PLAYER_DEFAULTS.MAX_BOMBS, this.maxBombs + 1);
        this.playAction('powerup', 0.42);
        break;
      case 'fire_up':
        this.fireRange = Math.min(PLAYER_DEFAULTS.MAX_FIRE, this.fireRange + 1);
        this.playAction('powerup', 0.42);
        break;
      case 'speed_up':
        this.speedLevel = Math.min(PLAYER_DEFAULTS.MAX_SPEED_LEVEL, this.speedLevel + 1);
        this.playAction('powerup', 0.42);
        break;
      case 'wall_pass':
        this.wallPass = true;
        this.playAction('powerup', 0.45);
        break;
      case 'bomb_pass':
        this.bombPass = true;
        this.playAction('powerup', 0.45);
        break;
      case 'remote':
        this.remote = true;
        this.playAction('powerup', 0.45);
        break;
      case 'flame_pass':
        this.flamePass = true;
        this.playAction('powerup', 0.45);
        break;
      case 'spinach':
        this.spinachTimer = PLAYER_DEFAULTS.SPINACH_DURATION;
        this.playAction('spinach', 0.58);
        break;
      case 'extra_life':
        this.lives = Math.min(9, this.lives + 1);
        this.playAction('victory', 0.52);
        break;
      case 'treasure':
        this.playAction('powerup', 0.36);
        break;
    }
  }

  update(dt, dir, level, bombs, accessibilityMode = false, prefer = null) {
    this.animTimer += dt;
    if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
    if (this.spinachTimer > 0) this.spinachTimer = Math.max(0, this.spinachTimer - dt);
    if (this.alive) this.boosts.tick(dt);

    if (this.actionAnim) {
      this.actionTimer += dt;
      if (this.actionAnim !== 'death' && this.actionAnim !== 'level_clear' && this.actionAnim !== 'game_complete') {
        if (this.actionTimer >= this.actionDuration) {
          this.actionAnim = null;
          this.actionTimer = 0;
        }
      }
    }

    if (!this.alive) return;

    // Movement
    this.moving = false;
    if (dir) {
      const px = this.x;
      const py = this.y;
      const dist = this.getSpeedPixelsPerSec() * dt;
      const opts = {
        wallPass: this.effWallPass,
        bombPass: this.effBombPass,
        passingBombs: this.passingBombs,
        accessibilityMode,
        prefer,
      };
      let moved = moveWithCornerAssist(this, dir, dist, level, bombs, opts);
      // Gidilen yön tamamen kapalıysa ve çapraz tutuluyorsa ikinci yöne kay (köşeyi kendisi döner)
      if (prefer && Math.hypot(this.x - px, this.y - py) < dist * 0.25) {
        moved = moveWithCornerAssist(this, prefer, dist, level, bombs, { ...opts, prefer: dir }) || moved;
      }
      // Animasyon gerçekten gidilen yöne baksın (köşe kaymasında yukarı/sola gibi)
      const mx = this.x - px;
      const my = this.y - py;
      if (Math.abs(mx) + Math.abs(my) > 0.05) {
        this.facing = Math.abs(mx) >= Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
      } else {
        this.facing = dir;
      }
      this.moving = moved || true; // animate legs smoothly while pressing into obstacles too
    }

    // Update passingBombs set: remove any bomb whose tile Popeye's hitbox has completely exited!
    const half = (TILE_SIZE * PLAYER_DEFAULTS.HITBOX_RATIO) / 2;
    const minGx = Math.floor((this.x - half) / TILE_SIZE);
    const maxGx = Math.floor((this.x + half) / TILE_SIZE);
    const minGy = Math.floor((this.y - half) / TILE_SIZE);
    const maxGy = Math.floor((this.y + half) / TILE_SIZE);

    for (const bombId of [...this.passingBombs]) {
      const b = bombs.find((x) => x.id === bombId && !x.exploded);
      if (!b) {
        this.passingBombs.delete(bombId);
        continue;
      }
      const overlaps = b.gx >= minGx && b.gx <= maxGx && b.gy >= minGy && b.gy <= maxGy;
      if (!overlaps) {
        this.passingBombs.delete(bombId);
      }
    }

    // Update reactive cartoon portrait expression!
    if (!this.alive) this.expression = 'dizzy';
    else if (this.actionAnim === 'victory' || this.actionAnim === 'level_clear' || this.actionAnim === 'game_complete') this.expression = 'victory';
    else if (this.spinachTimer > 0) this.expression = 'spinach';
    else if (this.actionAnim === 'damage') this.expression = 'surprised';
    else if (this.actionAnim === 'place_bomb' || this.actionAnim === 'powerup' || this.actionAnim === 'remote_detonate') this.expression = 'grin';
    else this.expression = 'normal';
  }

  _selectFrameName(atlas, isBonusStage = false) {
    const anims = atlas.animations;
    if (this.actionAnim && anims[this.actionAnim]) {
      const seq = anims[this.actionAnim];
      if (this.actionAnim === 'death') {
        const idx = Math.min(seq.length - 1, Math.floor((this.actionTimer / Math.max(0.1, this.actionDuration)) * seq.length));
        return seq[idx];
      }
      const idx = Math.floor((this.actionTimer / Math.max(0.1, this.actionDuration)) * seq.length) % seq.length;
      return seq[idx];
    }

    if (this.spinachTimer > 0 || isBonusStage) {
      const seq = anims[`invincible_${this.facing}`] || anims.invincible_down;
      return seq[Math.floor(this.animTimer * 10) % seq.length];
    }

    if (this.moving) {
      const seq = anims[`walk_${this.facing}`] || anims.walk_down;
      return seq[Math.floor(this.animTimer * 10) % seq.length];
    }
    const seq = anims[`idle_${this.facing}`] || anims.idle_down;
    return seq[Math.floor(this.animTimer * 2.8) % seq.length];
  }

  draw(ctx, popeyeSheet, atlas, isBonusStage = false) {
    if (!popeyeSheet || !atlas) return;
    // Classic arcade blink during temporary post-spawn shield
    if (this.invincibleTimer > 0 && this.spinachTimer <= 0 && !isBonusStage) {
      if (Math.floor(this.animTimer * 18) % 2 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.55;
      } else {
        ctx.save();
      }
    } else {
      ctx.save();
    }

    // Spinach power glowing emerald/gold aura ring beneath Popeye!
    if (this.spinachTimer > 0 || isBonusStage) {
      const pulse = 22 + Math.sin(this.animTimer * 14) * 3;
      const g = ctx.createRadialGradient(this.x, this.y, 4, this.x, this.y, pulse);
      g.addColorStop(0, 'rgba(255,248,130,0.65)');
      g.addColorStop(0.6, 'rgba(56,230,115,0.35)');
      g.addColorStop(1, 'rgba(56,230,115,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reklam kalkanı: mavi-yeşil koruyucu baloncuk
    if (this.hasShield && !isBonusStage) {
      const r = 27 + Math.sin(this.animTimer * 8) * 2;
      const g2 = ctx.createRadialGradient(this.x - 6, this.y - 10, 4, this.x, this.y - 3, r);
      g2.addColorStop(0, 'rgba(255,255,255,0.10)');
      g2.addColorStop(0.75, 'rgba(107,255,149,0.18)');
      g2.addColorStop(1, 'rgba(107,255,149,0.55)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 3, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(210,255,225,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    const frameName = this._selectFrameName(atlas, isBonusStage);
    const rect = atlas.frames[frameName] || atlas.frames.idle_down_0;
    const drawSize = TILE_SIZE * 1.18;
    ctx.drawImage(
      popeyeSheet,
      rect.x, rect.y, rect.w, rect.h,
      this.x - drawSize / 2, this.y - drawSize / 2 - 4, drawSize, drawSize
    );
    ctx.restore();
  }
}
