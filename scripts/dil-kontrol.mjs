// Dil dosyalarını İngilizceyle karşılaştırır: eksik / fazla anahtar, dizi uzunluğu, bölüm adı sayısı.
// Kullanım: node scripts/dil-kontrol.mjs
import { LANGUAGES } from '../js/lang/index.js';
import { WORLD_NAMES, LEVEL_NAMES } from '../js/lang/titles.js';
const en = (await import('../js/lang/en.js')).default;
const anahtar = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? anahtar(v, p + k + '.') : [[p + k, v]]));
const enK = new Map(anahtar(en));
let hata = 0;
for (const { code } of LANGUAGES) {
  if (code === 'en') continue;
  const d = (await import(`../js/lang/${code}.js`)).default;
  const { titles, ...govde } = d;
  const k = new Map(anahtar(govde));
  const eksik = [...enK.keys()].filter((x) => !k.has(x));
  const fazla = [...k.keys()].filter((x) => !enK.has(x));
  const dizi = [...enK].filter(([x, v]) => Array.isArray(v) && k.has(x) && k.get(x).length !== v.length).map(([x]) => x);
  const adEksik = code === 'tr' ? [] : [...WORLD_NAMES, ...LEVEL_NAMES].filter((x) => !titles || !titles[x]);
  if (eksik.length || fazla.length || dizi.length || adEksik.length) {
    hata++;
    console.log(code, { eksik, fazla, dizi, adEksik: adEksik.length });
  }
}
console.log(hata ? `HATA: ${hata} dil` : `Tamam: ${LANGUAGES.length} dil, ${enK.size} anahtar`);
process.exit(hata ? 1 : 0);
