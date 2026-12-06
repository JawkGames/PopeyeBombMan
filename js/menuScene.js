// Canlı menü sahnesi — tools/cizim'in çizdiği parçaları (menu_sahne / menu_karakter atlasları) 640x360'lık
// sahnede canlandırır: akan deniz, salınan demirli gemiler, dönen fener ışığı, parlayan güneş, kayan bulutlar,
// martılar, fitili yanan bomba, hareketli Popeye, gidip gelen yengeç ve denizanası.
// Sadece menü ekranlarında çalışır; görünmezken döngü durur (pil dostu).

const W = 640, H = 360, UFUK = 205, DENIZ_ALT = 300;
const TAU = Math.PI * 2;
const GOK = [[0, '#2E8FE0'], [0.55, '#6CC0F5'], [1, '#D8F2FF']];
const DENIZ = [[0, '#4CC6EA'], [0.4, '#1F9AD6'], [1, '#12669E']];
const GUNES = [500, 70];
const LAMBA = [108, 112];
const BULUTLAR = [[90, 58, 1.5, 4], [330, 40, 1.15, 3], [585, 132, 1.25, 5.5], [228, 112, 0.8, 2.4], [440, 150, 0.6, 1.8]];
const GEMILER = [[196, 212, 0.46, 's', 0.4, true], [560, 226, 0.72, 'm', 1.9], [445, 236, 1.05, 'k', 0]];
const MARTILAR = [[150, 96, 1, 11, 0], [176, 86, 0.75, 9, 1.3], [392, 96, 0.9, 12, 2.1], [300, 142, 0.65, 8, 0.6]];
const POPEYE = [320, 346], BOMBA = [372, 350], FITIL = [397, 290];

/** Sözde rastgele (sabit) */
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Belirtilen sürelerde sırayla oynayan basit davranış zinciri */
class Davranis {
  constructor(adimlar) { this.adimlar = adimlar; this.i = 0; this.t = 0; }
  get adim() { return this.adimlar[this.i]; }
  ilerle(dt) {
    this.t += dt;
    const a = this.adim;
    if (a.bitti ? a.bitti(this) : this.t >= a.sure) { this.i = (this.i + 1) % this.adimlar.length; this.t = 0; }
  }
}

export class MenuScene {
  /** @param {HTMLElement} kok ekranların kabı  @param {{sahne, karakter, sahneJson, karakterJson}} varlik */
  constructor(kok, varlik) {
    this.v = varlik;
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'menu-scene';
    this.canvas.setAttribute('aria-hidden', 'true');
    kok.prepend(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.aktif = false;
    this.t = 0;
    this.son = 0;
    this.kivilcim = [];
    this._dongu = (ms) => this._kare(ms);
    this._boyut();
    window.addEventListener('resize', () => this._boyut());

    // Yengeç: sağa yürür → Popeye'ın yanında ona dönüp kıskacını uzatıp şaklatır → döner → sandık yanında dinlenir
    this.yengec = { x: 178, hal: new Davranis([
      { ad: 'sag', bitti: () => this.yengec.x >= 268 },
      { ad: 'on', sure: 3.2 },
      { ad: 'sol', bitti: () => this.yengec.x <= 178 },
      { ad: 'bekle', sure: 1.6 },
    ]) };
    // Denizanası: fıçı/sandık yanından Popeye'a doğru seker, bize bakıp zıplar, geri döner
    this.denizanasi = { x: 470, hal: new Davranis([
      { ad: 'bekle', sure: 2.2 },
      { ad: 'sol', bitti: () => this.denizanasi.x <= 430 },
      { ad: 'on', sure: 2.8 },
      { ad: 'sag', bitti: () => this.denizanasi.x >= 470 },
    ]) };
    this.popeye = { eylem: null, t: 0, bekle: 2.5 };
  }

  setActive(on) {
    if (on === this.aktif) return;
    this.aktif = on;
    this.canvas.style.display = on ? 'block' : 'none';
    if (on) { this.son = 0; this._boyut(); requestAnimationFrame(this._dongu); }
  }

  _boyut() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round((r.width || window.innerWidth) * dpr));
    const ch = Math.max(1, Math.round((r.height || window.innerHeight) * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    // Kapla: boşluk kalmaz; taşan kısım gökyüzünden (üstten) ve yanlardan kırpılır
    this.k = Math.max(cw / W, ch / H);
    this.ox = (cw - W * this.k) / 2;
    this.oy = ch - H * this.k;
  }

  _kare(ms) {
    if (!this.aktif) return;
    const dt = this.son ? Math.min(0.05, (ms - this.son) / 1000) : 0;
    this.son = ms;
    if (!document.hidden) { this._guncelle(dt); this._ciz(); }
    requestAnimationFrame(this._dongu);
  }

  // ==================== DAVRANIŞLAR ====================
  _guncelle(dt) {
    this.t += dt;
    const y = this.yengec, d = this.denizanasi;
    y.hal.ilerle(dt);
    if (y.hal.adim.ad === 'sag') y.x += 26 * dt;
    if (y.hal.adim.ad === 'sol') y.x -= 26 * dt;
    d.hal.ilerle(dt);
    if (d.hal.adim.ad === 'sol') d.x -= 20 * dt;
    if (d.hal.adim.ad === 'sag') d.x += 20 * dt;

    const p = this.popeye;
    p.t += dt;
    if (!p.eylem && p.t >= p.bekle) { // bekleme bitti: rastgele bir hareket
      const secenek = ['bas', 'el', 'isp', 'gul'];
      p.eylem = secenek[Math.floor(Math.random() * secenek.length)];
      p.t = 0;
    } else if (p.eylem && p.t >= this._eylemSure(p.eylem)) {
      p.eylem = null; p.t = 0; p.bekle = 2.2 + Math.random() * 2.2;
    }

    // fitil kıvılcımları
    const n = Math.random() < dt * 30 ? 1 + (Math.random() < 0.4 ? 1 : 0) : 0;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, h = 18 + Math.random() * 26;
      this.kivilcim.push({ x: FITIL[0], y: FITIL[1], vx: Math.cos(a) * h, vy: Math.sin(a) * h, t: 0, omur: 0.35 + Math.random() * 0.35 });
    }
    this.kivilcim = this.kivilcim.filter((k) => { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 70 * dt; return k.t < k.omur; });
  }

  _eylemSure(e) { return { bas: 2, el: 2.2, isp: 3, gul: 1.4 }[e]; }

  _popeyeKare() {
    const p = this.popeye, t = this.t;
    if (this.yengec.hal.adim.ad === 'on' && this.yengec.hal.t > 0.4) return 'p_yan'; // yengeç şaklatınca ona bakar
    if (!p.eylem) {
      if (t % 3.7 < 0.14) return 'p_kirp';
      return Math.floor(t / 0.65) % 2 ? 'p_dur1' : 'p_dur0';
    }
    const s = p.t;
    switch (p.eylem) {
      case 'bas': return s < 0.9 ? 'p_bas0' : 'p_bas1';
      case 'el': return Math.floor(s / 0.24) % 2 ? 'p_el1' : 'p_el0';
      case 'isp': return s < 0.8 ? 'p_isp0' : s < 1.5 ? 'p_isp1' : s < 1.75 ? 'p_guc0' : s < 2.8 ? 'p_guc1' : 'p_guc0';
      case 'gul': return Math.floor(s / 0.18) % 2 ? 'p_gul' : 'p_dur1';
      default: return 'p_dur0';
    }
  }

  // ==================== ÇİZİM ====================
  _parca(atlas, ad, x, y, s = 1) {
    const img = atlas === 'k' ? this.v.karakter : this.v.sahne;
    const p = (atlas === 'k' ? this.v.karakterJson : this.v.sahneJson).parcalar[ad];
    if (!p) return;
    this.ctx.drawImage(img, p.x, p.y, p.w, p.h, x + p.ox * s, y + p.oy * s, p.lw * s, p.lh * s);
  }

  _ciz() {
    const c = this.ctx, t = this.t;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#2E8FE0';
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.k, 0, 0, this.k, this.ox, this.oy);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';

    this._gok(c, t);
    this._parca('s', 'uzak', 0, 0);
    this._deniz(c, t);
    this._adaKopugu(c, t);
    const isikOnde = Math.sin(t * 0.9) >= 0; // ışık bize dönükken kulenin önünde
    GEMILER.filter((g) => g[5]).forEach((g) => this._gemi(c, t, g)); // adanın arkasındaki gemi
    if (!isikOnde) this._fenerIsigi(c, t);
    this._parca('s', 'ada', 0, 0);
    if (isikOnde) this._fenerIsigi(c, t);
    GEMILER.filter((g) => !g[5]).forEach((g) => this._gemi(c, t, g));
    this._parca('s', 'iskele', 0, 0);
    this._karakterler(c, t);
    this._kivilcimlar(c, t);

    // kenar kararması
    const v = c.createLinearGradient(0, -this.oy / this.k, 0, H);
    v.addColorStop(0, 'rgba(10,14,38,0.12)'); v.addColorStop(0.3, 'rgba(10,14,38,0)'); v.addColorStop(0.82, 'rgba(10,14,38,0)'); v.addColorStop(1, 'rgba(10,14,38,0.28)');
    c.fillStyle = v; c.fillRect(-this.ox / this.k, -this.oy / this.k, this.canvas.width / this.k, this.canvas.height / this.k);
  }

  _gok(c, t) {
    const ust = -this.oy / this.k - 2, sol = -this.ox / this.k - 2, gen = this.canvas.width / this.k + 4;
    const g = c.createLinearGradient(0, 0, 0, 214);
    GOK.forEach(([o, r]) => g.addColorStop(o, r));
    c.fillStyle = g; c.fillRect(sol, ust, gen, 214 - ust + 4);
    if (ust < 0) { c.fillStyle = GOK[0][1]; c.fillRect(sol, ust, gen, -ust); }

    // güneş: nabız gibi parlayan hale + yavaş dönen ışınlar
    const [gx, gy] = GUNES, nab = 1 + 0.07 * Math.sin(t * 1.3);
    c.save(); c.translate(gx, gy); c.rotate(t * 0.07);
    const isin = c.createRadialGradient(0, 0, 20, 0, 0, 175 * nab);
    isin.addColorStop(0, 'rgba(255,246,190,0.2)'); isin.addColorStop(1, 'rgba(255,246,190,0)');
    c.fillStyle = isin;
    for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 175 * nab, a, a + TAU / 28); c.closePath(); c.fill(); }
    c.restore();
    const hale = c.createRadialGradient(gx, gy, 6, gx, gy, 150 * nab);
    hale.addColorStop(0, 'rgba(255,250,200,0.95)'); hale.addColorStop(0.25, `rgba(255,240,160,${0.42 + 0.12 * Math.sin(t * 1.3)})`); hale.addColorStop(1, 'rgba(255,240,160,0)');
    c.fillStyle = hale; c.fillRect(gx - 160, Math.max(ust, gy - 160), 320, 320);
    c.save(); c.translate(gx, gy); c.scale(1 + 0.025 * Math.sin(t * 2), 1 + 0.025 * Math.sin(t * 2)); this._parca('s', 'gunes', 0, 0); c.restore();

    // bulutlar sağa kayar, sahneden çıkınca soldan döner
    BULUTLAR.forEach(([x, y, s, hiz], i) => {
      const yol = W + 180, bx = ((((x + t * hiz) + 90) % yol) + yol) % yol - 90;
      this._parca('s', `bulut${i}`, bx, y + Math.sin(t * 0.4 + i) * 1.2);
    });
    // martılar: kanat çırparak süzülür
    c.strokeStyle = 'rgba(42,56,88,0.8)'; c.lineCap = 'round';
    MARTILAR.forEach(([x, y, s, hiz, f]) => {
      const yol = W + 60, mx = ((((x + t * hiz) + 30) % yol) + yol) % yol - 30, my = y + Math.sin(t * 0.8 + f) * 4;
      const kanat = 4.5 * s * (0.25 + 0.75 * Math.abs(Math.sin(t * 5 + f * 3)));
      c.lineWidth = 1.3 * s; c.beginPath();
      c.moveTo(mx - 7 * s, my + (kanat - 3 * s) * 0.4); c.quadraticCurveTo(mx - 3.5 * s, my - kanat, mx, my);
      c.quadraticCurveTo(mx + 3.5 * s, my - kanat, mx + 7 * s, my + (kanat - 3 * s) * 0.4); c.stroke();
    });
  }

  _denizRenk(c) {
    const g = c.createLinearGradient(0, UFUK, 0, DENIZ_ALT);
    DENIZ.forEach(([o, r]) => g.addColorStop(o, r));
    return g;
  }

  _deniz(c, t) {
    const sol = -this.ox / this.k - 2, gen = this.canvas.width / this.k + 4;
    c.fillStyle = this._denizRenk(c); c.fillRect(sol, UFUK, gen, DENIZ_ALT - UFUK + 6);
    // güneşin denizdeki parıltı yolu
    for (let i = 0; i < 12; i++) {
      const y = UFUK + 3 + i * 4.6, w = 26 - i * 1.4 + Math.sin(t * 3 + i * 1.7) * 5, a = 0.5 - i * 0.035;
      c.fillStyle = `rgba(255,248,200,${Math.max(0, a * (0.6 + 0.4 * Math.sin(t * 4 + i)))})`;
      c.fillRect(GUNES[0] - w / 2 + Math.sin(t * 2 + i) * 4, y, w, 1.4 + i * 0.12);
    }
    // dalga sıraları: uzakta yavaş ve ince, yakında hızlı ve kalın; sıralar zıt yönlere akar
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = UFUK + 5 + ((DENIZ_ALT - UFUK - 8) * i * i) / 64 + Math.sin(t * 1.4 + i) * 0.7;
      const gn = 9 + i * 3.4, adim = gn * 2.6, hiz = (5 + i * 2.4) * (i % 2 ? 1 : -1), kay = t * hiz;
      c.strokeStyle = `rgba(255,255,255,${0.42 + 0.08 * Math.sin(t * 2 + i)})`; c.lineWidth = 0.9 + i * 0.22;
      c.beginPath();
      const j0 = Math.floor((sol - kay) / adim) - 1, j1 = Math.ceil((sol + gen - kay) / adim) + 1;
      for (let j = j0; j <= j1; j++) {
        if (hash(j, i) < 0.25) continue;
        const x = j * adim + kay + hash(i, 3) * 40, tepe = 2.2 + i * 0.3 + Math.sin(t * 2.2 + j) * 0.6;
        c.moveTo(x, y); c.quadraticCurveTo(x + gn / 2, y - tepe, x + gn, y);
      }
      c.stroke();
    }
    // parıltılar yanıp söner
    for (let i = 0; i < 26; i++) {
      const a = Math.sin(t * 2.3 + i * 2.1);
      if (a <= 0) continue;
      const x = hash(i, 7) * W, y = UFUK + 4 + hash(i, 9) * (DENIZ_ALT - UFUK) * 0.55, r = (1 + hash(i, 5) * 1.6) * (0.5 + a * 0.6);
      c.fillStyle = `rgba(255,255,255,${0.85 * a})`; this._yildizcik(c, x, y, r);
    }
  }

  _yildizcik(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y); c.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
    c.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y); c.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
    c.fill();
  }

  _adaKopugu(c, t) {
    c.save();
    c.strokeStyle = `rgba(255,255,255,${0.55 + 0.15 * Math.sin(t * 2)})`; c.lineWidth = 2.2;
    c.setLineDash([9, 6]); c.lineDashOffset = -t * 7;
    c.beginPath(); c.ellipse(112, 241, 112 + Math.sin(t * 1.6) * 2, 12 + Math.sin(t * 1.6) * 1.2, 0, 0.05, Math.PI - 0.05); c.stroke();
    c.lineWidth = 1.2; c.setLineDash([5, 9]); c.lineDashOffset = t * 5;
    c.beginPath(); c.ellipse(112, 243, 120, 15, 0, 0.1, Math.PI - 0.1); c.stroke();
    c.restore();
  }

  _fenerIsigi(c, t) {
    const [lx, ly] = LAMBA, cs = Math.cos(t * 0.9), sn = Math.sin(t * 0.9), yan = Math.sign(cs) || 1;
    const boy = 15 + 210 * Math.abs(cs), aci = 13 + 10 * (1 - Math.abs(cs)), guc = 0.35 + 0.35 * Math.abs(cs);
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(lx, ly, lx + yan * boy, ly);
    g.addColorStop(0, `rgba(255,244,170,${guc})`); g.addColorStop(1, 'rgba(255,244,170,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(lx + yan * 4, ly - 3); c.lineTo(lx + yan * boy, ly - aci - 4); c.lineTo(lx + yan * boy, ly + aci - 4); c.lineTo(lx + yan * 4, ly + 3); c.closePath(); c.fill();
    // lamba parlaması: ışık bize döndüğünde büyür
    const parla = 9 + 26 * Math.max(0, sn) * (1 - Math.abs(cs)) + Math.sin(t * 6) * 0.8;
    const h = c.createRadialGradient(lx, ly, 1, lx, ly, parla);
    h.addColorStop(0, 'rgba(255,255,230,0.9)'); h.addColorStop(0.35, 'rgba(255,240,150,0.45)'); h.addColorStop(1, 'rgba(255,240,150,0)');
    c.fillStyle = h; c.fillRect(lx - parla, ly - parla, parla * 2, parla * 2);
    c.restore();
  }

  _gemi(c, t, [x, y, s, tip, faz]) {
    const bob = Math.sin(t * 1.25 + faz) * 1.3 * s, rot = Math.sin(t * 0.95 + faz + 0.6) * 0.045;
    // zincir: pruvadaki delikten suyun altındaki çapaya
    const cr = Math.cos(rot), sr = Math.sin(rot), hx = 33 * s, hy = -4.5 * s;
    const ax = x + hx * cr - hy * sr, ay = y + bob + hx * sr + hy * cr;
    const bx = x + 41 * s + Math.sin(t * 0.7 + faz) * 1.2 * s, by = y + 28 * s;
    const kx = (ax + bx) / 2 + 5 * s, ky = (ay + by) / 2 + 2 * s;
    const n = Math.max(8, Math.round(22 * s));
    for (let i = 0; i <= n; i++) {
      const u = i / n, px = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * kx + u * u * bx, py = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * ky + u * u * by;
      const dx = 2 * (1 - u) * (kx - ax) + 2 * u * (bx - kx), dy = 2 * (1 - u) * (ky - ay) + 2 * u * (by - ky), a = Math.atan2(dy, dx);
      c.save(); c.translate(px, py); c.rotate(a + (i % 2 ? Math.PI / 2 : 0));
      c.lineWidth = 0.9 * s; c.strokeStyle = '#1E2A40'; c.fillStyle = i % 2 ? '#5A6A82' : '#8794AC';
      c.beginPath(); c.ellipse(0, 0, 1.9 * s, (i % 2 ? 0.7 : 1.15) * s, 0, 0, TAU); c.fill(); c.stroke();
      c.restore();
    }
    c.save(); c.translate(x, y + bob); c.rotate(rot); this._parca('s', `gemi_${tip}`, 0, 0, s); c.restore();
    // su yüzeyi: gövdenin ve zincirin su altındaki kısmını deniz rengiyle örter, dalgalı kenar
    const sx0 = x - 40 * s, sx1 = x + 50 * s, sy = y + bob * 0.3 + 1.6 * s;
    c.save();
    c.beginPath(); c.moveTo(sx0, sy);
    for (let px = sx0; px <= sx1; px += 3 * s) c.lineTo(px, sy + Math.sin(px * 0.35 / s + t * 3) * 0.9 * s);
    c.lineTo(sx1, y + 34 * s); c.lineTo(sx0, y + 34 * s); c.closePath();
    c.fillStyle = this._denizRenk(c); c.globalAlpha = 0.82; c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4 * s; c.setLineDash([6 * s, 4 * s]); c.lineDashOffset = -t * 10 * s;
    c.beginPath(); c.moveTo(x - 33 * s, sy + 0.5 * s); c.quadraticCurveTo(x, sy + 2.5 * s, x + 38 * s, sy + 0.5 * s); c.stroke();
    c.restore();
  }

  _karakterler(c, t) {
    const liste = [];
    // denizanası
    const d = this.denizanasi, dh = d.hal.adim.ad;
    if (dh === 'sol' || dh === 'sag') liste.push([344, `d_${dh}${Math.floor(t * 7) % 4}`, d.x, 0]);
    else liste.push([344, `d_on${Math.floor(t * 4) % 4}`, d.x, dh === 'on' ? -Math.abs(Math.sin(d.hal.t * 5)) * 4 : 0]);
    // Popeye
    liste.push([346, this._popeyeKare(), POPEYE[0], 0]);
    // yengeç
    const y = this.yengec, yh = y.hal.adim.ad;
    if (yh === 'sag' || yh === 'sol') liste.push([350, `y_${yh}${Math.floor(t * 9) % 4}`, y.x, 0]);
    else if (yh === 'on') { // Popeye'a dönüp kıskacını uzatır ve şaklatır
      const ht = y.hal.t, son = y.hal.adim.sure - 0.35;
      liste.push([350, ht < 0.35 || ht > son ? 'y_kis0' : `y_kis${1 + (Math.floor((ht - 0.35) * 6) % 2)}`, y.x, 0]);
    }
    else liste.push([350, t % 2.4 < 0.15 ? 'y_kirp' : 'y_on0', y.x, 0]);
    // bomba
    liste.push([350.5, `b${Math.floor(t * 6) % 4}`, BOMBA[0], 0]);
    liste.sort((a, b) => a[0] - b[0]).forEach(([zy, ad, x, dy]) => this._parca('k', ad, x, zy + dy));
  }

  _kivilcimlar(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const p = 6 + Math.sin(t * 18) * 1.5, h = c.createRadialGradient(FITIL[0], FITIL[1], 0.5, FITIL[0], FITIL[1], p);
    h.addColorStop(0, 'rgba(255,250,210,0.9)'); h.addColorStop(0.4, 'rgba(255,190,70,0.5)'); h.addColorStop(1, 'rgba(255,150,40,0)');
    c.fillStyle = h; c.fillRect(FITIL[0] - p, FITIL[1] - p, p * 2, p * 2);
    this.kivilcim.forEach((k) => {
      const u = k.t / k.omur;
      c.fillStyle = `rgba(255,${Math.round(230 - u * 120)},${Math.round(120 - u * 100)},${1 - u})`;
      c.beginPath(); c.arc(k.x, k.y, 1.3 * (1 - u * 0.5), 0, TAU); c.fill();
    });
    c.restore();
  }
}
