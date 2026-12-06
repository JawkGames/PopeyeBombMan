// Core Popeye BombMan Game State Machine & Fixed-Timestep (60Hz) Simulation Loop.

import {
  TILE_SIZE, CANVAS_W, CANVAS_H, FIXED_DT, MAX_RENDER_SCALE,
  GAME_STATES, ENEMY_SPECS, POWERUP_SPECS, BOOST_SPECS, PLAYER_DEFAULTS,
} from './config.js';
import { Level } from './level.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { BombManager } from './bomb.js';
import { ExplosionManager } from './explosion.js';
import { Camera } from './camera.js';
import { ParticleSystem } from './particles.js';
import { entitiesOverlap, worldToGrid } from './collision.js';

export class Game {
  constructor({ canvas, assets, audio, input, save, i18n, ui }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.viewW = CANVAS_W;
    this._viewKey = '';
    this.frameEl = canvas.parentElement;          // .canvas-frame
    this.stageEl = this.frameEl.parentElement;    // .playfield-stage

    this.assets = assets;
    this.audio = audio;
    this.input = input;
    this.save = save;
    this.i18n = i18n;
    this.ui = ui;

    this.campaign = null;
    this.state = GAME_STATES.LOADING;
    this.stateBeforePause = GAME_STATES.PLAYING;

    this.level = null;
    this.levelIndex = 1; // 1..50
    this.pendingBonusWorld = null;

    this.player = new Player(1, 1);
    this.enemies = [];
    this.bombs = new BombManager();
    this.explosions = new ExplosionManager();
    this.camera = new Camera();
    this.particles = new ParticleSystem();

    this.campaignScore = 0;
    this.stageScore = 0;
    this.stageEnemiesDefeated = 0;
    this.timeRemaining = 200;
    this.hurryTriggered = false;
    this.timeoutTriggered = false;
    this.countdownBeepTimer = 0;
    this.bonusRespawnTimer = 0;

    this.stateTimer = 0;
    this.hudSyncTimer = 0;

    // Fixed-timestep loop state
    this._rafId = null;
    this._lastTs = 0;
    this._accumulator = 0;
    this._running = false;
  }

  init(campaignData) {
    this.campaign = campaignData;
    this.setState(GAME_STATES.MENU);
    this.startLoop();
    // Menüdeyken oyuncunun gireceği bölümü önceden indir
    const cp = this.save.data.checkpoint;
    this.assets.prefetchStage('L', cp ? cp.level : 1, (d) => this._extraEnemyTypes(d.world));
  }

  startLoop() {
    if (this._running) return;
    this._running = true;
    this._lastTs = performance.now();
    const frame = (ts) => {
      if (!this._running) return;
      const rawDt = Math.min(0.1, Math.max(0, (ts - this._lastTs) / 1000));
      this._lastTs = ts;
      this._accumulator += rawDt;

      while (this._accumulator >= FIXED_DT) {
        this.update(FIXED_DT);
        this._accumulator -= FIXED_DT;
      }

      this.render();
      this._rafId = requestAnimationFrame(frame);
    };
    this._rafId = requestAnimationFrame(frame);
  }

  setState(newState) {
    this.state = newState;
    this.stateTimer = 0;
    this.ui.onStateChange(newState, this);
  }

  // ==================== CAMPAIGN & STAGE LIFECYCLE ====================

  startNewGame() {
    const acc = this.save.getSettings().accessibilityMode;
    this.campaignScore = 0;
    this.player.resetFull(1, 1, acc);
    this.levelIndex = 1;
    this.save.saveCheckpoint(this.player.exportCheckpointData(1, 0));
    this.startCampaignLevel(1, false);
  }

  continueGame() {
    const cp = this.save.data.checkpoint;
    if (!cp) {
      this.startNewGame();
      return;
    }
    this.campaignScore = cp.score || 0;
    this.player.restoreFromCheckpoint(cp, 1, 1);
    this.startCampaignLevel(cp.level, false);
  }

  startLevelFromSelect(levelId) {
    const acc = this.save.getSettings().accessibilityMode;
    const cp = this.save.data.checkpoint;
    if (cp && cp.level === levelId) {
      this.campaignScore = cp.score;
      this.player.restoreFromCheckpoint(cp, 1, 1);
    } else {
      this._resetForLevel(levelId, acc);
    }
    this.startCampaignLevel(levelId, false);
  }

  /** Sonraki dünyalara doğrudan girerken dengeli kalsın diye temel güçlerle sıfırlar. */
  _resetWithBaseline(levelId, acc) {
    this.player.resetFull(1, 1, acc);
    if (levelId >= 6) { this.player.maxBombs = 2; this.player.fireRange = 2; }
    if (levelId >= 16) { this.player.maxBombs = 3; this.player.fireRange = 3; this.player.speedLevel = 1; }
    if (levelId >= 31) { this.player.maxBombs = 4; this.player.fireRange = 4; this.player.remote = true; }
    this.campaignScore = 0;
  }

  /** O bölüme daha önce gelindiyse o andaki güçlerle, gelinmediyse temel güçlerle başlatır (can: başlangıç canı) */
  _resetForLevel(levelId, acc) {
    const p = this.save.getLevelPowers(levelId);
    if (!p) return this._resetWithBaseline(levelId, acc);
    this.player.resetFull(1, 1, acc);
    this.player.restoreFromCheckpoint({ ...p, lives: this.player.lives }, 1, 1);
    this.campaignScore = 0;
  }

  /** Reklamsız devam: ulaşılan dünyanın ilk bölümünden, puan sıfır, temel güçlerle. */
  restartWorld() {
    const world = (this.level && this.level.world) || 1;
    const first = (world - 1) * 5 + 1;
    this._resetForLevel(first, this.save.getSettings().accessibilityMode);
    this.levelIndex = first;
    this.save.saveCheckpoint(this.player.exportCheckpointData(first, 0));
    this.startCampaignLevel(first, false);
  }

  /** Bölüm/bonusun verisini ve görsellerini hazırlar (önbellekteyse anında). Yeni bir istek eskisini geçersiz kılar. */
  async _loadStage(kind, id) {
    const token = (this._stageToken = (this._stageToken || 0) + 1);
    this._stageLoading = true; // yüklenirken simülasyon durur (ölüm/geçiş tekrar tetiklenmesin)
    const slow = setTimeout(() => this.ui.setStageLoading(true), 150);
    try {
      const data = await this.assets.prepareStage(kind, id, (d) => this._extraEnemyTypes(d.world));
      return token === this._stageToken ? data : null;
    } catch (err) {
      console.error('[PopeyeBombMan] Bölüm yüklenemedi:', err);
      if (token === this._stageToken) this.ui.showStageLoadError(() => (kind === 'L' ? this.startCampaignLevel(id) : this.startBonusStage(id)));
      return null;
    } finally {
      clearTimeout(slow);
      if (token === this._stageToken) {
        this._stageLoading = false;
        this.ui.setStageLoading(false);
      }
    }
  }

  /** Bölümde sonradan çıkabilecek düşmanlar (ceza + süre bitti takviyesi) — görselleri önceden insin */
  _extraEnemyTypes(world) {
    return [this._getPenaltyEnemyType(world), world >= 4 ? 'phantom_captain' : 'iron_crab'];
  }

  /** Oynanan bölüm sırasında bir sonrakini arka planda indir */
  _prefetchNext() {
    const extra = (d) => this._extraEnemyTypes(d.world);
    if (this.level.isBonus) {
      this.assets.prefetchStage('L', Math.min(50, this.level.world * 5 + 1), extra);
    } else {
      if (this.levelIndex % 5 === 0 && this.levelIndex < 50) this.assets.prefetchStage('B', this.level.world, extra);
      if (this.levelIndex < 50) this.assets.prefetchStage('L', this.levelIndex + 1, extra);
    }
  }

  async startCampaignLevel(levelId, resetLifeUpgrades = false) {
    const lvData = await this._loadStage('L', levelId);
    if (!lvData) return;
    this.levelIndex = lvData.id;
    this.pendingBonusWorld = null;
    this.level = new Level(lvData);
    this.bombs.clear();
    this.explosions.clear();
    this.particles.clear();
    this.input.clearAll();

    if (resetLifeUpgrades) {
      // Bölüm baştan: bölüme gelindiğindeki güçler geri gelir, bölüm içinde alınanlar gider
      const arrival = this.save.getLevelPowers(levelId);
      if (arrival) this.player.applyPowers(arrival);
      else this.player.applyDeathUpgradeLoss();
    }
    this.player.boosts.onStageStart(`L${lvData.id}`);
    this.player.spawnAt(lvData.playerSpawn.x, lvData.playerSpawn.y, true);

    this.enemies = lvData.enemies.map((e) => new Enemy(e.type, e.x, e.y, true));
    this.stageScore = 0;
    this.stageEnemiesDefeated = 0;
    const acc = this.save.getSettings().accessibilityMode;
    this.timeRemaining = this.level.timeLimit + (acc ? 60 : 0);
    this.hurryTriggered = false;
    this.timeoutTriggered = false;
    this.countdownBeepTimer = 0;

    this.camera.configure(this.level.width, this.level.height);
    this._viewKey = '';
    this._syncView();
    this.camera.update(this.player.x, this.player.y, FIXED_DT, true);

    this.audio.setTempoMultiplier(1.0);
    this.audio.playMusic(lvData.music, true);

    const cpData = this.player.exportCheckpointData(this.levelIndex, this.campaignScore);
    if (!resetLifeUpgrades) this.save.saveLevelPowers(this.levelIndex, cpData); // ölümle kaybedilenleri buraya yazma
    this.save.saveCheckpoint(cpData);
    this.setState(GAME_STATES.STAGE_INTRO);
    this.ui.syncHud(this);
    this._prefetchNext();
  }

  async startBonusStage(worldId) {
    const bData = await this._loadStage('B', worldId);
    if (!bData) return;
    this.level = new Level(bData);
    this.bombs.clear();
    this.explosions.clear();
    this.particles.clear();
    this.input.clearAll();

    // Ensure Popeye has lively multi-bomb firepower during Bonus Stage fun!
    this.player.maxBombs = Math.max(2, this.player.maxBombs);
    this.player.fireRange = Math.max(2, this.player.fireRange);
    this.player.boosts.onStageStart(`B${worldId}`);
    this.player.spawnAt(bData.playerSpawn.x, bData.playerSpawn.y, false);

    this.enemies = bData.enemies.map((e) => new Enemy(e.type, e.x, e.y, false));
    this.stageScore = 0;
    this.stageEnemiesDefeated = 0;
    this.timeRemaining = bData.timeLimit;
    this.hurryTriggered = false;
    this.timeoutTriggered = false;
    this.bonusRespawnTimer = 0.8;

    this.camera.configure(this.level.width, this.level.height);
    this._viewKey = '';
    this._syncView();
    this.camera.update(this.player.x, this.player.y, FIXED_DT, true);

    this.audio.setTempoMultiplier(1.0);
    this.audio.playMusic('bonus', true);
    this.setState(GAME_STATES.BONUS_INTRO);
    this.ui.syncHud(this);
    this._prefetchNext();
  }

  restartCurrentStage() {
    if (this.level && this.level.isBonus) {
      this.startBonusStage(this.level.world);
    } else {
      this.startCampaignLevel(this.levelIndex, false);
    }
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.BONUS_PLAYING) {
      this.stateBeforePause = this.state;
      this.input.clearAll();
      this.audio.playSfx('button_click');
      this.setState(GAME_STATES.PAUSED);
    } else if (this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.BOOST_MENU) {
      this.audio.playSfx('button_click');
      this.setState(this.stateBeforePause);
    }
  }

  // ==================== REKLAMLA GÜÇLENDİRME ====================

  openBoostMenu() {
    if (this.state !== GAME_STATES.PLAYING && this.state !== GAME_STATES.BONUS_PLAYING) return;
    this.stateBeforePause = this.state;
    this.input.clearAll();
    this.audio.playSfx('button_click');
    this.setState(GAME_STATES.BOOST_MENU);
  }

  closeBoostMenu() {
    if (this.state === GAME_STATES.BOOST_MENU) this.setState(this.stateBeforePause);
  }

  _stageKey() {
    return this.level && this.level.isBonus ? `B${this.level.world}` : `L${this.levelIndex}`;
  }

  /** Reklam izlendikten sonra ödülü uygular. mode: 'long' | 'short' */
  grantBoost(id, mode) {
    const spec = BOOST_SPECS[id];
    if (!spec) return;
    const settings = this.save.getSettings();
    if (spec.instant) {
      const amount = spec.instant[mode];
      if (id === 'extra_life') {
        this.player.lives = Math.min(9, this.player.lives + amount);
        this.audio.playSfx('extra_life');
        this.particles.spawnFloatingText(this.player.x, this.player.y - 30, `+${amount} ${this.i18n.t('lives').toUpperCase()}`, '#FF85C2', 1.25);
      } else if (id === 'add_time') {
        this.timeRemaining += amount;
        if (this.timeRemaining > 30) {
          this.hurryTriggered = false;
          this.audio.setTempoMultiplier(1.0);
        }
        this.audio.playSfx('powerup', 1.1);
        this.particles.spawnFloatingText(this.player.x, this.player.y - 30, `+${amount}s`, '#7FD3FF', 1.25);
      }
    } else {
      this.player.boosts.grant(id, mode, this._stageKey());
      this.audio.playSfx('spinach', 1.15, 0.8);
      this.particles.spawnFloatingText(this.player.x, this.player.y - 30, this.i18n.t(`boosts.${id}.name`), spec.color, 1.2);
    }
    this.player.playAction('powerup', 0.42);
    this.particles.spawnSparkles(this.player.x, this.player.y, 14, 5, settings.reducedMotion);
    if (!this.level.isBonus) this.save.saveCheckpoint(this.player.exportCheckpointData(this.levelIndex, this.campaignScore));
    this.ui.syncHud(this);
  }

  /** Uzun ödüllü reklam: öldüğün yerden, o anki bölüm durumuyla devam (düşmanlar, sandıklar, süre aynen) */
  reviveHere() {
    if (this.state !== GAME_STATES.GAME_OVER || !this.level) return;
    if (this._gameOverCp) this.save.saveCheckpoint(this._gameOverCp);
    const { gx, gy } = this.player.getGridPos();
    this.player.lives = 1;
    this.player.spawnAt(gx, gy, true);
    this.player.invincibleTimer = PLAYER_DEFAULTS.SPAWN_INVINCIBLE * 1.4; // etraf ateşliyse kaçma payı
    this.input.clearAll();
    this.audio.setTempoMultiplier(this.hurryTriggered ? 1.22 : 1.0);
    this.audio.playMusic(this.level.data.music, true);
    this.setState(this.level.isBonus ? GAME_STATES.BONUS_PLAYING : GAME_STATES.PLAYING);
    this.ui.syncHud(this);
  }

  /** Kısa ödüllü reklam: 1 canla bu bölümün başından */
  continueAfterAd() {
    if (this._gameOverCp) this.save.saveCheckpoint(this._gameOverCp);
    this.player.lives = 1;
    this.startCampaignLevel(this.levelIndex, true);
  }

  returnToMainMenu() {
    this.input.clearAll();
    this.audio.setTempoMultiplier(1.0);
    this.audio.playMusic('main_menu');
    this.setState(GAME_STATES.MENU);
  }

  // ==================== FIXED-TIMESTEP SIMULATION ====================

  update(dt) {
    if (this._stageLoading) return;
    this.stateTimer += dt;
    this.input.update(dt);

    if (this.state === GAME_STATES.STAGE_INTRO) {
      this.particles.update(dt);
      if (this.stateTimer >= 1.75) {
        this.setState(GAME_STATES.PLAYING);
      }
      return;
    }

    if (this.state === GAME_STATES.BONUS_INTRO) {
      this.particles.update(dt);
      if (this.stateTimer >= 1.75) {
        this.setState(GAME_STATES.BONUS_PLAYING);
      }
      return;
    }

    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.BONUS_PLAYING) {
      this._updateGameplay(dt, this.state === GAME_STATES.BONUS_PLAYING);
      return;
    }

    if (this.state === GAME_STATES.PLAYER_DYING) {
      const settings = this.save.getSettings();
      this.player.update(dt, null, this.level, this.bombs.bombs, settings.accessibilityMode);
      this.explosions.update(dt);
      this.particles.update(dt);
      if (this.stateTimer >= 1.55) {
        this._resolvePlayerDeath();
      }
      return;
    }

    if (this.state === GAME_STATES.LEVEL_CLEAR || this.state === GAME_STATES.CAMPAIGN_VICTORY || this.state === GAME_STATES.BONUS_COMPLETE) {
      const settings = this.save.getSettings();
      this.player.update(dt, null, this.level, [], settings.accessibilityMode);
      this.particles.update(dt);
      return;
    }
  }

  _updateGameplay(dt, isBonus) {
    const settings = this.save.getSettings();

    // 1. Timer countdown & classic warnings/reinforcements
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (!isBonus && !this.hurryTriggered && this.timeRemaining <= 30 && this.timeRemaining > 0) {
      this.hurryTriggered = true;
      this.audio.setTempoMultiplier(1.22);
      this.audio.playSfx('countdown_warn');
      this.particles.spawnFloatingText(this.player.x, this.player.y - 28, this.i18n.t('hurryUp'), '#FF6B4A', 1.25);
    }
    if (this.timeRemaining <= 10 && this.timeRemaining > 0) {
      this.countdownBeepTimer -= dt;
      if (this.countdownBeepTimer <= 0) {
        this.countdownBeepTimer = 1.0;
        this.audio.playSfx('countdown_warn', 1.15, 0.65);
      }
    }
    if (this.timeRemaining <= 0) {
      if (isBonus) {
        this._finishBonusStage();
        return;
      } else if (!this.timeoutTriggered) {
        this.timeoutTriggered = true;
        this._spawnTimeoutReinforcements();
      }
    }

    // 2. Player movement & bomb/remote inputs
    const dir = this.input.getDirection();
    this.player.update(dt, dir, this.level, this.bombs.bombs, settings.accessibilityMode, this.input.getSecondaryDirection());

    if (this.input.consumeBomb()) {
      this._tryPlaceBomb();
    }
    if (this.input.consumeRemote() && this.player.effRemote) {
      const det = this.bombs.detonateOldestRemote();
      if (det) {
        this.player.playAction('remote_detonate', 0.25);
        this.audio.playSfx('button_click', 1.25);
      }
    }

    // 3a. Mayın Bomba: menzile düşman girerse hemen patlar
    for (const b of this.bombs.bombs) {
      if (!b.mine || b.exploded || b.chained) continue;
      const tiles = new Set(this.bombs.blastTilesOf(b, this.level));
      // Popeye menzildeyse (ve korumasızsa) mayın beklesin, onu yakmasın
      const pg = this.player.getGridPos();
      if (this.player.alive && !this.player.isProtectedFromExplosions(isBonus) && tiles.has(`${pg.gx},${pg.gy}`)) continue;
      for (const en of this.enemies) {
        if (!en.alive) continue;
        const eg = worldToGrid(en.x, en.y);
        if (tiles.has(`${eg.gx},${eg.gy}`)) {
          b.triggerChain(0.05);
          break;
        }
      }
    }

    // 3. Bombs update & detonation
    this.bombs.update(
      dt,
      (bomb) => this._handleBombExplode(bomb, isBonus),
      () => this.audio.playSfx('bomb_fuse', 1.0, 0.28)
    );

    // 4. Explosions update
    this.explosions.update(dt);

    // 5. Level tile animations
    this.level.update(dt, settings.reducedMotion);

    // 6. Enemies AI & blast damage
    const dangerSet = this.bombs.getDangerTileSet(this.level);
    const frozen = this.player.boosts.flag('freeze');
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (!frozen || en.state !== 'walk') {
        en.update(dt, this.level, this.bombs.bombs, this.player, dangerSet, settings.accessibilityMode);
      }

      if (en.alive && en.state === 'walk') {
        // Düşman ateşe değdiği an ölür (gövdesinin bir kısmı yanan kareye girse yeter)
        const hitExp = this.explosions.isBoxInLethalBlast(en.x, en.y, TILE_SIZE * 0.3);
        if (hitExp) {
          this._defeatEnemy(en, hitExp, isBonus);
        } else if (!frozen && this.player.alive && entitiesOverlap(this.player, en, TILE_SIZE * 0.54)) {
          if (this.player.spinachTimer > 0 && !isBonus) {
            // Spinach power knocks enemies out on contact? Keep classic Bomberman fairness: invulnerable to contact!
            // Popeye passes safely right through enemies while gleaming with Spinach invincibility!
          } else if (!this.player.isInvulnerable(isBonus)) {
            this._killPlayer();
            return;
          }
        }
      }

      if (en.removed) {
        this.enemies.splice(i, 1);
      }
    }

    // 7. Bonus stage continuous wave respawning!
    if (isBonus) {
      const maxSimultaneous = this.level.data.maxSimultaneousEnemies || 10;
      if (this.enemies.filter((e) => e.alive).length < maxSimultaneous) {
        this.bonusRespawnTimer -= dt;
        if (this.bonusRespawnTimer <= 0) {
          this.bonusRespawnTimer = 0.75;
          this._spawnBonusEnemy();
        }
      }
    }

    // 8. Check Popeye vs active lethal explosions
    if (this.player.alive && !this.player.isProtectedFromExplosions(isBonus)) {
      if (this.explosions.isPointInLethalBlast(this.player.x, this.player.y)) {
        this._killPlayer();
        return;
      }
    }

    // 9. Collect power-ups on Popeye's current tile
    const pTile = this.player.getGridPos();
    const collected = this.level.collectPowerupAt(pTile.gx, pTile.gy);
    if (collected) {
      this._handlePowerupCollected(collected);
    }

    // 10. Check if all enemies defeated -> unlock Exit Hatch!
    if (!isBonus) {
      const aliveEnemies = this.enemies.filter((e) => e.alive).length;
      if (aliveEnemies === 0 && this.level.exit) {
        const newlyOpened = this.level.setExitUnlocked(true);
        if (newlyOpened) {
          this.audio.playSfx('exit_activate');
          if (this.level.exit.exposed) {
            this.particles.spawnSparkles(
              this.level.exit.gx * TILE_SIZE + TILE_SIZE / 2,
              this.level.exit.gy * TILE_SIZE + TILE_SIZE / 2,
              12, 4, settings.reducedMotion
            );
          }
          this.particles.spawnFloatingText(
            this.player.x, this.player.y - 30,
            this.i18n.t('exitUnlocked'), '#6BFFAA', 1.15
          );
        }

        // Check if Popeye stepped onto the open glowing Exit Hatch!
        if (
          this.level.exit.exposed &&
          this.level.exit.unlocked &&
          pTile.gx === this.level.exit.gx &&
          pTile.gy === this.level.exit.gy
        ) {
          const ex = this.level.exit.gx * TILE_SIZE + TILE_SIZE / 2;
          const ey = this.level.exit.gy * TILE_SIZE + TILE_SIZE / 2;
          if (Math.hypot(this.player.x - ex, this.player.y - ey) < TILE_SIZE * 0.42) {
            this._completeCampaignLevel();
            return;
          }
        }
      }
    }

    // 11. Particles & camera
    this.particles.update(dt);
    this.camera.update(this.player.x, this.player.y, dt, false);

    // 12. Throttled HUD refresh (10 Hz)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.ui.syncHud(this);
    }
  }

  _tryPlaceBomb() {
    if (!this.player.alive) return;
    const { gx, gy } = this.player.getGridPos();
    // Cannot place bomb inside a solid wall or soft crate (even if Wall Pass active!)
    if (this.level.grid[gy][gx] !== '.') return;
    const bst = this.player.boosts;
    const bomb = this.bombs.placeBomb(
      gx, gy,
      this.player.effFire,
      this.player.effMaxBombs,
      this.player.effRemote,
      {
        fuse: bst.best('fuse', Math.min),
        flameMul: bst.best('flameMul') || 1,
        pierce: bst.flag('pierce'),
        mine: bst.flag('mine'),
      }
    );
    if (bomb) {
      this.player.passingBombs.add(bomb.id);
      this.player.playAction('place_bomb', 0.22);
      this.audio.playSfx('bomb_place');
      this.ui.syncHud(this);
    }
  }

  _handleBombExplode(bomb, isBonus) {
    const settings = this.save.getSettings();
    const isChain = bomb.chained;
    this.audio.playSfx(isChain ? 'chain_explosion' : 'explosion');
    this.camera.triggerShake(isChain ? 7.5 : 5, isChain ? 0.26 : 0.2, settings);
    if (isChain) this.input.vibrate(28);
    else this.input.vibrate(18);

    const exp = this.explosions.spawnFromBomb(bomb, this.level, this.bombs, {
      onBlockDestroyed: (tx, ty, revealed) => {
        const px = tx * TILE_SIZE + TILE_SIZE / 2;
        const py = ty * TILE_SIZE + TILE_SIZE / 2;
        this.audio.playSfx('crate_break', 0.92 + Math.random() * 0.18, 0.72);
        this.particles.spawnDebris(px, py, this.level.getDebrisSpriteType(), 6, settings.reducedMotion);
        this.addScore(10);

        if (revealed && revealed.kind === 'exit') {
          this.audio.playSfx('exit_discover');
          this.particles.spawnSparkles(px, py, 10, 4, settings.reducedMotion);
          this.particles.spawnFloatingText(px, py - 14, this.i18n.t('exitFound'), '#78FFF6', 1.05);
        } else if (revealed && revealed.kind === 'powerup') {
          this.particles.spawnSparkles(px, py, 8, 4, settings.reducedMotion);
        }
      },
      onExitBlasted: (tx, ty) => {
        if (isBonus) return;
        this.level.markExitPenaltyTriggered();
        const px = tx * TILE_SIZE + TILE_SIZE / 2;
        const py = ty * TILE_SIZE + TILE_SIZE / 2;
        this.audio.playSfx('enemy_spawn');
        this.particles.spawnFloatingText(px, py - 16, this.i18n.t('exitPenalty'), '#FF644E', 1.05);
        const penaltyType = this._getPenaltyEnemyType(this.level.world);
        const count = this.level.world >= 6 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          this.enemies.push(new Enemy(penaltyType, tx, ty, false));
        }
        this.level.setExitUnlocked(false);
        this.ui.syncHud(this);
      },
      onPowerupBlasted: (tx, ty) => {
        const px = tx * TILE_SIZE + TILE_SIZE / 2;
        const py = ty * TILE_SIZE + TILE_SIZE / 2;
        this.audio.playSfx('enemy_spawn');
        this.particles.spawnSmoke(px, py, 5, settings.reducedMotion);
        this.particles.spawnFloatingText(px, py - 16, this.i18n.t('itemDestroyed'), '#FF9F45', 1.0);
        const penaltyType = this._getPenaltyEnemyType(this.level.world);
        for (let k = 0; k < 2; k++) {
          this.enemies.push(new Enemy(penaltyType, tx, ty, false));
        }
        this.level.setExitUnlocked(false);
        this.ui.syncHud(this);
      },
    });

    // Smoke puff at explosion center
    this.particles.spawnSmoke(bomb.x, bomb.y, 4, settings.reducedMotion);
    return exp;
  }

  _getPenaltyEnemyType(world) {
    if (world <= 2) return 'crabby';
    if (world <= 4) return 'barrel_bandit';
    if (world <= 6) return 'pirate_rat';
    if (world <= 8) return 'iron_crab';
    return 'phantom_captain';
  }

  _defeatEnemy(enemy, explosion, isBonus) {
    if (!enemy.defeat()) return;
    const settings = this.save.getSettings();
    explosion.killCount++;
    this.stageEnemiesDefeated++;

    // Classic NES Bomberman multi-kill multiplier (1x, 2x, 4x, 8x) + chain reaction bonus!
    const mult = Math.min(8, Math.pow(2, explosion.killCount - 1));
    const chainMult = explosion.isChain ? 1.5 : 1.0;
    const bonusMult = isBonus ? 1.5 : 1.0;
    const pts = Math.round(enemy.spec.score * mult * chainMult * bonusMult);

    this.addScore(pts);
    this.audio.playSfx('enemy_defeat', Math.min(1.4, 1 + (explosion.killCount - 1) * 0.12));
    this.particles.spawnSparkles(enemy.x, enemy.y, 7, 4, settings.reducedMotion);

    const label = explosion.killCount >= 2 ? `+${pts} (${mult}x ${this.i18n.t('comboText')})` : `+${pts}`;
    this.particles.spawnFloatingText(enemy.x, enemy.y - 12, label, explosion.killCount >= 2 ? '#FFE84D' : '#FFFFFF', explosion.killCount >= 2 ? 1.15 : 0.95);
    this.ui.syncHud(this);
  }

  _handlePowerupCollected(p) {
    const spec = POWERUP_SPECS[p.type];
    const settings = this.save.getSettings();
    const px = p.gx * TILE_SIZE + TILE_SIZE / 2;
    const py = p.gy * TILE_SIZE + TILE_SIZE / 2;

    this.player.applyPowerup(p.type);
    this.addScore(spec ? spec.score : 200);

    if (p.type === 'spinach') {
      this.audio.playSfx('spinach');
      this.particles.spawnSparkles(px, py, 14, 5, settings.reducedMotion);
      this.particles.spawnFloatingText(px, py - 18, this.i18n.t('spinachShout'), '#6BFF95', 1.25);
    } else if (p.type === 'extra_life') {
      this.audio.playSfx('extra_life');
      this.particles.spawnSparkles(px, py, 12, 4, settings.reducedMotion);
      this.particles.spawnFloatingText(px, py - 18, this.i18n.t('extraLifeUp'), '#FF85C2', 1.25);
    } else if (p.type === 'treasure') {
      this.audio.playSfx('powerup', 1.15);
      this.particles.spawnSparkles(px, py, 14, 4, settings.reducedMotion);
      this.particles.spawnFloatingText(px, py - 18, '+2000!', '#FFE44D', 1.25);
    } else {
      this.audio.playSfx('powerup');
      this.particles.spawnSparkles(px, py, 10, 4, settings.reducedMotion);
      const puName = this.i18n.t(`powerups.${p.type}.name`);
      this.particles.spawnFloatingText(px, py - 18, puName, '#78F5FF', 1.05);
    }
    this.ui.syncHud(this);
  }

  _spawnTimeoutReinforcements() {
    const settings = this.save.getSettings();
    this.audio.playSfx('enemy_spawn', 0.85);
    this.camera.triggerShake(7, 0.3, settings);
    this.particles.spawnFloatingText(this.player.x, this.player.y - 30, this.i18n.t('timesUp'), '#FF4D4D', 1.25);

    const pTile = this.player.getGridPos();
    const candidates = [];
    for (let y = 1; y < this.level.height - 1; y++) {
      for (let x = 1; x < this.level.width - 1; x++) {
        if (this.level.grid[y][x] === '.' && Math.abs(x - pTile.gx) + Math.abs(y - pTile.gy) >= 6) {
          candidates.push({ x, y });
        }
      }
    }
    const reinforceType = this.level.world >= 4 ? 'phantom_captain' : 'iron_crab';
    for (let i = 0; i < 4 && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const spot = candidates.splice(idx, 1)[0];
      this.enemies.push(new Enemy(reinforceType, spot.x, spot.y, false));
    }
    this.level.setExitUnlocked(false);
    this.ui.syncHud(this);
  }

  _spawnBonusEnemy() {
    const pTile = this.player.getGridPos();
    const pool = this.level.data.enemyTypes || ['jelly_jumper', 'crabby'];
    const open = [];
    for (let y = 1; y < this.level.height - 1; y++) {
      for (let x = 1; x < this.level.width - 1; x++) {
        if (this.level.grid[y][x] === '.' && Math.abs(x - pTile.gx) + Math.abs(y - pTile.gy) >= 4) {
          open.push({ x, y });
        }
      }
    }
    if (!open.length) return;
    const spot = open[Math.floor(Math.random() * open.length)];
    const type = pool[Math.floor(Math.random() * pool.length)];
    this.enemies.push(new Enemy(type, spot.x, spot.y, false));
    this.audio.playSfx('enemy_spawn', 1.1, 0.45);
  }

  _killPlayer() {
    if (!this.player.alive) return;
    const settings = this.save.getSettings();
    this.player.alive = false;
    this.player.playAction('death', 1.45);
    this.audio.playSfx('player_damage');
    this.audio.playSfx('player_defeat');
    this.camera.triggerShake(8, 0.35, settings);
    this.input.vibrate(80);
    this.input.clearAll();
    this.setState(GAME_STATES.PLAYER_DYING);
  }

  _resolvePlayerDeath() {
    this.player.lives--;
    if (this.player.lives > 0) {
      // Bölüm başından, bölüme gelindiğindeki güçlerle
      this.startCampaignLevel(this.levelIndex, true);
    } else {
      // Game Over! Kayıt silinir; reklamla devam edilirse geri yüklenir
      this._gameOverCp = this.save.data.checkpoint ? { ...this.save.data.checkpoint } : null;
      this.save.clearCheckpoint();
      this.save.recordHighScore(this.campaignScore, this.levelIndex);
      this.audio.setTempoMultiplier(1.0);
      this.audio.playMusic('gameover', true);
      this.setState(GAME_STATES.GAME_OVER);
    }
  }

  _completeCampaignLevel() {
    const settings = this.save.getSettings();
    const timeBonus = Math.floor(this.timeRemaining) * 15;
    this.addScore(timeBonus);

    const thresholds = this.level.data.starThresholds || [500, 1500, 2600];
    let stars = 1;
    if (this.stageScore >= thresholds[1]) stars = 2;
    if (this.stageScore >= thresholds[2]) stars = 3;

    this.lastClearSummary = {
      levelId: this.levelIndex,
      world: this.level.world,
      stage: this.level.stage,
      stageScore: this.stageScore,
      timeBonus,
      enemiesDefeated: this.stageEnemiesDefeated,
      stars,
      triggersBonusWorld: this.levelIndex % 5 === 0 && this.levelIndex < 50 ? this.level.world : null,
    };

    this.save.recordLevelComplete(this.levelIndex, this.stageScore, stars, this.campaignScore);

    // Prepare checkpoint for next stage!
    const nextLvl = Math.min(50, this.levelIndex + 1);
    this.save.saveCheckpoint(this.player.exportCheckpointData(nextLvl, this.campaignScore));

    this.audio.setTempoMultiplier(1.0);
    this.particles.spawnConfetti(this.camera.x, this.viewW, settings.reducedMotion, this.camera.y);

    if (this.levelIndex >= 50) {
      this.player.playAction('game_complete', 1.2);
      this.audio.playSfx('level_complete');
      this.audio.playMusic('ending', true);
      this.setState(GAME_STATES.CAMPAIGN_VICTORY);
    } else {
      this.player.playAction('level_clear', 1.0);
      this.audio.playSfx('level_complete');
      this.audio.playMusic('victory', true);
      this.setState(GAME_STATES.LEVEL_CLEAR);
    }
    this.ui.syncHud(this);
  }

  _finishBonusStage() {
    const settings = this.save.getSettings();
    const bonusId = this.level.data.id;
    this.save.recordBonusComplete(bonusId, this.stageScore, this.campaignScore);
    this.save.recordHighScore(this.campaignScore, Math.min(50, this.level.world * 5));

    this.lastBonusSummary = {
      bonusId,
      world: this.level.world,
      scoreEarned: this.stageScore,
      enemiesDefeated: this.stageEnemiesDefeated,
      nextLevelId: Math.min(50, this.level.world * 5 + 1),
    };

    this.player.playAction('victory', 1.0);
    this.audio.playSfx('level_complete');
    this.audio.playMusic('victory', true);
    this.particles.spawnConfetti(this.camera.x, this.viewW, settings.reducedMotion, this.camera.y);
    this.setState(GAME_STATES.BONUS_COMPLETE);
    this.ui.syncHud(this);
  }

  addScore(pts) {
    const mul = (this.player && this.player.boosts.best('scoreMul')) || 1;
    pts = Math.round(pts * mul);
    this.stageScore += pts;
    this.campaignScore += pts;
  }

  /** Bölüm sonu "ödülü 2 katla" reklam ödülü */
  doubleStageReward() {
    const s = this.lastClearSummary;
    if (!s || s.doubled) return;
    const extra = s.stageScore;
    s.doubled = true;
    s.stageScore += extra;
    this.campaignScore += extra;
    this.save.recordLevelComplete(s.levelId, s.stageScore, s.stars, this.campaignScore);
    const nextLvl = Math.min(50, s.levelId + 1);
    this.save.saveCheckpoint(this.player.exportCheckpointData(nextLvl, this.campaignScore));
    this.audio.playSfx('powerup', 1.2);
  }

  // ==================== RENDERING ====================

  _drawIce(ctx, en) {
    const s = TILE_SIZE * 0.5;
    ctx.save();
    const g = ctx.createLinearGradient(en.x - s, en.y - s, en.x + s, en.y + s);
    g.addColorStop(0, 'rgba(225,250,255,0.55)');
    g.addColorStop(1, 'rgba(120,205,255,0.35)');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(235,252,255,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(en.x - s * 0.8, en.y - s);
    ctx.lineTo(en.x + s * 0.7, en.y - s * 0.95);
    ctx.lineTo(en.x + s, en.y + s * 0.6);
    ctx.lineTo(en.x + s * 0.2, en.y + s);
    ctx.lineTo(en.x - s, en.y + s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.moveTo(en.x - s * 0.5, en.y - s * 0.6);
    ctx.lineTo(en.x - s * 0.1, en.y - s * 0.75);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Oyun alanını ekrana uydurur: yükseklik hep 13 kare, genişlik ekranın en-boy oranı kadar.
   * Geniş telefonda arenanın daha fazlası görünür; dar/dikey ekranda en az 15 kare genişlik korunur.
   */
  _syncView() {
    const sw = this.stageEl.clientWidth;
    const sh = this.stageEl.clientHeight;
    if (!sw || !sh || !this.level) return;
    const overlay = window.matchMedia('(orientation: landscape)').matches; // tuşlar oyunun üstünde mi
    const touchScale = this.save.getSettings().touchSize || 1;
    const key = `${sw}x${sh}:${this.level.width}:${overlay}:${touchScale}`;
    if (key === this._viewKey) return;
    this._viewKey = key;

    const worldW = this.level.width * TILE_SIZE;
    const minW = Math.min(worldW, CANVAS_W);
    const viewW = Math.max(minW, Math.round(CANVAS_H * (sw / sh)));
    // Ekrana sığdır (dikey ekranda üst-alt boşluk kalır, yatayda tam dolar)
    const scale = Math.min(sw / viewW, sh / CANVAS_H);
    this.frameEl.style.width = `${Math.floor(viewW * scale)}px`;
    this.frameEl.style.height = `${Math.floor(CANVAS_H * scale)}px`;
    // Tuval, ekranın gerçek piksel yoğunluğunda çizilir (görseller büyütülünce bulanmasın)
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const rs = Math.max(1, Math.min(MAX_RENDER_SCALE, Math.round(scale * dpr * 8) / 8));
    const cw = Math.round(viewW * rs), ch = Math.round(CANVAS_H * rs);
    if (this.canvas.width !== cw) this.canvas.width = cw;
    if (this.canvas.height !== ch) this.canvas.height = ch;
    this.renderScale = rs;
    this.viewW = viewW;

    // Tuşların kapladığı kenar payı (oyun birimi cinsinden)
    const pad = overlay ? Math.round((150 * touchScale) / scale) : 0;
    this.camera.setView(viewW, pad, pad);
    if (this.player) this.camera.update(this.player.x, this.player.y, FIXED_DT, true);
  }

  render() {
    const ctx = this.ctx;
    if (!this.level) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      return;
    }
    this._syncView();
    const VW = this.viewW;
    const rs = this.renderScale || 1;
    ctx.setTransform(rs, 0, 0, rs, 0, 0); // oyun birimi → tuval pikseli
    ctx.imageSmoothingEnabled = true;

    // 1. Arena dışı: sade koyu zemin (arkada dikkat dağıtan süs yok)
    ctx.fillStyle = '#0A1830';
    ctx.fillRect(0, 0, VW, CANVAS_H);

    const offset = this.camera.getRenderOffset();
    const settings = this.save.getSettings();

    ctx.save();
    ctx.translate(-offset.x, -offset.y);
    // Arenanın kenarına yumuşak gölge
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-10, -10, this.level.width * TILE_SIZE + 20, this.level.height * TILE_SIZE + 20);

    // 2. Arena floor, exit hatch, exposed power-ups, walls, soft blocks & perimeter props
    this.level.draw(ctx, this.assets, offset.x, VW);

    // 3. Placed bombs
    this.bombs.draw(ctx, this.assets.getImage('bombs'));

    // 4. Cross-shaped comic explosions
    this.explosions.draw(ctx, this.assets.getImage('explosions'));

    // 5. Depth-sorted characters (Enemies + Popeye sorted by Y coordinate for natural 2.5D overlap!)
    const drawables = [];
    const frozenNow = this.player.boosts.flag('freeze');
    for (const en of this.enemies) {
      drawables.push({
        y: en.y,
        draw: () => {
          en.draw(ctx, this.assets);
          if (frozenNow && en.alive && en.state === 'walk') this._drawIce(ctx, en);
        },
      });
    }
    const isBonus = this.level.isBonus;
    drawables.push({
      y: this.player.y + 1,
      draw: () => this.player.draw(ctx, this.assets.getImage('popeye'), this.assets.getJson('popeyeAtlas'), isBonus),
    });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // 6. Particles, debris, sparkles & floating arcade score text
    this.particles.draw(ctx, this.assets.getImage('particles'));

    // 7. Subtle world ambient particles (snow / wisps / sparks)
    this.level.drawAmbientOverlay(ctx, settings.reducedMotion);

    ctx.restore();

    // 8. Urgent subtle red pulse vignette during final 10 seconds countdown
    if ((this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.BONUS_PLAYING) && this.timeRemaining <= 10 && this.timeRemaining > 0 && !settings.reducedMotion) {
      const pulse = Math.abs(Math.sin(this.stateTimer * 6)) * 0.22;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 65, 54, ${pulse + 0.15})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, VW - 14, CANVAS_H - 14);
      ctx.restore();
    }
  }
}
