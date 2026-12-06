// Web Audio API Sound & Original Nautical Chiptune Music Engine.
// Loads all 18 WAV SFX in assets/sounds/ and all 15 music scores in assets/music/.

const SOUND_FILES = [
  'button_hover', 'button_click', 'bomb_place', 'bomb_fuse',
  'explosion', 'chain_explosion', 'crate_break', 'enemy_defeat',
  'enemy_spawn', 'powerup', 'spinach', 'extra_life',
  'player_damage', 'player_defeat', 'exit_discover', 'exit_activate',
  'level_complete', 'countdown_warn',
];

const MUSIC_FILES = [
  'main_menu',
  'world_1', 'world_2', 'world_3', 'world_4', 'world_5',
  'world_6', 'world_7', 'world_8', 'world_9', 'world_10',
  'bonus', 'victory', 'gameover', 'ending',
];

import { fetchJson, fetchBuffer } from './assets.js';

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioManager {
  constructor(settings) {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.soundBuffers = new Map();
    this.musicScores = new Map();
    this.rawSounds = new Map(); // ArrayBuffers decoded once AudioContext unlocks

    this.musicVolume = settings.musicVolume ?? 0.65;
    this.sfxVolume = settings.sfxVolume ?? 0.8;
    this.muted = Boolean(settings.muted);       // tüm sesler kapalı
    this.musicOff = Boolean(settings.musicOff); // yalnızca müzik kapalı

    this.currentTrackKey = null;
    this.pendingTrackKey = null;
    this.tempoMultiplier = 1.0;
    this._stepIndex = 0;
    this._nextStepTime = 0;
    this._schedulerTimer = null;
    this._unlocked = false;
  }

  async preload() {
    // Arka planda iner (açılışı bekletmez); önce menü müziği, sonra sesler, sonra diğer müzikler
    const loadMusic = async (name) => {
      try {
        this.musicScores.set(name, await fetchJson(`./assets/music/${name}.json`));
        // Bu parça çalınmak istenmiş ama henüz inmemişse şimdi başlat
        if (this.currentTrackKey === name && !this._schedulerTimer) this.playMusic(name, true);
      } catch (e) {
        console.warn(`[Audio] Müzik inemedi ${name}:`, e);
      }
    };
    await loadMusic('main_menu');
    await Promise.all(SOUND_FILES.map(async (name) => {
      try {
        const ab = await fetchBuffer(`./assets/sounds/${name}.wav`);
        this.rawSounds.set(name, ab);
        if (this.ctx) this._decodeAllSounds(); // ses motoru açıksa hemen çöz
      } catch (e) {
        console.warn(`[Audio] Ses inemedi ${name}:`, e);
      }
    }));
    await Promise.all(MUSIC_FILES.filter((n) => n !== 'main_menu').map(loadMusic));
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
      this._buildNoiseBuffer();
      this._decodeAllSounds();
    }
    return this.ctx;
  }

  /** Arka plana geçince ses motorunu tamamen durdur, dönünce devam ettir */
  setBackground(hidden) {
    this._hidden = hidden;
    if (!this.ctx) return;
    try {
      if (hidden) this.ctx.suspend();
      else this.ctx.resume();
    } catch (_) {}
  }

  unlock() {
    if (this._hidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this._unlocked) {
      this._unlocked = true;
      if (this.pendingTrackKey) {
        const track = this.pendingTrackKey;
        this.pendingTrackKey = null;
        this.playMusic(track, true);
      }
    }
  }

  _buildNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 0.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  _decodeAllSounds() {
    if (!this.ctx) return;
    for (const [name, ab] of this.rawSounds.entries()) {
      if (this.soundBuffers.has(name)) continue;
      // slice() creates a fresh copy because decodeAudioData detaches the buffer
      this.ctx.decodeAudioData(ab.slice(0))
        .then((decoded) => this.soundBuffers.set(name, decoded))
        .catch(() => {});
    }
  }

  applyVolumes() {
    if (!this.musicGain || !this.sfxGain) return;
    const m = this.muted || this.musicOff ? 0 : this.musicVolume;
    const s = this.muted ? 0 : this.sfxVolume;
    const now = this.ctx ? this.ctx.currentTime : 0;
    this.musicGain.gain.setValueAtTime(m, now);
    this.sfxGain.gain.setValueAtTime(s, now);
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyVolumes();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /** Ses düğmesi durumu — 0: hepsi açık, 1: müzik kapalı, 2: müzik + efektler kapalı */
  get soundMode() {
    return this.muted ? 2 : this.musicOff ? 1 : 0;
  }

  /** Her basışta sıradaki duruma geçer: açık → müziksiz → sessiz → açık */
  cycleSoundMode() {
    const next = (this.soundMode + 1) % 3;
    this.musicOff = next === 1;
    this.muted = next === 2;
    this.applyVolumes();
    return next;
  }

  setTempoMultiplier(mult) {
    this.tempoMultiplier = Math.max(0.75, Math.min(1.5, mult));
  }

  playSfx(name, rate = 1.0, volumeScale = 1.0) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'suspended') return;

    const buf = this.soundBuffers.get(name);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      const g = ctx.createGain();
      g.gain.value = volumeScale;
      src.connect(g);
      g.connect(this.sfxGain);
      src.start();
    } else {
      // Lightweight fallback synth beep if decode is still finishing on very first click
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(name === 'explosion' ? 110 : 580, ctx.currentTime);
      g.gain.setValueAtTime(0.18 * volumeScale, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    }
  }

  playMusic(trackKey, forceRestart = false) {
    if (!forceRestart && this.currentTrackKey === trackKey && this._schedulerTimer) {
      return;
    }
    this.pendingTrackKey = trackKey;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'suspended') {
      this.currentTrackKey = trackKey;
      return;
    }
    if (!this.musicScores.has(trackKey)) {
      // Henüz inmedi: eskisini durdur, inince preload başlatacak
      this.stopMusic();
      this.currentTrackKey = trackKey;
      return;
    }

    this.stopMusic();
    this.currentTrackKey = trackKey;
    this.pendingTrackKey = null;
    this._stepIndex = 0;
    this._nextStepTime = ctx.currentTime + 0.04;

    this._schedulerTimer = window.setInterval(() => this._scheduleLoop(), 40);
  }

  stopMusic() {
    if (this._schedulerTimer) {
      window.clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
    this.currentTrackKey = null;
  }

  _scheduleLoop() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const score = this.musicScores.get(this.currentTrackKey);
    if (!score) return;

    const lookAhead = 0.14;
    const stepDur = (60 / (score.bpm * this.tempoMultiplier)) / (score.stepsPerBeat || 2);
    const totalSteps = score.channels.lead.notes.length;

    while (this._nextStepTime < ctx.currentTime + lookAhead) {
      if (this._stepIndex >= totalSteps) {
        if (score.loop) {
          this._stepIndex = 0;
        } else {
          this.stopMusic();
          return;
        }
      }
      this._playStep(score, this._stepIndex, this._nextStepTime, stepDur);
      this._nextStepTime += stepDur;
      this._stepIndex++;
    }
  }

  _playStep(score, idx, when, dur) {
    const { lead, harmony, bass, drums } = score.channels;
    if (lead && lead.notes[idx]) {
      this._triggerVoice(lead.wave || 'square', midiToFreq(lead.notes[idx]), when, dur * 0.86, lead.gain ?? 0.14);
    }
    if (harmony && harmony.notes[idx]) {
      this._triggerVoice(harmony.wave || 'triangle', midiToFreq(harmony.notes[idx]), when, dur * 0.88, harmony.gain ?? 0.10);
    }
    if (bass && bass.notes[idx]) {
      this._triggerVoice(bass.wave || 'triangle', midiToFreq(bass.notes[idx]), when, dur * 0.9, bass.gain ?? 0.18);
    }
    if (drums && drums.pattern) {
      const ch = drums.pattern[idx % drums.pattern.length];
      if (ch === 'K') this._triggerKick(when, drums.gain ?? 0.11);
      else if (ch === 'S') this._triggerSnare(when, drums.gain ?? 0.09);
      else if (ch === 'H') this._triggerHat(when, (drums.gain ?? 0.09) * 0.55);
    }
  }

  _triggerVoice(wave, freq, when, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gainVal, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(when);
    osc.stop(when + dur + 0.015);
  }

  _triggerKick(when, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.09);
    g.gain.setValueAtTime(gainVal * 1.4, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.1);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(when);
    osc.stop(when + 0.11);
  }

  _triggerSnare(when, gainVal) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.08);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(when);
    src.stop(when + 0.09);
  }

  _triggerHat(when, gainVal) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.035);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(when);
    src.stop(when + 0.04);
  }
}
