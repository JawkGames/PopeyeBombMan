// Varlık yükleyici — mobil için optimize:
// - Açılışta sadece oyunun her yerde kullandığı çekirdek görseller + küçük bölüm listesi (index.json) iner.
// - Bölüm verisi, o dünyanın zemin seti ve bölümdeki düşmanların görselleri bölüme girerken iner;
//   bir sonraki bölüm, oynanan bölüm sırasında arka planda önceden indirilir.
// - İnemeyen dosya birkaç kez otomatik yeniden denenir (geçici ağ hatasında oyun takılmaz).

import { ENEMY_SPECS } from './config.js';

const RETRIES = 4;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Yeniden denemeli fetch (JSON) */
export async function fetchJson(url) {
  let lastErr;
  for (let i = 0; i < RETRIES; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      lastErr = new Error(`${url} (${res.status})`);
    } catch (e) {
      lastErr = e;
    }
    await wait(400 * (i + 1));
  }
  throw lastErr;
}

/** Yeniden denemeli fetch (ham veri) */
export async function fetchBuffer(url) {
  let lastErr;
  for (let i = 0; i < RETRIES; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.arrayBuffer();
      lastErr = new Error(`${url} (${res.status})`);
    } catch (e) {
      lastErr = e;
    }
    await wait(400 * (i + 1));
  }
  throw lastErr;
}

function loadImageOnce(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Görsel yüklenemedi: ${src}`));
    img.src = src;
  });
}

async function loadImage(src) {
  let lastErr;
  for (let i = 0; i < RETRIES; i++) {
    try {
      // Yeniden denemede tarayıcı önbelleğindeki hatalı yanıtı atla
      return await loadImageOnce(i === 0 ? src : `${src}${src.includes('?') ? '&' : '?'}r=${i}`);
    } catch (e) {
      lastErr = e;
      await wait(400 * (i + 1));
    }
  }
  throw lastErr;
}

// Oyunun canvas'ta çizdiği çekirdek görseller (menü/arayüz görselleri HTML/CSS ile kendi yüklenir)
const CORE_IMAGES = {
  popeye: './assets/characters/popeye_sheet.webp',
  bombs: './assets/bombs/bomb_sheet.webp',
  explosions: './assets/explosions/explosion_sheet.webp',
  particles: './assets/explosions/particles_sheet.webp',
  powerups: './assets/powerups/powerups_sheet.webp',
  menuSahne: './assets/backgrounds/menu_sahne.webp',       // canlı menü sahnesi parçaları
  menuKarakter: './assets/backgrounds/menu_karakter.webp',
};
const CORE_JSON = {
  campaign: './levels/index.json',
  popeyeAtlas: './assets/characters/popeye_sheet.json',
  menuSahne: './assets/backgrounds/menu_sahne.json',
  menuKarakter: './assets/backgrounds/menu_karakter.json',
};

const tilesetPath = (key) => `./assets/tiles/${key}.webp`;
const enemyPath = (id) => `./assets/enemies/${id}_sheet.webp`;

export class AssetLoader {
  constructor() {
    this.images = {};
    this.json = {};
    this._imgJobs = new Map();   // key -> Promise
    this._stageJobs = new Map(); // 'L5' / 'B2' -> Promise<data>
  }

  /** Açılış: sadece çekirdek. */
  async loadAll(onProgress) {
    const jobs = [
      ...Object.entries(CORE_IMAGES).map(([k, src]) => () => this._image(k, src)),
      ...Object.entries(CORE_JSON).map(([k, src]) => () => fetchJson(src).then((d) => { this.json[k] = d; })),
    ];
    let done = 0;
    await Promise.all(jobs.map((job) => job().then(() => {
      done++;
      if (onProgress) onProgress(done / jobs.length);
    })));
  }

  _image(key, src) {
    if (this.images[key]) return Promise.resolve(this.images[key]);
    if (!this._imgJobs.has(key)) {
      const job = loadImage(src).then((img) => {
        this.images[key] = img;
        return img;
      });
      job.catch(() => this._imgJobs.delete(key)); // başarısızsa sonra tekrar denenebilsin
      this._imgJobs.set(key, job);
    }
    return this._imgJobs.get(key);
  }

  /** Bölüm verisi: kind 'L' (kampanya, id) veya 'B' (bonus, dünya no) */
  stageData(kind, id) {
    const key = `${kind}${id}`;
    if (!this._stageJobs.has(key)) {
      const job = fetchJson(`./levels/stages/${key}.json`);
      job.catch(() => this._stageJobs.delete(key));
      this._stageJobs.set(key, job);
    }
    return this._stageJobs.get(key);
  }

  /** Bir bölümün ihtiyaç duyduğu görsel anahtarları (zemin seti + olası tüm düşmanlar) */
  stageImageList(data, extraEnemyTypes = []) {
    const list = [];
    const tiles = data.tileset || `world_${data.world}`;
    list.push([`tile_${tiles}`, tilesetPath(tiles)]);
    const types = new Set(extraEnemyTypes);
    (data.enemies || []).forEach((e) => types.add(e.type));
    (data.enemyTypes || []).forEach((t) => types.add(t));
    for (const t of types) {
      const spec = ENEMY_SPECS[t];
      if (spec) list.push([spec.sheet, enemyPath(t)]);
    }
    return list;
  }

  /** Bölümü oynanır hale getirir: veri + görseller */
  async prepareStage(kind, id, extraEnemyTypesFor) {
    const data = await this.stageData(kind, id);
    const extra = extraEnemyTypesFor ? extraEnemyTypesFor(data) : [];
    await Promise.all(this.stageImageList(data, extra).map(([k, src]) => this._image(k, src)));
    return data;
  }

  /** Arka planda önceden indir (hata sessiz geçer, bölüme girerken tekrar denenir) */
  prefetchStage(kind, id, extraEnemyTypesFor) {
    this.prepareStage(kind, id, extraEnemyTypesFor).catch(() => {});
  }

  getImage(key) {
    return this.images[key];
  }

  getJson(key) {
    return this.json[key];
  }
}
