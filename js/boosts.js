// Reklamla açılan güçlendirmeler: süre takibi, etki toplama ve kodla çizilen ikonlar.
// Hangi gücün ne yaptığı config.js -> BOOST_SPECS tablosunda; burası sadece o tabloyu uygular.

import { BOOST_SPECS } from './config.js';

export class BoostManager {
  constructor() {
    this.active = new Map(); // id -> { stage: bool, stageKey, timer }
  }

  clear() {
    this.active.clear();
  }

  /** Yeni bölüme geçince "bölüm boyunca" güçler biter; aynı bölüm tekrar (ölüm) ise kalır. */
  onStageStart(stageKey) {
    for (const [id, b] of this.active) {
      if (b.stage && b.stageKey !== stageKey) this.active.delete(id);
    }
  }

  /** Süreli/bölümlük gücü verir. mode: 'long' | 'short' */
  grant(id, mode, stageKey) {
    const spec = BOOST_SPECS[id];
    if (!spec || spec.instant) return;
    const dur = spec[mode];
    const cur = this.active.get(id);
    if (dur === 'stage') {
      this.active.set(id, { stage: true, stageKey, timer: Infinity });
    } else if (!cur || !cur.stage) {
      // Süre üst üste eklenir
      this.active.set(id, { stage: false, stageKey, timer: (cur ? cur.timer : 0) + dur });
    }
  }

  tick(dt) {
    for (const [id, b] of this.active) {
      if (b.stage) continue;
      b.timer -= dt;
      if (b.timer <= 0) this.active.delete(id);
    }
  }

  has(id) {
    return this.active.has(id);
  }

  /** Sayısal etkilerin toplamı (bombs, fire, speed) */
  sum(field) {
    let t = 0;
    for (const id of this.active.keys()) {
      const v = BOOST_SPECS[id].mods[field];
      if (typeof v === 'number') t += v;
    }
    return t;
  }

  /** Açık/kapalı etki (remote, pierce, shield...) */
  flag(field) {
    for (const id of this.active.keys()) {
      if (BOOST_SPECS[id].mods[field]) return true;
    }
    return false;
  }

  /** En güçlü değer (fuse: en kısa, flameMul/scoreMul: en büyük) */
  best(field, pick = Math.max) {
    let v = null;
    for (const id of this.active.keys()) {
      const m = BOOST_SPECS[id].mods[field];
      if (typeof m === 'number') v = v === null ? m : pick(v, m);
    }
    return v;
  }

  list() {
    return [...this.active.entries()].map(([id, b]) => ({ id, stage: b.stage, timer: b.timer }));
  }
}

// ==================== KODLA ÇİZİLEN İKONLAR ====================

const INK = '#16243D';
const iconCache = new Map();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stroke(ctx, w = 3) {
  ctx.lineWidth = w;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function bomb(ctx, x, y, r, body = '#2B2F3A') {
  // fitil
  ctx.beginPath();
  ctx.moveTo(x + r * 0.45, y - r * 0.8);
  ctx.quadraticCurveTo(x + r * 0.9, y - r * 1.45, x + r * 1.25, y - r * 1.15);
  stroke(ctx, Math.max(2, r * 0.16));
  // gövde
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, '#6B7488');
  g.addColorStop(1, body);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx, Math.max(2, r * 0.16));
  // kapak
  ctx.fillStyle = '#9AA3B5';
  roundRect(ctx, x + r * 0.2, y - r * 1.0, r * 0.55, r * 0.35, 2);
  ctx.fill();
  stroke(ctx, 1.5);
  // parlama
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.38, r * 0.22, r * 0.14, -0.7, 0, Math.PI * 2);
  ctx.fill();
  // kıvılcım
  ctx.fillStyle = '#FFE14D';
  star(ctx, x + r * 1.28, y - r * 1.18, r * 0.32, 5);
}

function star(ctx, x, y, r, n = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 1.5);
}

function flame(ctx, x, y, s, c1 = '#FFE14D', c2 = '#FF5A1F') {
  const g = ctx.createLinearGradient(x, y - s, x, y + s * 0.8);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.25, y - s * 0.45, x + s * 0.85, y - s * 0.2, x + s * 0.6, y + s * 0.45);
  ctx.bezierCurveTo(x + s * 0.45, y + s * 0.85, x - s * 0.45, y + s * 0.85, x - s * 0.6, y + s * 0.45);
  ctx.bezierCurveTo(x - s * 0.8, y, x - s * 0.3, y - s * 0.3, x - s * 0.15, y - s * 0.65);
  ctx.bezierCurveTo(x - s * 0.05, y - s * 0.4, x + s * 0.05, y - s * 0.6, x, y - s);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.fillStyle = 'rgba(255,255,210,0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.35, s * 0.22, s * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}

function bolt(ctx, x, y, s, c = '#FFE14D') {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.15, y - s);
  ctx.lineTo(x - s * 0.5, y + s * 0.1);
  ctx.lineTo(x - s * 0.02, y + s * 0.1);
  ctx.lineTo(x - s * 0.2, y + s);
  ctx.lineTo(x + s * 0.5, y - s * 0.15);
  ctx.lineTo(x + s * 0.02, y - s * 0.15);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.2);
}

function heart(ctx, x, y, s, c = '#FF5C8A') {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s * 1.0, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.0, x + s * 1.3, y, x, y + s * 0.85);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.8);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.42, y - s * 0.3, s * 0.18, s * 0.12, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

function clock(ctx, x, y, r, face = '#FFF7E0') {
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx, 2.8);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - r * 0.62);
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.48, y + r * 0.18);
  stroke(ctx, 2.6);
}

function crate(ctx, x, y, s) {
  ctx.fillStyle = '#C98A4B';
  roundRect(ctx, x - s, y - s, s * 2, s * 2, 3);
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  stroke(ctx, 2);
}

function snowflake(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.25, -r * 0.8);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.25, -r * 0.8);
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  }
  ctx.restore();
}

function shieldShape(ctx, x, y, s, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.9, y - s * 0.8, x + s * 0.85, y - s * 0.6);
  ctx.quadraticCurveTo(x + s * 0.85, y + s * 0.5, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.85, y + s * 0.5, x - s * 0.85, y - s * 0.6);
  ctx.quadraticCurveTo(x - s * 0.9, y - s * 0.8, x, y - s);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.8);
}

function text(ctx, str, x, y, size, fill = '#FFFFFF') {
  ctx.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size * 0.22);
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

const GLYPHS = {
  double_bomb(ctx) { bomb(ctx, 25, 38, 12); bomb(ctx, 40, 30, 12); },
  mega_fire(ctx) { flame(ctx, 32, 33, 20); text(ctx, '+2', 46, 47, 15); },
  mine_bomb(ctx) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    for (const r of [17, 23]) { ctx.beginPath(); ctx.arc(30, 36, r, -2.4, -0.7); ctx.stroke(); }
    bomb(ctx, 30, 36, 12, '#5A1020');
    text(ctx, '!', 30, 37, 14, '#FFE14D');
  },
  remote(ctx) {
    ctx.beginPath(); ctx.moveTo(38, 22); ctx.lineTo(46, 8); stroke(ctx, 3);
    ctx.fillStyle = '#FF4E4E'; ctx.beginPath(); ctx.arc(46, 8, 4, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
    ctx.fillStyle = '#3A4458'; roundRect(ctx, 18, 20, 28, 34, 6); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#FF4E4E'; ctx.beginPath(); ctx.arc(32, 32, 7, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
    ctx.fillStyle = '#7FD3FF'; roundRect(ctx, 24, 43, 16, 6, 2); ctx.fill(); stroke(ctx, 1.5);
  },
  quick_fuse(ctx) { bomb(ctx, 28, 36, 14); bolt(ctx, 46, 34, 13); },
  long_flame(ctx) { flame(ctx, 28, 32, 19); clock(ctx, 45, 45, 10); },
  pierce(ctx) {
    crate(ctx, 32, 34, 11);
    ctx.beginPath(); ctx.moveTo(8, 34); ctx.lineTo(54, 34); stroke(ctx, 7);
    ctx.beginPath(); ctx.moveTo(8, 34); ctx.lineTo(54, 34); ctx.lineWidth = 3.5; ctx.strokeStyle = '#FFE14D'; ctx.stroke();
    ctx.fillStyle = '#FFE14D'; ctx.beginPath(); ctx.moveTo(58, 34); ctx.lineTo(48, 27); ctx.lineTo(48, 41); ctx.closePath(); ctx.fill(); stroke(ctx, 2);
  },
  speed(ctx) {
    for (const [y, l] of [[24, 16], [34, 22], [44, 14]]) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(10 + l, y); stroke(ctx, 4); }
    ctx.fillStyle = '#F4F1E8';
    ctx.beginPath(); ctx.moveTo(30, 18); ctx.lineTo(40, 18); ctx.lineTo(42, 36); ctx.lineTo(56, 40); ctx.lineTo(56, 48); ctx.lineTo(28, 48); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#FF6B4A'; roundRect(ctx, 28, 44, 28, 5, 2); ctx.fill(); stroke(ctx, 1.5);
  },
  wall_pass(ctx) {
    ctx.setLineDash([5, 4]);
    ctx.fillStyle = 'rgba(201,160,107,0.5)'; roundRect(ctx, 22, 14, 20, 38, 3); ctx.fill(); stroke(ctx, 2.5);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.arc(34, 28, 12, Math.PI, 0); ctx.lineTo(46, 46); ctx.lineTo(42, 42); ctx.lineTo(38, 46); ctx.lineTo(34, 42); ctx.lineTo(30, 46); ctx.lineTo(26, 42); ctx.lineTo(22, 46); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(30, 29, 2.2, 0, Math.PI * 2); ctx.arc(38, 29, 2.2, 0, Math.PI * 2); ctx.fill();
  },
  flame_vest(ctx) { shieldShape(ctx, 32, 33, 20, '#3C7BD6'); flame(ctx, 32, 35, 11); },
  shield(ctx) {
    shieldShape(ctx, 32, 33, 21, '#2FA85A');
    ctx.fillStyle = '#E9F7D8'; roundRect(ctx, 23, 24, 18, 20, 3); ctx.fill(); stroke(ctx, 2);
    ctx.fillStyle = '#2FA85A';
    ctx.beginPath(); ctx.ellipse(32, 34, 5, 7, 0.5, 0, Math.PI * 2); ctx.fill();
  },
  freeze(ctx) { snowflake(ctx, 32, 33, 20); },
  score_x2(ctx) { ctx.fillStyle = '#FFE14D'; star(ctx, 32, 33, 23, 5, 0.52); text(ctx, 'x2', 32, 35, 18, '#FFFFFF'); },
  extra_life(ctx) { heart(ctx, 30, 33, 19); text(ctx, '+1', 46, 47, 15); },
  add_time(ctx) { clock(ctx, 30, 34, 18); text(ctx, '+', 47, 18, 20, '#6BFF95'); },
};

/** İkonun dataURL'i (önbellekli; 64 birimde çizilir, 128 px basılır) */
export function boostIconURL(id) {
  if (iconCache.has(id)) return iconCache.get(id);
  const spec = BOOST_SPECS[id];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.scale(2, 2); // 64 birimlik çizim, 2 kat keskin
  // rozet zemini
  const g = ctx.createRadialGradient(24, 20, 4, 32, 32, 32);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.18, spec ? spec.color : '#FFD84D');
  g.addColorStop(1, shade(spec ? spec.color : '#FFD84D', -0.45));
  ctx.fillStyle = g;
  roundRect(ctx, 3, 3, 58, 58, 16);
  ctx.fill();
  stroke(ctx, 3.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, 7, 7, 50, 50, 12);
  ctx.stroke();
  (GLYPHS[id] || GLYPHS.score_x2)(ctx);
  const url = c.toDataURL('image/png');
  iconCache.set(id, url);
  return url;
}

/** Şimşek ikonlu "güçlendirme" butonu görseli */
export function boostButtonIconURL() {
  if (iconCache.has('__btn')) return iconCache.get('__btn');
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);
  const g = ctx.createRadialGradient(36, 30, 6, 48, 48, 48);
  g.addColorStop(0, '#FFF6B0');
  g.addColorStop(0.35, '#FFC21F');
  g.addColorStop(1, '#B8620C');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(48, 48, 43, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(48, 48, 36, Math.PI * 1.1, Math.PI * 1.7);
  ctx.stroke();
  ctx.save();
  ctx.scale(1.5, 1.5);
  bolt(ctx, 32, 32, 18, '#FFFFFF');
  ctx.restore();
  const url = c.toDataURL('image/png');
  iconCache.set('__btn', url);
  return url;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = f((n >> 16) & 255);
  const gg = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${gg},${b})`;
}
