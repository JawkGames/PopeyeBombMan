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

// ===== İkonlar: assets/ui/boost_icons.webp (tools/cizim üretir) =====
// Sayfa düzeni: BOOST_SPECS sırasıyla bir satır ikon + son hücrede güçlendirme düğmesi.
const iconCache = new Map();
let sheet = null;
const ORDER = Object.keys(BOOST_SPECS);

/** main.js, görseller yüklenince sayfayı verir */
export function setBoostSheet(img) {
  sheet = img;
  iconCache.clear();
}

function cellURL(index) {
  if (iconCache.has(index)) return iconCache.get(index);
  if (!sheet) return '';
  const cell = sheet.height;
  const c = document.createElement('canvas');
  c.width = c.height = cell;
  c.getContext('2d').drawImage(sheet, index * cell, 0, cell, cell, 0, 0, cell, cell);
  const url = c.toDataURL('image/png');
  iconCache.set(index, url);
  return url;
}

/** Güçlendirme ikonunun dataURL'i (önbellekli) */
export function boostIconURL(id) {
  const i = ORDER.indexOf(id);
  return cellURL(i < 0 ? ORDER.indexOf('score_x2') : i);
}

/** Şimşek ikonlu "güçlendirme" düğmesi görseli */
export function boostButtonIconURL() {
  return cellURL(ORDER.length);
}
