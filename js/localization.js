// Çok dilli metin sistemi. Diller js/lang/index.js listesinde, metinler js/lang/<kod>.js içinde.
// İngilizce hep yüklüdür; seçilen dil dosyası gerektiğinde indirilir. Eksik anahtar İngilizceden gösterilir.

import EN from './lang/en.js';
import { LANGUAGES, LANG_CODES } from './lang/index.js';

const cache = { en: EN };

export class Localization {
  constructor(lang = 'en') {
    this.lang = 'en';
    this._want = LANG_CODES.includes(lang) ? lang : 'en';
  }

  /** Başlangıçta seçili dili yükler */
  init() {
    return this.setLanguage(this._want);
  }

  /** Dili değiştirir (dosyası yoksa indirir). Başarılıysa true döner. */
  async setLanguage(lang) {
    if (!LANG_CODES.includes(lang)) return false;
    if (!cache[lang]) {
      try {
        cache[lang] = (await import(`./lang/${lang}.js`)).default;
      } catch (err) {
        console.warn('[PopeyeBombMan] Dil yüklenemedi:', lang, err);
        return false;
      }
    }
    this.lang = lang;
    const info = this.info();
    document.documentElement.lang = lang;
    document.body.classList.toggle('rtl', Boolean(info.rtl));
    return true;
  }

  getLanguage() {
    return this.lang;
  }

  info(code = this.lang) {
    return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
  }

  t(key) {
    const parts = key.split('.');
    const get = (root) => parts.reduce((cur, p) => (cur && Object.prototype.hasOwnProperty.call(cur, p) ? cur[p] : undefined), root);
    const v = get(cache[this.lang]);
    if (v !== undefined) return v;
    const fb = get(EN);
    return fb !== undefined ? fb : key;
  }

  /** Bölüm/dünya adı gibi { en, tr } nesneleri: önce nesnedeki dil, sonra dil dosyasının titles tablosu, sonra İngilizce */
  pick(localizedObj) {
    if (!localizedObj) return '';
    if (typeof localizedObj === 'string') return localizedObj;
    const titles = cache[this.lang] && cache[this.lang].titles;
    return localizedObj[this.lang] || (titles && titles[localizedObj.en]) || localizedObj.en || '';
  }
}
