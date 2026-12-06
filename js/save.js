// Persistent LocalStorage save manager with version migration & corrupted-save recovery.

import { DEFAULT_SETTINGS, PLAYER_DEFAULTS } from './config.js';

const STORAGE_KEY = 'popeye_bombman_save_v1';
const CURRENT_VERSION = 1;

function createFreshSave() {
  return {
    version: CURRENT_VERSION,
    unlockedLevel: 1,
    completedLevels: [],
    levelStats: {},        // { [levelId]: { bestScore, stars } }
    bonusUnlocked: [],     // world numbers 1..10 unlocked for bonus replay
    bonusBestScores: {},   // { [bonusId]: bestScore }
    totalScore: 0,
    highestLevelReached: 1,
    levelPowers: {},       // { [levelId]: güç anlık görüntüsü } — bölüme ilk/son gelişte sahip olunan güçler
    checkpoint: null,      // { level, score, lives, maxBombs, fireRange, speedLevel, wallPass, bombPass, remote, flamePass }
    highScores: [],        // [{ score, level, date }]
    settings: structuredClone(DEFAULT_SETTINGS),
  };
}

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createFreshSave();
      const parsed = JSON.parse(raw);
      return this.migrateAndSanitize(parsed);
    } catch (err) {
      console.warn('[SaveManager] Corrupted save detected; recovering defaults:', err);
      const fresh = createFreshSave();
      this.saveData(fresh);
      return fresh;
    }
  }

  migrateAndSanitize(raw) {
    const base = createFreshSave();
    if (!raw || typeof raw !== 'object') return base;

    // Future version migration pipeline hook
    const ver = Number.isInteger(raw.version) ? raw.version : 0;
    if (ver < CURRENT_VERSION) {
      raw.version = CURRENT_VERSION;
    }

    base.unlockedLevel = Math.max(1, Math.min(50, Number(raw.unlockedLevel) || 1));
    base.highestLevelReached = Math.max(base.unlockedLevel, Math.min(50, Number(raw.highestLevelReached) || 1));
    base.completedLevels = Array.isArray(raw.completedLevels)
      ? [...new Set(raw.completedLevels.map(Number).filter(n => n >= 1 && n <= 50))].sort((a, b) => a - b)
      : [];

    if (raw.levelPowers && typeof raw.levelPowers === 'object') {
      for (const [k, v] of Object.entries(raw.levelPowers)) {
        const lid = Number(k);
        if (lid >= 1 && lid <= 50 && v && typeof v === 'object') base.levelPowers[lid] = { ...v };
      }
    }

    if (raw.levelStats && typeof raw.levelStats === 'object') {
      for (const [k, v] of Object.entries(raw.levelStats)) {
        const lid = Number(k);
        if (lid >= 1 && lid <= 50 && v && typeof v === 'object') {
          base.levelStats[lid] = {
            bestScore: Math.max(0, Number(v.bestScore) || 0),
            stars: Math.max(0, Math.min(3, Number(v.stars) || 0)),
          };
        }
      }
    }

    base.bonusUnlocked = Array.isArray(raw.bonusUnlocked)
      ? [...new Set(raw.bonusUnlocked.map(Number).filter(n => n >= 1 && n <= 10))]
      : [];

    if (raw.bonusBestScores && typeof raw.bonusBestScores === 'object') {
      for (const [k, v] of Object.entries(raw.bonusBestScores)) {
        base.bonusBestScores[k] = Math.max(0, Number(v) || 0);
      }
    }

    base.totalScore = Math.max(0, Number(raw.totalScore) || 0);

    if (raw.checkpoint && typeof raw.checkpoint === 'object') {
      const cp = raw.checkpoint;
      const lvl = Math.max(1, Math.min(50, Number(cp.level) || 1));
      base.checkpoint = {
        level: lvl,
        score: Math.max(0, Number(cp.score) || 0),
        lives: Math.max(1, Math.min(9, Number(cp.lives) || PLAYER_DEFAULTS.START_LIVES)),
        maxBombs: Math.max(1, Math.min(PLAYER_DEFAULTS.MAX_BOMBS, Number(cp.maxBombs) || 1)),
        fireRange: Math.max(1, Math.min(PLAYER_DEFAULTS.MAX_FIRE, Number(cp.fireRange) || 1)),
        speedLevel: Math.max(0, Math.min(PLAYER_DEFAULTS.MAX_SPEED_LEVEL, Number(cp.speedLevel) || 0)),
        wallPass: Boolean(cp.wallPass),
        bombPass: Boolean(cp.bombPass),
        remote: Boolean(cp.remote),
        flamePass: Boolean(cp.flamePass),
      };
    }

    if (Array.isArray(raw.highScores)) {
      base.highScores = raw.highScores
        .filter(e => e && typeof e === 'object' && Number.isFinite(Number(e.score)))
        .map(e => ({
          score: Math.max(0, Math.floor(Number(e.score))),
          level: Math.max(1, Math.min(50, Number(e.level) || 1)),
          date: typeof e.date === 'string' ? e.date : new Date().toISOString().slice(0, 10),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
    }

    if (raw.settings && typeof raw.settings === 'object') {
      base.settings = {
        ...base.settings,
        ...raw.settings,
        keys: {
          ...base.settings.keys,
          ...(raw.settings.keys && typeof raw.settings.keys === 'object' ? raw.settings.keys : {}),
        },
      };
      base.settings.musicVolume = Math.max(0, Math.min(1, Number(base.settings.musicVolume) ?? 0.65));
      base.settings.sfxVolume = Math.max(0, Math.min(1, Number(base.settings.sfxVolume) ?? 0.8));
      base.settings.touchSize = Math.max(0.75, Math.min(1.35, Number(base.settings.touchSize) || 1.0));
      base.settings.touchOpacity = Math.max(0.3, Math.min(1.0, Number(base.settings.touchOpacity) || 0.82));
      if (!LANG_CODES.includes(base.settings.language)) base.settings.language = deviceLanguage();
    }

    return base;
  }

  saveData(obj = this.data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (err) {
      console.warn('[SaveManager] Unable to persist save to localStorage:', err);
    }
  }

  save() {
    this.saveData(this.data);
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.save();
  }

  updateKeyBinding(action, code) {
    this.data.settings.keys[action] = code;
    this.save();
  }

  resetKeyBindings() {
    this.data.settings.keys = structuredClone(DEFAULT_SETTINGS.keys);
    this.save();
  }

  hasCheckpoint() {
    return Boolean(this.data.checkpoint && this.data.checkpoint.level >= 1);
  }

  saveCheckpoint(cp) {
    this.data.checkpoint = { ...cp };
    this.data.highestLevelReached = Math.max(this.data.highestLevelReached, cp.level);
    this.save();
  }

  /** Bölüme gelindiğinde sahip olunan kalıcı güçleri o bölüm için saklar */
  saveLevelPowers(levelId, powers) {
    this.data.levelPowers[levelId] = { ...powers };
  }

  getLevelPowers(levelId) {
    return this.data.levelPowers[levelId] || null;
  }

  clearCheckpoint() {
    this.data.checkpoint = null;
    this.save();
  }

  recordLevelComplete(levelId, stageScore, stars, campaignScore) {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
      this.data.completedLevels.sort((a, b) => a - b);
    }
    if (levelId < 50) {
      this.data.unlockedLevel = Math.max(this.data.unlockedLevel, levelId + 1);
    }
    this.data.highestLevelReached = Math.max(this.data.highestLevelReached, Math.min(50, levelId));

    const prev = this.data.levelStats[levelId] || { bestScore: 0, stars: 0 };
    this.data.levelStats[levelId] = {
      bestScore: Math.max(prev.bestScore, stageScore),
      stars: Math.max(prev.stars, stars),
    };

    if (levelId % 5 === 0) {
      const worldId = levelId / 5;
      if (!this.data.bonusUnlocked.includes(worldId)) {
        this.data.bonusUnlocked.push(worldId);
      }
    }

    this.data.totalScore = Math.max(this.data.totalScore, campaignScore);
    this.recordHighScore(campaignScore, levelId);
    this.save();
  }

  recordBonusComplete(bonusId, score, campaignScore) {
    const prev = this.data.bonusBestScores[bonusId] || 0;
    this.data.bonusBestScores[bonusId] = Math.max(prev, score);
    this.data.totalScore = Math.max(this.data.totalScore, campaignScore);
    this.save();
  }

  recordHighScore(score, level) {
    if (score <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    // Avoid duplicating exact same run entry if same score & date already top
    const list = this.data.highScores.slice();
    list.push({ score: Math.floor(score), level, date: today });
    list.sort((a, b) => b.score - a.score);
    // Keep unique top 10
    const dedup = [];
    for (const item of list) {
      if (!dedup.some(x => x.score === item.score && x.level === item.level && x.date === item.date)) {
        dedup.push(item);
      }
      if (dedup.length >= 10) break;
    }
    this.data.highScores = dedup;
    this.save();
  }

  getBestHighScore() {
    return this.data.highScores.length ? this.data.highScores[0].score : 0;
  }

  getWorldCompletion(worldId) {
    const start = (worldId - 1) * 5 + 1;
    let cleared = 0;
    let stars = 0;
    for (let i = start; i < start + 5; i++) {
      if (this.data.completedLevels.includes(i)) cleared++;
      stars += this.data.levelStats[i]?.stars || 0;
    }
    return { cleared, total: 5, percent: Math.round((cleared / 5) * 100), stars, maxStars: 15 };
  }

  getTotalStars() {
    return Object.values(this.data.levelStats).reduce((acc, s) => acc + (s.stars || 0), 0);
  }

  resetAllProgress() {
    const keepSettings = structuredClone(this.data.settings);
    this.data = createFreshSave();
    this.data.settings = keepSettings;
    this.save();
  }
}
