// Core gameplay constants, enemy archetypes, power-ups, and default settings for Popeye BombMan.

// Oyun sürümü (her değişiklikte artırılır; Android sürüm adı da buradan okunur)
export const META = { surum: '1.6.1' };

export const TILE_SIZE = 48;
// Kamera yakınlığı: ekranda dikeyde kaç karo görünür. Tüm bölümlerde aynı (bölüm boyuna göre değişmez).
// 6.5 = 13 karo yüksekliğindeki bölümün yarısı; 1. bölümde (21x13) geniş ekranda bölümün ~1/4'ü görünür.
// Yakınlığı değiştirmek için yalnızca bu sayıyı değiştir (küçük = daha yakın).
export const VIEW_ROWS = 6.5;
export const VIEW_COLS = 8; // dar (dikey) ekranda en az görünen genişlik
export const CANVAS_W = VIEW_COLS * TILE_SIZE;
export const CANVAS_H = VIEW_ROWS * TILE_SIZE;

// Sprite sayfalarının sütun sayıları. Hücre boyu görselden hesaplanır (64 ya da 128 px sayfalar birlikte çalışır).
export const SHEET_COLS = { tiles: 8, enemy: 8, bombs: 8, powerups: 10, explosions: 1, particles: 8 };
export const cellOf = (img, cols) => img.width / cols;
export const MAX_RENDER_SCALE = 3; // ekran yoğunluğuna göre tuvalin en fazla kaç kat keskin çizileceği
export const FIXED_DT = 1 / 60;

export const GAME_STATES = {
  LOADING: 'LOADING',
  MENU: 'MENU',
  STAGE_INTRO: 'STAGE_INTRO',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  PLAYER_DYING: 'PLAYER_DYING',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  BONUS_INTRO: 'BONUS_INTRO',
  BONUS_PLAYING: 'BONUS_PLAYING',
  BONUS_COMPLETE: 'BONUS_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  CAMPAIGN_VICTORY: 'CAMPAIGN_VICTORY',
  BOOST_MENU: 'BOOST_MENU',
};

export const PLAYER_DEFAULTS = {
  START_LIVES: 3,
  ACCESSIBILITY_LIVES: 5,
  BASE_SPEED: 3.15,        // tiles per second
  SPEED_STEP: 0.45,        // per Sailor Boots upgrade (max 3)
  MAX_SPEED_LEVEL: 3,
  START_BOMBS: 1,
  MAX_BOMBS: 8,
  START_FIRE: 1,
  MAX_FIRE: 8,
  HITBOX_RATIO: 0.72,
  CORNER_ASSIST: 0.5,      // köşe payı: sıra/sütun ortasından bu kadar (kare oranı) uzaktayken bile döner
  BOMB_FUSE: 2.5,          // seconds
  EXPLOSION_DURATION: 0.46,// seconds
  CHAIN_DELAY: 0.065,      // seconds
  SPINACH_DURATION: 14.0,  // seconds
  SPAWN_INVINCIBLE: 2.6,   // seconds
};

export const ENEMY_SPECS = {
  jelly_jumper: {
    id: 'jelly_jumper',
    speed: 1.4,
    score: 100,
    rating: 1,
    passesSoft: false,
    ai: 'wander',
    sheet: 'enemy_jelly_jumper',
    color: '#FF7EB6',
  },
  crabby: {
    id: 'crabby',
    speed: 1.95,
    score: 200,
    rating: 2,
    passesSoft: false,
    ai: 'patrol',
    sheet: 'enemy_crabby',
    color: '#F2442E',
  },
  barrel_bandit: {
    id: 'barrel_bandit',
    speed: 2.6,
    score: 400,
    rating: 3,
    passesSoft: false,
    ai: 'dash',
    sheet: 'enemy_barrel_bandit',
    color: '#D99B58',
  },
  sea_ghost: {
    id: 'sea_ghost',
    speed: 1.55,
    score: 1000,
    rating: 4,
    passesSoft: true,
    ai: 'ghost_hunt',
    sheet: 'enemy_sea_ghost',
    color: '#7CEEE0',
  },
  pirate_rat: {
    id: 'pirate_rat',
    speed: 2.35,
    score: 800,
    rating: 4,
    passesSoft: false,
    ai: 'smart_chase',
    sheet: 'enemy_pirate_rat',
    color: '#C7A68C',
  },
  octo_sneaker: {
    id: 'octo_sneaker',
    speed: 2.25,
    score: 600,
    rating: 3,
    passesSoft: false,
    ai: 'erratic',
    sheet: 'enemy_octo_sneaker',
    color: '#B46CF0',
  },
  iron_crab: {
    id: 'iron_crab',
    speed: 3.05,
    score: 2000,
    rating: 5,
    passesSoft: false,
    ai: 'fast_chase',
    sheet: 'enemy_iron_crab',
    color: '#7E90A6',
  },
  phantom_captain: {
    id: 'phantom_captain',
    speed: 3.25,
    score: 4000,
    rating: 5,
    passesSoft: true,
    ai: 'elite_maze',
    sheet: 'enemy_phantom_captain',
    color: '#56E5AE',
  },
};

export const POWERUP_SPECS = {
  bomb_up:    { id: 'bomb_up',    col: 0, persistent: true,  score: 200 },
  fire_up:    { id: 'fire_up',    col: 1, persistent: true,  score: 200 },
  speed_up:   { id: 'speed_up',   col: 2, persistent: false, score: 300 },
  wall_pass:  { id: 'wall_pass',  col: 3, persistent: false, score: 500 },
  bomb_pass:  { id: 'bomb_pass',  col: 4, persistent: false, score: 500 },
  remote:     { id: 'remote',     col: 5, persistent: false, score: 500 },
  flame_pass: { id: 'flame_pass', col: 6, persistent: false, score: 800 },
  spinach:    { id: 'spinach',    col: 7, persistent: false, score: 1000 },
  extra_life: { id: 'extra_life', col: 8, persistent: false, score: 1000 },
  treasure:   { id: 'treasure',   col: 9, persistent: false, score: 2000 },
};

export const DEFAULT_KEYS = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  bomb: ['Space'],
  remote: ['KeyX', 'KeyE'],
  pause: ['Escape', 'KeyP'],
  fullscreen: ['KeyF'],
  mute: ['KeyM'],
};

export const DEFAULT_SETTINGS = {
  musicVolume: 0.65,
  sfxVolume: 0.8,
  muted: false,
  language: (typeof navigator !== 'undefined' && (navigator.language || '').toLowerCase().startsWith('tr')) ? 'tr' : 'en',
  touchSize: 1.0,
  touchOpacity: 0.82,
  leftHanded: false,
  vibration: true,
  reducedMotion: false,
  screenShake: true,
  accessibilityMode: false,
  keys: {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    bomb: 'Space',
    remote: 'KeyX',
    pause: 'Escape',
    fullscreen: 'KeyF',
    mute: 'KeyM',
  },
};

// ==================== REKLAM (AdMob — Popeye BombMan, Android) ====================
export const AD_CONFIG = {
  isTestMode: false, // GERÇEK reklam kimlikleri
  appId: 'ca-app-pub-7983529419004158~4489761848',
  interstitialId: 'ca-app-pub-7983529419004158/3681957538',         // bombgecis
  rewardedId: 'ca-app-pub-7983529419004158/1960460561',             // bombodullu (uzun ödüllü)
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/1431198719', // bombodullugecis (kısa ödüllü geçiş)
  interstitialCooldown: 60, // iki geçiş reklamı arası en az saniye
  afterRewardQuiet: 45,     // ödüllü reklamdan sonra bu kadar saniye geçiş reklamı yok
};

/**
 * Reklamla açılan güçlendirmeler (tek veri tablosu — yeni güç eklemek için sadece buraya satır ekle).
 *  long:  uzun ödüllü reklam karşılığı  -> 'stage' = bölüm boyunca, sayı = saniye
 *  short: kısa ödüllü geçiş reklamı karşılığı (saniye)
 *  mods:  oyuncuya etkisi (game/player/bomb bu alanları okur)
 *  instant: anında verilen ödül (süre yok)
 */
export const BOOST_SPECS = {
  double_bomb: { id: 'double_bomb', color: '#FF6B4A', long: 'stage', short: 45, mods: { bombs: 2 } },
  mega_fire:   { id: 'mega_fire',   color: '#FFA51F', long: 'stage', short: 45, mods: { fire: 2 } },
  mine_bomb:   { id: 'mine_bomb',   color: '#E2385A', long: 'stage', short: 45, mods: { mine: true } },
  remote:      { id: 'remote',      color: '#4FC3FF', long: 'stage', short: 60, mods: { remote: true } },
  quick_fuse:  { id: 'quick_fuse',  color: '#FFE14D', long: 'stage', short: 60, mods: { fuse: 1.1 } },
  long_flame:  { id: 'long_flame',  color: '#FF7A2E', long: 'stage', short: 45, mods: { flameMul: 2.6 } },
  pierce:      { id: 'pierce',      color: '#B58CFF', long: 'stage', short: 45, mods: { pierce: true } },
  speed:       { id: 'speed',       color: '#46E39A', long: 'stage', short: 60, mods: { speed: 2 } },
  wall_pass:   { id: 'wall_pass',   color: '#C9A06B', long: 'stage', short: 40, mods: { wallPass: true, bombPass: true } },
  flame_vest:  { id: 'flame_vest',  color: '#FF4E4E', long: 'stage', short: 45, mods: { flamePass: true } },
  shield:      { id: 'shield',      color: '#6BFF95', long: 45, short: 15, mods: { shield: true } },
  freeze:      { id: 'freeze',      color: '#9BE8FF', long: 20, short: 8, mods: { freeze: true } },
  score_x2:    { id: 'score_x2',    color: '#FFD84D', long: 'stage', short: 60, mods: { scoreMul: 2 } },
  extra_life:  { id: 'extra_life',  color: '#FF5C8A', instant: { long: 2, short: 1 } },
  add_time:    { id: 'add_time',    color: '#7FD3FF', instant: { long: 120, short: 60 } },
};
