// Complete Handcrafted Nautical UI Controller — manages all screens, HUD, 50-level select, settings, localization, and sprite previews.

import { GAME_STATES, ENEMY_SPECS, POWERUP_SPECS, BOOST_SPECS } from './config.js';
import { ads } from './ads.js';
import { boostIconURL, boostButtonIconURL } from './boosts.js';
import { LANGUAGES } from './lang/index.js';

const EXPR_INDEX = { normal: 0, grin: 1, spinach: 2, surprised: 3, dizzy: 4, victory: 5 };

function formatKeyCode(code) {
  if (!code) return '---';
  return code
    .replace(/^Key/, '')
    .replace(/^Arrow/, '')
    .replace(/^Digit/, '')
    .replace('Space', 'SPACE')
    .replace('Escape', 'ESC');
}

const MENU_SCENE_SCREENS = new Set(['menu', 'levelSelect', 'howToPlay', 'settings', 'highScores', 'credits']);

export class UIController {
  constructor({ assets, audio, save, i18n, input }) {
    this.assets = assets;
    this.audio = audio;
    this.save = save;
    this.i18n = i18n;
    this.input = input;
    this.game = null;

    this.selectedWorld = 1;
    this.settingsReturnScreen = 'menu';

    this.screens = {
      loading: document.getElementById('screen-loading'),
      menu: document.getElementById('screen-menu'),
      levelSelect: document.getElementById('screen-level-select'),
      howToPlay: document.getElementById('screen-how-to-play'),
      settings: document.getElementById('screen-settings'),
      highScores: document.getElementById('screen-high-scores'),
      credits: document.getElementById('screen-credits'),
      game: document.getElementById('screen-game'),
    };

    this.overlays = {
      intro: document.getElementById('overlay-intro'),
      pause: document.getElementById('overlay-pause'),
      clear: document.getElementById('overlay-clear'),
      bonusComplete: document.getElementById('overlay-bonus-complete'),
      gameOver: document.getElementById('overlay-gameover'),
      victory: document.getElementById('overlay-victory'),
      boost: document.getElementById('overlay-boost'),
      resetConfirm: document.getElementById('modal-reset-confirm'),
    };
  }

  attachGame(game) {
    this.game = game;
    this._bindAllButtons();
    this._applyTouchVisualSettings();
    this.applyTranslations();
    this._populateHowToPlayVisuals();
    const boostImg = boostButtonIconURL();
    const tImg = document.getElementById('touch-boost-img');
    if (tImg) tImg.src = boostImg;
    const hBtn = document.getElementById('hud-btn-boost');
    if (hBtn) hBtn.style.backgroundImage = `url('${boostImg}')`;
  }

  /** Bölüm indirilirken küçük "yükleniyor" göstergesi (sadece yavaş bağlantıda görünür) */
  setStageLoading(on) {
    let el = document.getElementById('stage-loading');
    if (!el) {
      el = document.createElement('div');
      el.id = 'stage-loading';
      el.innerHTML = '<div class="sl-box"><span class="sl-spin"></span><span class="sl-text"></span></div>';
      document.body.appendChild(el);
    }
    el.querySelector('.sl-text').textContent = this.i18n.t('loading');
    el.classList.remove('error');
    el.classList.toggle('active', Boolean(on));
  }

  /** Bölüm inemediyse: tekrar dene */
  showStageLoadError(retry) {
    this.setStageLoading(true);
    const el = document.getElementById('stage-loading');
    el.classList.add('error');
    el.querySelector('.sl-text').textContent = this.i18n.t('netError');
    el.onclick = () => {
      el.onclick = null;
      retry();
    };
  }

  /** Klasik yükleme: kapak soldan sağa renklenir */
  setLoadingProgress(ratio) {
    const p = Math.max(0, Math.min(100, ratio * 100));
    const color = document.getElementById('cover-color');
    const edge = document.getElementById('cover-edge');
    if (color) color.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    if (edge) {
      edge.style.left = `${p}%`;
      edge.style.opacity = p >= 100 ? '0' : '1';
    }
  }

  _showScreen(name) {
    for (const [key, el] of Object.entries(this.screens)) {
      if (!el) continue;
      el.classList.toggle('active', key === name);
    }
    this._currentScreen = name;
    if (this.menuScene) this.menuScene.setActive(MENU_SCENE_SCREENS.has(name));
  }

  /** Canlı menü sahnesi: menü ekranlarının arkasında oynar */
  setMenuScene(scene) {
    this.menuScene = scene;
    document.body.classList.add('has-menu-scene');
    scene.setActive(MENU_SCENE_SCREENS.has(this._currentScreen));
  }

  _hideAllOverlays() {
    for (const el of Object.values(this.overlays)) {
      if (el) el.classList.remove('active');
    }
  }

  onStateChange(state, game) {
    this._hideAllOverlays();
    // Joystick sadece oynanırken aktif (menü/overlay tıklamalarını engellemesin)
    document.body.classList.toggle('playing', state === GAME_STATES.PLAYING || state === GAME_STATES.BONUS_PLAYING);

    if (state === GAME_STATES.LOADING) {
      this._showScreen('loading');
      return;
    }
    if (state === GAME_STATES.MENU) {
      this._showScreen('menu');
      this._updateMenuState();
      return;
    }

    // All gameplay states show the game viewport framed by the current world's background art!
    this._showScreen('game');
    this.syncHud(game);

    if (state === GAME_STATES.STAGE_INTRO || state === GAME_STATES.BONUS_INTRO) {
      const ov = this.overlays.intro;
      const worldMeta = game.campaign.worlds.find((w) => w.id === game.level.world);
      const isBonus = state === GAME_STATES.BONUS_INTRO;
      document.getElementById('intro-kicker').textContent = isBonus
        ? this.i18n.t('bonusStage')
        : `${this.i18n.t('world').toUpperCase()} ${game.level.world} • ${this.i18n.t('stage').toUpperCase()} ${game.levelIndex}`;
      document.getElementById('intro-title').textContent = isBonus
        ? this.i18n.pick(game.level.data.title)
        : `${this.i18n.pick(worldMeta)} — ${this.i18n.pick(game.level.data.title)}`;
      document.getElementById('intro-sub').textContent = this.i18n.t('getReady');
      ov.classList.add('active');
    } else if (state === GAME_STATES.PAUSED) {
      this.overlays.pause.classList.add('active');
    } else if (state === GAME_STATES.BOOST_MENU) {
      this._renderBoostMenu(game);
      this.overlays.boost.classList.add('active');
    } else if (state === GAME_STATES.LEVEL_CLEAR) {
      this._renderLevelClearOverlay(game);
      this.overlays.clear.classList.add('active');
    } else if (state === GAME_STATES.BONUS_COMPLETE) {
      this._renderBonusCompleteOverlay(game);
      this.overlays.bonusComplete.classList.add('active');
    } else if (state === GAME_STATES.GAME_OVER) {
      this._renderGameOverOverlay(game);
      this.overlays.gameOver.classList.add('active');
    } else if (state === GAME_STATES.CAMPAIGN_VICTORY) {
      this._renderCampaignVictoryOverlay(game);
      this.overlays.victory.classList.add('active');
    }
  }

  _updateMenuState() {
    const contBtn = document.getElementById('btn-continue');
    const hasCp = this.save.hasCheckpoint();
    if (contBtn) {
      contBtn.disabled = !hasCp;
      contBtn.classList.toggle('disabled', !hasCp);
      if (hasCp) {
        contBtn.querySelector('.btn-sub')?.remove();
        const sub = document.createElement('span');
        sub.className = 'btn-sub';
        sub.textContent = `(${this.i18n.t('stage')} ${this.save.data.checkpoint.level})`;
        contBtn.appendChild(sub);
      } else {
        contBtn.querySelector('.btn-sub')?.remove();
      }
    }
    const info = this.i18n.info();
    const langBtn = document.getElementById('btn-lang-quick');
    if (langBtn) langBtn.innerHTML = `<span class="lang-flag">${info.flag}</span>${info.code.toUpperCase()}`;
    const setBtn = document.getElementById('set-lang');
    if (setBtn) setBtn.innerHTML = `<span class="lang-flag">${info.flag}</span>${info.name}`;
  }

  // ==================== IN-GAME HUD ====================

  syncHud(game) {
    if (!game || !game.level) return;
    const lv = game.level;
    const p = game.player;

    document.getElementById('hud-world').textContent = lv.isBonus
      ? this.i18n.t('bonusStage')
      : `W${lv.world}-${lv.stage} (#${lv.id})`;
    document.getElementById('hud-score').textContent = game.campaignScore.toLocaleString();
    document.getElementById('hud-highscore').textContent = Math.max(
      this.save.getBestHighScore(),
      game.campaignScore
    ).toLocaleString();

    const secs = Math.ceil(game.timeRemaining);
    const timeEl = document.getElementById('hud-time');
    timeEl.textContent = String(secs).padStart(3, '0');
    timeEl.classList.toggle('urgent', secs <= 30 && secs > 0);

    document.getElementById('hud-lives').textContent = String(p.lives);
    document.getElementById('hud-enemies').textContent = String(game.enemies.filter((e) => e.alive).length);
    document.getElementById('hud-bombs').textContent = String(p.effMaxBombs);
    document.getElementById('hud-fire').textContent = String(p.effFire);
    document.getElementById('hud-speed').textContent = String(p.effSpeedLevel + 1);

    // Active powerup pills
    const pills = document.getElementById('hud-active-powerups');
    if (pills) {
      pills.innerHTML = '';
      const activeList = [];
      if (p.remote) activeList.push({ col: 5, label: 'R' });
      if (p.wallPass) activeList.push({ col: 3, label: 'W' });
      if (p.bombPass) activeList.push({ col: 4, label: 'B' });
      if (p.flamePass) activeList.push({ col: 6, label: 'F' });
      if (p.spinachTimer > 0) activeList.push({ col: 7, label: `${Math.ceil(p.spinachTimer)}s` });

      for (const item of activeList) {
        const badge = document.createElement('span');
        badge.className = 'hud-pu-badge';
        const icon = document.createElement('span');
        icon.className = 'pu-sprite-mini';
        icon.style.backgroundPosition = `${-item.col * 24}px 0px`;
        badge.appendChild(icon);
        if (item.label.endsWith('s')) {
          const txt = document.createElement('span');
          txt.textContent = item.label;
          badge.appendChild(txt);
        }
        pills.appendChild(badge);
      }
      // Reklam güçlendirmeleri (ikon + kalan süre / bölüm boyu)
      for (const b of p.boosts.list()) {
        const badge = document.createElement('span');
        badge.className = 'hud-pu-badge boost';
        const img = document.createElement('img');
        img.src = boostIconURL(b.id);
        img.alt = '';
        badge.appendChild(img);
        const txt = document.createElement('span');
        txt.textContent = b.stage ? '∞' : `${Math.ceil(b.timer)}s`;
        badge.appendChild(txt);
        pills.appendChild(badge);
      }
    }

    // Reactive cartoon Popeye portrait expression in HUD!
    const portrait = document.getElementById('hud-popeye-portrait');
    if (portrait) {
      const idx = EXPR_INDEX[p.expression] ?? 0;
      portrait.style.backgroundPosition = `${-idx * 40}px 0px`;
    }

    // Enable/highlight remote touch button only when Remote Detonator is active
    const remoteBtn = document.getElementById('touch-btn-remote');
    if (remoteBtn) {
      remoteBtn.classList.toggle('remote-active', Boolean(p.effRemote));
    }

    // Sync mute button icon state
    const muteBtn = document.getElementById('hud-btn-mute');
    if (muteBtn) {
      const mode = this.audio.soundMode;
      muteBtn.classList.toggle('is-music-off', mode === 1);
      muteBtn.classList.toggle('is-muted', mode === 2);
      const label = this.i18n.t(['soundAllOn', 'soundMusicOff', 'soundAllOff'][mode]);
      muteBtn.title = label;
      muteBtn.setAttribute('aria-label', label);
    }
  }

  // ==================== OVERLAYS ====================

  _renderStarsInto(el, count) {
    el.innerHTML = '';
    for (let i = 1; i <= 3; i++) {
      const span = document.createElement('span');
      span.className = `ui-star ${i <= count ? 'filled' : 'empty'}`;
      el.appendChild(span);
    }
  }

  _renderLevelClearOverlay(game) {
    const s = game.lastClearSummary;
    document.getElementById('clear-stage-label').textContent =
      `${this.i18n.t('world')} ${s.world} — ${this.i18n.t('stage')} ${s.levelId}`;
    document.getElementById('clear-score').textContent = s.stageScore.toLocaleString();
    document.getElementById('clear-time-bonus').textContent = `+${s.timeBonus.toLocaleString()}`;
    document.getElementById('clear-enemies').textContent = String(s.enemiesDefeated);
    this._renderStarsInto(document.getElementById('clear-stars'), s.stars);

    const dbl = document.getElementById('btn-clear-double');
    dbl.style.display = s.doubled ? 'none' : '';
    dbl.disabled = false;

    const nextBtn = document.getElementById('btn-clear-next');
    nextBtn.textContent = s.triggersBonusWorld
      ? this.i18n.t('playBonus')
      : this.i18n.t('nextLevel');
  }

  _renderBonusCompleteOverlay(game) {
    const s = game.lastBonusSummary;
    document.getElementById('bonus-score').textContent = `+${s.scoreEarned.toLocaleString()}`;
    document.getElementById('bonus-enemies').textContent = String(s.enemiesDefeated);
  }

  _renderGameOverOverlay(game) {
    document.getElementById('go-final-score').textContent = game.campaignScore.toLocaleString();
    document.getElementById('go-high-score').textContent = this.save.getBestHighScore().toLocaleString();
    document.getElementById('go-highest-level').textContent =
      `${this.i18n.t('stage')} ${this.save.data.highestLevelReached}`;
    for (const id of ['btn-go-revive', 'btn-go-ad-continue']) document.getElementById(id).disabled = false;
  }

  _renderCampaignVictoryOverlay(game) {
    document.getElementById('vic-total-score').textContent = game.campaignScore.toLocaleString();
    document.getElementById('vic-total-stars').textContent = `${this.save.getTotalStars()} / 150`;
    document.getElementById('vic-stages-cleared').textContent = `${this.save.data.completedLevels.length} / 50`;
  }

  // ==================== REKLAMLA GÜÇLENDİRME MENÜSÜ ====================

  _renderBoostMenu(game) {
    const grid = document.getElementById('boost-grid');
    const toast = document.getElementById('boost-toast');
    if (toast) toast.textContent = '';
    grid.innerHTML = '';
    const p = game.player;
    for (const spec of Object.values(BOOST_SPECS)) {
      const info = this.i18n.t(`boosts.${spec.id}`);
      const card = document.createElement('div');
      card.className = 'boost-card';
      card.style.setProperty('--bc', spec.color);
      const act = p.boosts.list().find((b) => b.id === spec.id);
      const actLabel = act ? `<span class="boost-active">${this.i18n.t('boostActive')} ${act.stage ? '∞' : `${Math.ceil(act.timer)}s`}</span>` : '';

      const fmt = (v) => (v === 'stage' ? this.i18n.t('boostWholeStage') : `${v} ${this.i18n.t('sec')}`);
      let longTxt;
      let shortTxt;
      if (spec.instant) {
        const unit = spec.id === 'add_time' ? this.i18n.t('sec') : this.i18n.t('lifeUnit');
        longTxt = `+${spec.instant.long} ${unit}`;
        shortTxt = `+${spec.instant.short} ${unit}`;
      } else {
        longTxt = fmt(spec.long);
        shortTxt = fmt(spec.short);
      }

      card.innerHTML = `
        <img class="boost-ico" src="${boostIconURL(spec.id)}" alt="">
        <div class="boost-info">
          <strong>${info.name}</strong>${actLabel}
          <p>${info.desc}</p>
        </div>
        <div class="boost-btns">
          <button class="boost-btn long" data-id="${spec.id}" data-mode="long"><span>🎬</span>${longTxt}</button>
          <button class="boost-btn short" data-id="${spec.id}" data-mode="short"><span>⏱</span>${shortTxt}</button>
        </div>`;
      grid.appendChild(card);
    }
    grid.querySelectorAll('.boost-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._buyBoost(btn.dataset.id, btn.dataset.mode));
    });
  }

  async _buyBoost(id, mode) {
    if (ads.busy) return;
    this.audio.unlock();
    this.audio.playSfx('button_click');
    const grid = document.getElementById('boost-grid');
    grid.classList.add('busy');
    const ok = mode === 'long' ? await ads.showRewarded() : await ads.showRewardedInterstitial();
    grid.classList.remove('busy');
    const toast = document.getElementById('boost-toast');
    if (ok) {
      this.game.grantBoost(id, mode);
      // Ödülü hemen görsün diye oyuna dön
      this.game.closeBoostMenu();
    } else if (toast) {
      toast.textContent = this.i18n.t('adFailed');
    }
  }

  /** Bölüm sonu geçişlerinde (bekleme süresi dolduysa) geçiş reklamı, sonra devam */
  async _withInterstitial(fn) {
    if (this._transitioning || ads.busy) return;
    this._transitioning = true;
    try {
      await ads.maybeInterstitial();
      fn();
    } finally {
      this._transitioning = false;
    }
  }

  // ==================== LEVEL SELECT (ALL 10 WORLDS, 50 LEVELS + 10 BONUSES) ====================

  openLevelSelect() {
    this._showScreen('levelSelect');
    const unlockedWorld = Math.ceil(this.save.data.unlockedLevel / 5);
    this.selectedWorld = Math.max(1, Math.min(10, this.selectedWorld || unlockedWorld));
    this._renderLevelSelect();
  }

  _renderLevelSelect() {
    const tabsEl = document.getElementById('world-tabs');
    const gridEl = document.getElementById('level-grid');
    const worldMeta = this.game.campaign.worlds.find((w) => w.id === this.selectedWorld);
    const comp = this.save.getWorldCompletion(this.selectedWorld);

    // World Tabs 1..10
    tabsEl.innerHTML = '';
    for (const w of this.game.campaign.worlds) {
      const btn = document.createElement('button');
      btn.className = `world-tab ${w.id === this.selectedWorld ? 'selected' : ''}`;
      const wc = this.save.getWorldCompletion(w.id);
      const isWorldUnlocked = this.save.data.unlockedLevel >= (w.id - 1) * 5 + 1;
      if (!isWorldUnlocked) btn.classList.add('locked');
      btn.innerHTML = `<span class="wt-num">W${w.id}</span><span class="wt-name">${this.i18n.pick(w)}</span><span class="wt-pct">${wc.percent}%</span>`;
      btn.addEventListener('click', () => {
        this.audio.playSfx('button_click');
        this.selectedWorld = w.id;
        this._renderLevelSelect();
      });
      tabsEl.appendChild(btn);
    }

    // World Banner Info
    document.getElementById('ls-world-title').textContent =
      `${this.i18n.t('world')} ${worldMeta.id}: ${this.i18n.pick(worldMeta)}`;
    document.getElementById('ls-world-progress').textContent =
      `${this.i18n.t('worldProgress')}: ${comp.cleared}/5 (${comp.percent}%) • ★ ${comp.stars}/${comp.maxStars}`;

    // 5 Campaign Stages + Bonus Stage Card for this World
    gridEl.innerHTML = '';
    const startId = (this.selectedWorld - 1) * 5 + 1;
    for (let lid = startId; lid < startId + 5; lid++) {
      const lvData = this.game.campaign.levels.find((l) => l.id === lid);
      const unlocked = lid <= this.save.data.unlockedLevel;
      const completed = this.save.data.completedLevels.includes(lid);
      const stat = this.save.data.levelStats[lid] || { bestScore: 0, stars: 0 };

      const card = document.createElement('button');
      card.className = `level-card ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`;
      card.disabled = !unlocked;
      card.dataset.levelId = String(lid);

      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="ui-star sm ${n <= stat.stars ? 'filled' : 'empty'}"></span>`)
        .join('');

      card.innerHTML = `
        <div class="lc-top">
          <span class="lc-num">${this.i18n.t('stage')} ${lid}</span>
          ${completed ? '<span class="lc-badge">✓</span>' : (!unlocked ? '<span class="ui-icon-lock"></span>' : '')}
        </div>
        <div class="lc-title">${this.i18n.pick(lvData.title)}</div>
        <div class="lc-stars">${starsHtml}</div>
        <div class="lc-score">${stat.bestScore > 0 ? `${this.i18n.t('best')}: ${stat.bestScore.toLocaleString()}` : (unlocked ? '---' : this.i18n.t('locked'))}</div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          this.audio.playSfx('button_click');
          this.game.startLevelFromSelect(lid);
        });
      }
      gridEl.appendChild(card);
    }

    // World Bonus Stage card
    const bonusUnlocked = this.save.data.bonusUnlocked.includes(this.selectedWorld);
    const bonusBest = this.save.data.bonusBestScores[`bonus_${this.selectedWorld}`] || 0;
    const bCard = document.createElement('button');
    bCard.className = `level-card bonus-card ${bonusUnlocked ? 'unlocked' : 'locked'}`;
    bCard.disabled = !bonusUnlocked;
    bCard.innerHTML = `
      <div class="lc-top">
        <span class="lc-num">${this.i18n.t('bonusLabel')}</span>
        ${!bonusUnlocked ? '<span class="ui-icon-lock"></span>' : '<span class="lc-badge">★</span>'}
      </div>
      <div class="lc-title">${this.i18n.t('world')} ${this.selectedWorld} ${this.i18n.t('bonusStage')}</div>
      <div class="lc-score">${bonusBest > 0 ? `${this.i18n.t('best')}: ${bonusBest.toLocaleString()}` : (bonusUnlocked ? '35s' : this.i18n.t('locked'))}</div>
    `;
    if (bonusUnlocked) {
      bCard.addEventListener('click', () => {
        this.audio.playSfx('button_click');
        this.game.startBonusStage(this.selectedWorld);
      });
    }
    gridEl.appendChild(bCard);
  }

  // ==================== SETTINGS & KEY REMAPPING ====================

  openSettings(returnTo = 'menu') {
    this.settingsReturnScreen = returnTo;
    this._hideAllOverlays();
    this._showScreen('settings');
    this._syncSettingsUI();
  }

  _syncSettingsUI() {
    const s = this.save.getSettings();
    document.getElementById('set-music-vol').value = String(Math.round(s.musicVolume * 100));
    document.getElementById('set-music-val').textContent = `${Math.round(s.musicVolume * 100)}%`;
    document.getElementById('set-sfx-vol').value = String(Math.round(s.sfxVolume * 100));
    document.getElementById('set-sfx-val').textContent = `${Math.round(s.sfxVolume * 100)}%`;

    document.getElementById('set-shake').checked = Boolean(s.screenShake);
    document.getElementById('set-reduced-motion').checked = Boolean(s.reducedMotion);
    document.getElementById('set-accessibility').checked = Boolean(s.accessibilityMode);

    document.getElementById('set-touch-size').value = String(Math.round(s.touchSize * 100));
    document.getElementById('set-touch-size-val').textContent = `${Math.round(s.touchSize * 100)}%`;
    document.getElementById('set-touch-opacity').value = String(Math.round(s.touchOpacity * 100));
    document.getElementById('set-touch-opacity-val').textContent = `${Math.round(s.touchOpacity * 100)}%`;
    document.getElementById('set-left-handed').checked = Boolean(s.leftHanded);
    document.getElementById('set-vibration').checked = Boolean(s.vibration);

    this._renderKeyBindings();
  }

  _renderKeyBindings() {
    const container = document.getElementById('keybind-list');
    if (!container) return;
    const keys = this.save.getSettings().keys;
    const labels = this.i18n.t('keyLabels');
    container.innerHTML = '';

    for (const action of ['up', 'down', 'left', 'right', 'bomb', 'remote', 'pause', 'fullscreen', 'mute']) {
      const row = document.createElement('div');
      row.className = 'keybind-row';
      const lbl = document.createElement('span');
      lbl.textContent = labels[action] || action;
      const btn = document.createElement('button');
      btn.className = 'btn-nautical sm keybind-btn';
      btn.textContent = formatKeyCode(keys[action]);
      btn.addEventListener('click', () => {
        this.audio.playSfx('button_click');
        btn.textContent = this.i18n.t('pressAnyKey');
        btn.classList.add('listening');
        this.input.isListeningForRemap = (code) => {
          this.save.updateKeyBinding(action, code);
          this.input.updateSettings(this.save.getSettings());
          this._renderKeyBindings();
          this.audio.playSfx('powerup', 1.2, 0.5);
        };
      });
      row.appendChild(lbl);
      row.appendChild(btn);
      container.appendChild(row);
    }
  }

  _applyTouchVisualSettings() {
    const s = this.save.getSettings();
    const wrap = document.getElementById('touch-controls');
    if (!wrap) return;
    wrap.style.setProperty('--touch-scale', String(s.touchSize));
    wrap.style.setProperty('--touch-opacity', String(s.touchOpacity));
    wrap.classList.toggle('left-handed', Boolean(s.leftHanded));
    const joy = document.getElementById('joy-zone');
    if (joy) {
      joy.classList.toggle('left-handed', Boolean(s.leftHanded));
      joy.style.setProperty('--touch-scale', String(s.touchSize));
      joy.style.setProperty('--touch-opacity', String(s.touchOpacity));
    }
  }

  // ==================== HIGH SCORES, HOW TO PLAY & CREDITS ====================

  openHighScores() {
    this._showScreen('highScores');
    const tbody = document.getElementById('highscores-tbody');
    const empty = document.getElementById('highscores-empty');
    const list = this.save.data.highScores;
    tbody.innerHTML = '';
    if (!list.length) {
      empty.style.display = 'block';
    } else {
      empty.style.display = 'none';
      list.forEach((entry, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>#${idx + 1}</td><td>${this.i18n.t('stage')} ${entry.level}</td><td class="hs-pts">${entry.score.toLocaleString()}</td><td>${entry.date}</td>`;
        tbody.appendChild(tr);
      });
    }
  }

  openHowToPlay() {
    this._showScreen('howToPlay');
    this._populateHowToPlayVisuals();
  }

  _populateHowToPlayVisuals() {
    // Rules bullets
    const rulesUl = document.getElementById('htp-rules-list');
    if (rulesUl) {
      rulesUl.innerHTML = '';
      for (const line of this.i18n.t('htpRules')) {
        const li = document.createElement('li');
        li.textContent = line;
        rulesUl.appendChild(li);
      }
    }

    // Power-up gallery using real sprite sheet!
    const puGrid = document.getElementById('htp-powerups-grid');
    if (puGrid) {
      puGrid.innerHTML = '';
      for (const spec of Object.values(POWERUP_SPECS)) {
        const info = this.i18n.t(`powerups.${spec.id}`);
        const card = document.createElement('div');
        card.className = 'htp-card';
        card.innerHTML = `
          <div class="htp-sprite pu" style="background-position:${-spec.col * 48}px 0px;"></div>
          <div>
            <strong>${info.name}</strong>
            <p>${info.desc}</p>
          </div>
        `;
        puGrid.appendChild(card);
      }
    }

    // All 8 Enemy archetypes gallery using real enemy sprite sheets!
    const enGrid = document.getElementById('htp-enemies-grid');
    if (enGrid) {
      enGrid.innerHTML = '';
      for (const spec of Object.values(ENEMY_SPECS)) {
        const info = this.i18n.t(`enemiesInfo.${spec.id}`);
        const card = document.createElement('div');
        card.className = 'htp-card';
        card.innerHTML = `
          <div class="htp-sprite enemy" style="background-image:url('./assets/enemies/${spec.id}_sheet.webp');"></div>
          <div>
            <strong>${info.name} <span class="htp-pts">${spec.score} pts</span></strong>
            <p>${info.desc}</p>
          </div>
        `;
        enGrid.appendChild(card);
      }
    }
  }

  openCredits() {
    this._showScreen('credits');
    const body = document.getElementById('credits-paragraphs');
    body.innerHTML = '';
    for (const pText of this.i18n.t('creditsBody')) {
      const p = document.createElement('p');
      p.textContent = pText;
      body.appendChild(p);
    }
  }

  /** Ses düğmesi: 1. basış müziği, 2. basış efektleri de kapatır, 3. basış hepsini açar */
  cycleSound() {
    this.audio.unlock();
    this.audio.cycleSoundMode();
    this.save.updateSettings({ muted: this.audio.muted, musicOff: this.audio.musicOff });
    if (this.audio.soundMode !== 2) this.audio.playSfx('button_click');
    if (this.game) this.syncHud(this.game);
  }

  toggleFullscreen() {
    const doc = document;
    const root = doc.documentElement;
    if (!doc.fullscreenElement) {
      // Yatay oyun: tam ekrana geçince yatay kilitlenir
      root.requestFullscreen?.()
        .then(() => screen.orientation?.lock?.('landscape').catch(() => {}))
        .catch(() => {});
    } else {
      doc.exitFullscreen?.().catch(() => {});
    }
  }

  /** Dil seçme penceresi: js/lang/index.js listesindeki tüm diller bayraklarıyla */
  openLanguagePicker() {
    let el = document.getElementById('lang-picker');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lang-picker';
      el.className = 'lang-picker';
      el.innerHTML = `<div class="lp-panel" role="dialog" aria-modal="true">
        <div class="lp-head"><h2 class="lp-title"></h2><button class="lp-close btn-brass sm" aria-label="Close">✕</button></div>
        <div class="lp-grid">${LANGUAGES.map((l) => `<button class="lp-item" data-code="${l.code}" ${l.rtl ? 'dir="rtl"' : ''}><span class="lang-flag">${l.flag}</span><span class="lp-name">${l.name}</span></button>`).join('')}</div>
      </div>`;
      document.body.appendChild(el);
      const close = () => el.classList.remove('active');
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.lp-close').addEventListener('click', () => { this.audio.playSfx('button_click'); close(); });
      el.querySelectorAll('.lp-item').forEach((b) => b.addEventListener('click', async () => {
        this.audio.playSfx('button_click');
        const code = b.dataset.code;
        if (await this.i18n.setLanguage(code)) {
          this.save.updateSettings({ language: code });
          this.applyTranslations();
          if (this.game) this.syncHud(this.game);
        }
        close();
      }));
    }
    el.querySelector('.lp-title').textContent = this.i18n.t('language');
    el.querySelectorAll('.lp-item').forEach((b) => b.classList.toggle('selected', b.dataset.code === this.i18n.getLanguage()));
    el.classList.add('active');
  }

  applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = this.i18n.t(key);
      if (typeof val === 'string') el.textContent = val;
    });
    this._updateMenuState();
    this._populateHowToPlayVisuals();
    if (this.screens.levelSelect.classList.contains('active')) this._renderLevelSelect();
    if (this.screens.settings.classList.contains('active')) this._renderKeyBindings();
    if (this.screens.credits.classList.contains('active')) this.openCredits();
  }

  // ==================== EVENT WIRING ====================

  _bindAllButtons() {
    const clickSfx = () => { this.audio.unlock(); this.audio.playSfx('button_click'); };
    const hoverSfx = () => { this.audio.playSfx('button_hover', 1.0, 0.5); };

    document.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('mouseenter', hoverSfx);
    });

    // Main Menu
    document.getElementById('btn-new-game').addEventListener('click', () => { clickSfx(); this.game.restartWorld(); });
    document.getElementById('btn-continue').addEventListener('click', () => { clickSfx(); this.game.continueGame(); });
    document.getElementById('btn-level-select').addEventListener('click', () => { clickSfx(); this.openLevelSelect(); });
    document.getElementById('btn-how-to-play').addEventListener('click', () => { clickSfx(); this.openHowToPlay(); });
    document.getElementById('btn-settings').addEventListener('click', () => { clickSfx(); this.openSettings('menu'); });
    document.getElementById('btn-high-scores').addEventListener('click', () => { clickSfx(); this.openHighScores(); });
    document.getElementById('btn-credits').addEventListener('click', () => { clickSfx(); this.openCredits(); });
    document.getElementById('btn-fullscreen').addEventListener('click', () => { clickSfx(); this.toggleFullscreen(); });

    document.getElementById('btn-lang-quick').addEventListener('click', () => { clickSfx(); this.openLanguagePicker(); });

    // Sub-screen back buttons
    document.getElementById('btn-ls-back').addEventListener('click', () => { clickSfx(); this._showScreen('menu'); this._updateMenuState(); });
    document.getElementById('btn-htp-back').addEventListener('click', () => { clickSfx(); this._showScreen('menu'); });
    document.getElementById('btn-hs-back').addEventListener('click', () => { clickSfx(); this._showScreen('menu'); });
    document.getElementById('btn-credits-back').addEventListener('click', () => { clickSfx(); this._showScreen('menu'); });
    document.getElementById('btn-settings-back').addEventListener('click', () => {
      clickSfx();
      this.input.isListeningForRemap = null;
      if (this.settingsReturnScreen === 'pause') {
        this._showScreen('game');
        this.overlays.pause.classList.add('active');
      } else {
        this._showScreen('menu');
        this._updateMenuState();
      }
    });

    // HUD Quick Buttons
    document.getElementById('hud-btn-pause').addEventListener('click', () => { this.audio.unlock(); this.game.togglePause(); });
    document.getElementById('hud-btn-boost').addEventListener('click', () => { this.audio.unlock(); this.game.openBoostMenu(); });
    document.getElementById('btn-boost-close').addEventListener('click', () => { clickSfx(); this.game.closeBoostMenu(); });

    // Bölüm sonu: ödülü 2 katla (ödüllü reklam)
    document.getElementById('btn-clear-double').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      if (ads.busy) return;
      clickSfx();
      btn.disabled = true;
      const ok = await ads.showRewarded();
      if (ok) {
        this.game.doubleStageReward();
        this._renderLevelClearOverlay(this.game);
        this.syncHud(this.game);
      } else {
        btn.disabled = false;
      }
    });

    document.getElementById('hud-btn-mute').addEventListener('click', () => {
      this.cycleSound();
    });
    document.getElementById('hud-btn-fullscreen').addEventListener('click', () => { clickSfx(); this.toggleFullscreen(); });

    // Pause Overlay
    document.getElementById('btn-pause-resume').addEventListener('click', () => { this.game.togglePause(); });
    document.getElementById('btn-pause-restart').addEventListener('click', () => { clickSfx(); this.game.restartCurrentStage(); });
    document.getElementById('btn-pause-settings').addEventListener('click', () => { clickSfx(); this.openSettings('pause'); });
    document.getElementById('btn-pause-menu').addEventListener('click', () => { clickSfx(); this.game.returnToMainMenu(); });

    // Level Clear Overlay
    document.getElementById('btn-clear-next').addEventListener('click', () => {
      clickSfx();
      const s = this.game.lastClearSummary;
      this._withInterstitial(() => {
        if (s?.triggersBonusWorld) {
          this.game.startBonusStage(s.triggersBonusWorld);
        } else {
          this.game.startCampaignLevel(Math.min(50, this.game.levelIndex + 1), false);
        }
      });
    });
    document.getElementById('btn-clear-replay').addEventListener('click', () => { clickSfx(); this._withInterstitial(() => this.game.restartCurrentStage()); });
    document.getElementById('btn-clear-menu').addEventListener('click', () => { clickSfx(); this.game.returnToMainMenu(); });

    // Bonus Complete Overlay
    document.getElementById('btn-bonus-next').addEventListener('click', () => {
      clickSfx();
      const nextId = this.game.lastBonusSummary?.nextLevelId || Math.min(50, this.game.levelIndex + 1);
      this._withInterstitial(() => this.game.startCampaignLevel(nextId, false));
    });
    document.getElementById('btn-bonus-menu').addEventListener('click', () => { clickSfx(); this.game.returnToMainMenu(); });

    // Game Over Overlay: uzun reklam = öldüğün yer, kısa reklam = bölüm başı, reklamsız = en baştan
    const goAd = (id, show, onOk) => {
      document.getElementById(id).addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        if (ads.busy) return;
        clickSfx();
        btn.disabled = true;
        const ok = await show();
        if (ok) onOk();
        else btn.disabled = false;
      });
    };
    goAd('btn-go-revive', () => ads.showRewarded(), () => this.game.reviveHere());
    goAd('btn-go-ad-continue', () => ads.showRewardedInterstitial(), () => this.game.continueAfterAd());
    document.getElementById('btn-go-startover').addEventListener('click', () => { clickSfx(); this.game.startNewGame(); });
    document.getElementById('btn-go-menu').addEventListener('click', () => { clickSfx(); this.game.returnToMainMenu(); });

    // Final Victory Overlay
    document.getElementById('btn-vic-play-again').addEventListener('click', () => { clickSfx(); this.game.startNewGame(); });
    document.getElementById('btn-vic-menu').addEventListener('click', () => { clickSfx(); this.game.returnToMainMenu(); });

    // Settings controls
    document.getElementById('set-music-vol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('set-music-val').textContent = `${e.target.value}%`;
      this.audio.setMusicVolume(v);
      this.save.updateSettings({ musicVolume: v });
    });
    document.getElementById('set-sfx-vol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('set-sfx-val').textContent = `${e.target.value}%`;
      this.audio.setSfxVolume(v);
      this.save.updateSettings({ sfxVolume: v });
    });
    document.getElementById('set-lang').addEventListener('click', (e) => { e.preventDefault(); clickSfx(); this.openLanguagePicker(); });
    document.getElementById('set-shake').addEventListener('change', (e) => {
      this.save.updateSettings({ screenShake: e.target.checked });
    });
    document.getElementById('set-reduced-motion').addEventListener('change', (e) => {
      this.save.updateSettings({ reducedMotion: e.target.checked });
    });
    document.getElementById('set-accessibility').addEventListener('change', (e) => {
      this.save.updateSettings({ accessibilityMode: e.target.checked });
    });
    document.getElementById('set-touch-size').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('set-touch-size-val').textContent = `${e.target.value}%`;
      this.save.updateSettings({ touchSize: v });
      this._applyTouchVisualSettings();
    });
    document.getElementById('set-touch-opacity').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('set-touch-opacity-val').textContent = `${e.target.value}%`;
      this.save.updateSettings({ touchOpacity: v });
      this._applyTouchVisualSettings();
    });
    document.getElementById('set-left-handed').addEventListener('change', (e) => {
      this.save.updateSettings({ leftHanded: e.target.checked });
      this._applyTouchVisualSettings();
    });
    document.getElementById('set-vibration').addEventListener('change', (e) => {
      this.save.updateSettings({ vibration: e.target.checked });
      this.input.updateSettings(this.save.getSettings());
    });
    document.getElementById('btn-reset-keys').addEventListener('click', () => {
      clickSfx();
      this.save.resetKeyBindings();
      this.input.updateSettings(this.save.getSettings());
      this._renderKeyBindings();
    });

    // Reset Progress Confirmation Modal
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      clickSfx();
      this.overlays.resetConfirm.classList.add('active');
    });
    document.getElementById('btn-reset-cancel').addEventListener('click', () => {
      clickSfx();
      this.overlays.resetConfirm.classList.remove('active');
    });
    document.getElementById('btn-reset-confirm').addEventListener('click', () => {
      clickSfx();
      this.save.resetAllProgress();
      this.overlays.resetConfirm.classList.remove('active');
      this._syncSettingsUI();
      this._updateMenuState();
    });
  }
}
