// Application entry point for Popeye BombMan (Jawk Games).

import { SaveManager } from './save.js';
import { Localization } from './localization.js';
import { AssetLoader } from './assets.js';
import { AudioManager } from './audio.js';
import { InputManager } from './input.js';
import { UIController } from './ui.js';
import { Game } from './game.js';
import { ads } from './ads.js';
import { platform } from './platform.js';
import { MenuScene } from './menuScene.js';

async function bootstrap() {
  platform.applyBodyClass();
  const save = new SaveManager();
  const settings = save.getSettings();
  const i18n = new Localization(settings.language);
  await i18n.init();
  const assets = new AssetLoader();
  const audio = new AudioManager(settings);

  let game = null;
  let ui = null;

  const input = new InputManager(settings, {
    onUserGesture: () => audio.unlock(),
    onPause: () => game && game.togglePause(),
    onBoost: () => {
      if (!game) return;
      if (game.state === 'BOOST_MENU') game.closeBoostMenu();
      else game.openBoostMenu();
    },
    onFullscreen: () => ui && ui.toggleFullscreen(),
    onMute: () => {
      if (ui) ui.cycleSound();
    },
  });

  ui = new UIController({ assets, audio, save, i18n, input });
  const canvas = document.getElementById('game-canvas');
  game = new Game({ canvas, assets, audio, input, save, i18n, ui });

  // Bind touch controls & global first-gesture audio unlock
  input.bindTouchControls(document.getElementById('touch-controls'));
  input.bindJoystick(document.getElementById('joy-zone'));
  const unlockOnce = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Oyun arka plana alınınca (sekme değişti / telefonda uygulamadan çıkıldı) ses kesilsin ve oyun dursun
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      audio.setBackground(true);
      if (game && (game.state === 'PLAYING' || game.state === 'BONUS_PLAYING')) game.togglePause();
    } else {
      audio.setBackground(false);
    }
  });

  // Preload all visual assets, campaign JSON, 18 WAV SFX, and 15 chiptune music scores
  try {
    audio.preload(); // sesler/müzik arka planda iner, açılışı bekletmez
    await assets.loadAll((ratio) => ui.setLoadingProgress(ratio * 0.95));
    ui.setLoadingProgress(1);
    try { // canlı menü sahnesi (çizilemezse menü düz arka planla açılır)
      ui.setMenuScene(new MenuScene(document.getElementById('app-root'), {
        sahne: assets.getImage('menuSahne'), karakter: assets.getImage('menuKarakter'),
        sahneJson: assets.getJson('menuSahne'), karakterJson: assets.getJson('menuKarakter'),
      }));
    } catch (e) { console.warn('[PopeyeBombMan] Menü sahnesi:', e); }
    await new Promise((r) => setTimeout(r, 220)); // kapak tamamen renklensin, sonra direkt ana menü
    ui.attachGame(game);
    ads.init(audio);

    const campaign = assets.getJson('campaign');
    game.init(campaign);
    audio.playMusic('main_menu');

    // Expose clean inspection handle for automated QA verification
    window.__POPEYE_GAME__ = { game, ui, save, audio, assets, i18n, input };
  } catch (err) {
    console.error('[PopeyeBombMan] Startup error:', err);
    const status = document.getElementById('loading-status');
    if (status) status.textContent = `Error loading assets: ${err.message}`;
  }
}

window.addEventListener('DOMContentLoaded', bootstrap);
