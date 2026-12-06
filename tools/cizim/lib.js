/* Popeye BombMan — ortak çizim yardımcıları (v2 görseller).
   Tüm çizimler 64 birimlik mantıksal hücrede yapılır, 2 kat (128 px) basılır. */
const CZ = (window.CZ = {});
CZ.S = 2;
CZ.U = 64;
CZ.CELL = CZ.U * CZ.S;
CZ.INK = '#14203A';
CZ.sayfalar = [];

/** Yeni sprite sayfası (canvas) açar */
CZ.sayfa = (id, cols, rows, cell = CZ.CELL) => {
  const c = document.createElement('canvas');
  c.id = id;
  c.width = cols * cell;
  c.height = rows * cell;
  document.body.appendChild(c);
  CZ.sayfalar.push(id);
  const ctx = c.getContext('2d');
  ctx._cell = cell; // bu sayfanın hücre boyu (px); çizim hep 64 birimde yapılır
  return ctx;
};

/** Bir hücreye çizer: (0,0) hücrenin sol üstü, 64 birim. merkez=true ise (0,0) hücre ortası. */
CZ.hucre = (ctx, col, row, fn, merkez = false) => {
  const cell = ctx._cell || CZ.CELL, eskiS = CZ.S;
  CZ.S = cell / CZ.U; // gölge/bulanıklık ölçeği bu sayfanın çözünürlüğüne uysun
  ctx.save();
  ctx.beginPath();
  ctx.rect(col * cell, row * cell, cell, cell);
  ctx.clip();
  ctx.translate(col * cell, row * cell);
  ctx.scale(CZ.S, CZ.S);
  if (merkez) ctx.translate(CZ.U / 2, CZ.U / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  fn(ctx);
  ctx.restore();
  CZ.S = eskiS;
};

/** Ayrı katmana çizip döndürür (beyaz parlama, saydam kopya vb. için). Katman hücre merkezli. */
CZ.katman = (fn) => {
  const c = document.createElement('canvas');
  c.width = c.height = CZ.U * CZ.S * 2;
  const x = c.getContext('2d');
  x.scale(CZ.S, CZ.S);
  x.translate(CZ.U, CZ.U);
  x.lineJoin = 'round';
  x.lineCap = 'round';
  fn(x);
  return c;
};
CZ.katmanBas = (ctx, k, alpha = 1) => {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(k, -CZ.U, -CZ.U, CZ.U * 2, CZ.U * 2);
  ctx.restore();
};
/** Katmanı tek renge boyar (vurulma parlaması) */
CZ.boya = (k, renk, alpha) => {
  const x = k.getContext('2d');
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.globalAlpha = alpha;
  x.fillStyle = renk;
  x.fillRect(0, 0, k.width, k.height);
  x.restore();
  return k;
};

CZ.rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

CZ.rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};
CZ.lin = (ctx, x0, y0, x1, y1, stops) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};
CZ.rad = (ctx, x0, y0, r0, x1, y1, r1, stops) => {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

/** Rengi açar (+) / koyultur (-). amt: -1..1 */
const rgbOf = (renk) => {
  if (renk[0] === '#') { const n = parseInt(renk.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  return renk.match(/\d+/g).slice(0, 3).map(Number);
};
CZ.ton = (renk, amt) => {
  const ch = rgbOf(renk).map((v) =>
    Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)));
  return `rgb(${ch[0]},${ch[1]},${ch[2]})`;
};
CZ.saydam = (renk, a) => {
  const [r, g, b] = rgbOf(renk);
  return `rgba(${r},${g},${b},${a})`;
};

CZ.golge = (ctx, cx, cy, rx, ry, a = 0.26) => {
  ctx.fillStyle = CZ.rad(ctx, cx, cy, 0, cx, cy, rx, [[0, `rgba(10,18,36,${a})`], [0.7, `rgba(10,18,36,${a * 0.8})`], [1, 'rgba(10,18,36,0)']]);
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy);
  ctx.beginPath(); ctx.arc(cx, cy, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

CZ.yildiz = (ctx, cx, cy, n, ro, ri, rot = 0) => {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro;
    const a = rot + (i * Math.PI) / n - Math.PI / 2;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
};

/** Mürekkep konturlu dolgu: önce dolgu, sonra kontur */
CZ.dolgu = (ctx, fill, lw = 2.4, ink = CZ.INK) => {
  ctx.fillStyle = fill; ctx.fill();
  if (lw > 0) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); }
};

/** Yumuşak duman topu */
CZ.duman = (ctx, x, y, r, renk = '#F4EEDD', a = 1) => {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = CZ.rad(ctx, x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r, [[0, '#FFFFFF'], [0.6, renk], [1, CZ.ton(renk, -0.22)]]);
  ctx.fill();
  ctx.strokeStyle = CZ.saydam('#14203A', 0.55); ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
};

/** Parıltı (dört köşeli ışıltı) */
CZ.isilti = (ctx, x, y, r, renk = '#FFFFFF') => {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = renk;
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r); ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.fill();
  ctx.restore();
};

/** Serbest boyutlu tuval (sahneler, logo). w,h mantıksal birim; olcek = birim başına piksel. */
CZ.tuval = (id, w, h, olcek, fn) => {
  const c = document.createElement('canvas');
  c.id = id; c.width = w * olcek; c.height = h * olcek;
  document.body.appendChild(c); CZ.sayfalar.push(id);
  const ctx = c.getContext('2d'), eskiS = CZ.S;
  const eskiC = CZ.CERCEVE;
  CZ.S = olcek; CZ.CERCEVE = Math.max(w, h) + 100;
  ctx.scale(olcek, olcek); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  fn(ctx, w, h);
  ctx.restore();
  CZ.S = eskiS; CZ.CERCEVE = eskiC;
  return c;
};

/* ================= v2.1: HACİMLİ ÇİZİM (Path2D) =================
   Her kütle: dolgu + yumuşak iç gölge (alt-sağ) + yumuşak iç ışık (üst-sol) + mürekkep kontur.
   Işık yönü dönüşümlerden etkilenmez (hep üst-soldan), böylece dönen parçalarda da tutarlı kalır. */
const TAU = Math.PI * 2;
CZ.CERCEVE = 300;
CZ.TAU = TAU;
CZ.yol = (fn) => { const p = new Path2D(); fn(p); return p; };
CZ.elips = (x, y, rx, ry, rot = 0) => CZ.yol((p) => p.ellipse(x, y, rx, ry, rot, 0, TAU));
CZ.daire = (x, y, r) => CZ.elips(x, y, r, r);
CZ.kutu2 = (x, y, w, h, r = 0) => CZ.yol((p) => p.roundRect(x, y, w, h, r));
/** Noktalardan yumuşak kapalı eğri (Catmull-Rom → Bezier) */
CZ.egri = (pts, kapali = true, ger = 0.5) => CZ.yol((p) => {
  const n = pts.length;
  const al = (i) => pts[kapali ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  p.moveTo(pts[0][0], pts[0][1]);
  const son = kapali ? n : n - 1;
  for (let i = 0; i < son; i++) {
    const p0 = al(i - 1), p1 = al(i), p2 = al(i + 1), p3 = al(i + 2);
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * ger / 3, p1[1] + (p2[1] - p0[1]) * ger / 3,
      p2[0] - (p3[0] - p1[0]) * ger / 3, p2[1] - (p3[1] - p1[1]) * ger / 3, p2[0], p2[1]);
  }
  if (kapali) p.closePath();
});

/** İç gölge/ışık: yolun dışındaki çerçevenin gölgesi içeri düşürülür */
CZ.icIsik = (ctx, path, renk, blur, dx, dy) => {
  ctx.save();
  ctx.clip(path);
  const cer = new Path2D();
  cer.rect(-CZ.CERCEVE, -CZ.CERCEVE, CZ.CERCEVE * 2, CZ.CERCEVE * 2); // büyük çerçeve yavaştır; sahnelerde tuval kadar büyütülür
  cer.addPath(path);
  ctx.shadowColor = renk;
  ctx.shadowBlur = blur * CZ.S;
  ctx.shadowOffsetX = dx * CZ.S;
  ctx.shadowOffsetY = dy * CZ.S;
  ctx.fillStyle = '#000';
  ctx.fill(cer, 'evenodd');
  ctx.restore();
};

/** Hacimli kütle. o: { dolgu, kontur=2.4, ink, golge=0.42, isik=0.38, yumusak=4.5, kay=2.6 } */
CZ.kutle = (ctx, path, o) => {
  const { dolgu: d, kontur = 2.4, ink = CZ.INK, golge = 0.42, isik = 0.38, yumusak = 4.5, kay = 2.6 } = o;
  ctx.fillStyle = d;
  ctx.fill(path);
  if (golge > 0) CZ.icIsik(ctx, path, `rgba(10,12,40,${golge})`, yumusak, -kay, -kay * 1.15);
  if (isik > 0) CZ.icIsik(ctx, path, `rgba(255,255,255,${isik})`, yumusak * 0.8, kay * 0.8, kay);
  if (kontur > 0) { ctx.strokeStyle = ink; ctx.lineWidth = kontur; ctx.stroke(path); }
};
/** Yolun içine kırparak çizer */
CZ.icinde = (ctx, path, fn) => { ctx.save(); ctx.clip(path); fn(); ctx.restore(); };
/** Yüzey dokusu: yol içinde rastgele açık/koyu benekler */
CZ.doku = (ctx, path, seed, n = 22, a = 0.14, kutu = [-32, -32, 64, 64]) => {
  const r = CZ.rng(seed);
  CZ.icinde(ctx, path, () => {
    for (let i = 0; i < n; i++) {
      const x = kutu[0] + r() * kutu[2], y = kutu[1] + r() * kutu[3], s = 0.5 + r() * 1.2;
      ctx.fillStyle = r() < 0.5 ? `rgba(10,14,40,${a * (0.6 + r() * 0.6)})` : `rgba(255,255,255,${a * (1 + r())})`;
      ctx.beginPath(); ctx.ellipse(x, y, s * 1.4, s, r() * 3, 0, TAU); ctx.fill();
    }
  });
};
/** Parlak leke (speküler) */
CZ.parlak = (ctx, x, y, rx, ry, rot = -0.5, a = 0.7) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.restore();
};
/** Kalın konturlu çizgi (uzuv, sap, halat): önce mürekkep, sonra renk, sonra ışık çizgisi */
CZ.serit = (ctx, pts, w, renk, o = {}) => {
  const path = pts instanceof Path2D ? pts : CZ.yol((p) => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); });
  ctx.lineCap = o.uc || 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = o.ink || CZ.INK; ctx.lineWidth = w + (o.kontur ?? 2.4) * 2; ctx.stroke(path);
  ctx.strokeStyle = renk; ctx.lineWidth = w; ctx.stroke(path);
  if (o.golge) { ctx.save(); ctx.translate(w * 0.2, w * 0.22); ctx.strokeStyle = o.golge; ctx.lineWidth = w * 0.5; ctx.stroke(path); ctx.restore(); ctx.strokeStyle = renk; ctx.lineWidth = w * 0.55; ctx.save(); ctx.translate(-w * 0.1, -w * 0.12); ctx.stroke(path); ctx.restore(); }
  if (o.isik) { ctx.save(); ctx.translate(-w * 0.22, -w * 0.24); ctx.strokeStyle = o.isik; ctx.lineWidth = Math.max(0.8, w * 0.2); ctx.stroke(path); ctx.restore(); }
};
/** Göz (tüm karakterlerde ortak). o: { carpi, kapali, kapak:{aci,renk}, bebek=0.48 } */
CZ.goz = (ctx, x, y, r, bak = [0, 0], o = {}) => {
  const g = CZ.daire(x, y, r);
  CZ.kutle(ctx, g, { dolgu: o.ak || '#FFFFFF', kontur: 2, golge: 0.28, isik: 0, yumusak: 2.4, kay: 1.2 });
  if (o.carpi) {
    ctx.strokeStyle = CZ.INK; ctx.lineWidth = 1.9; const k = r * 0.52;
    ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke();
    return;
  }
  if (o.kapali) {
    ctx.strokeStyle = CZ.INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(x - r * 0.65, y + 0.2); ctx.quadraticCurveTo(x, y + r * 0.6, x + r * 0.65, y + 0.2); ctx.stroke();
    return;
  }
  const px = x + bak[0] * r * 0.38, py = y + bak[1] * r * 0.38 + 0.3, br = r * (o.bebek || 0.48);
  if (o.iris) { ctx.fillStyle = o.iris; ctx.beginPath(); ctx.arc(px, py, br * 1.35, 0, TAU); ctx.fill(); }
  ctx.fillStyle = CZ.INK; ctx.beginPath(); ctx.arc(px, py, br, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px - br * 0.35, py - br * 0.4, br * 0.36, 0, TAU); ctx.fill();
  if (o.kapak) {
    CZ.icinde(ctx, g, () => {
      ctx.translate(x, y); ctx.rotate(o.kapak.aci);
      ctx.fillStyle = o.kapak.renk; ctx.fillRect(-r * 1.6, -r * 2.2, r * 3.2, r * 1.92 + (o.kapak.in || 0) * r);
      ctx.strokeStyle = CZ.INK; ctx.lineWidth = 1.7;
      const yy = -r * 0.28 + (o.kapak.in || 0) * r;
      ctx.beginPath(); ctx.moveTo(-r * 1.6, yy); ctx.lineTo(r * 1.6, yy); ctx.stroke();
    });
    ctx.strokeStyle = CZ.INK; ctx.lineWidth = 2; ctx.stroke(g);
  }
};

/** Sprite atlası: parcalar = [{ ad, x, y, w, h, ciz(ctx) }] — (x,y,w,h) mantıksal kutu, ciz o koordinatlarda çizer.
   Raf yöntemiyle en fazla `gen` px genişliğe dizer; window.__ATLASLAR__[id] = { olcek, parcalar: { ad: { x, y, w, h, ox, oy, lw, lh } } } */
CZ.atlas = (id, olcek, parcalar, gen = 2048) => {
  const bosluk = 2, yer = [];
  let x = 0, y = 0, raf = 0;
  [...parcalar].sort((a, b) => b.h - a.h).forEach((p) => {
    const pw = Math.ceil(p.w * olcek), ph = Math.ceil(p.h * olcek);
    if (x + pw > gen) { x = 0; y += raf + bosluk; raf = 0; }
    yer.push({ p, px: x, py: y, pw, ph }); x += pw + bosluk; raf = Math.max(raf, ph);
  });
  const c = document.createElement('canvas');
  c.id = id; c.width = gen; c.height = y + raf;
  document.body.appendChild(c); CZ.sayfalar.push(id);
  const ctx = c.getContext('2d'), eskiS = CZ.S, eskiC = CZ.CERCEVE, kayit = {};
  CZ.S = olcek; CZ.CERCEVE = 900;
  yer.forEach(({ p, px, py, pw, ph }) => {
    ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    ctx.translate(px, py); ctx.scale(olcek, olcek); ctx.translate(-p.x, -p.y);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    p.ciz(ctx); ctx.restore();
    kayit[p.ad] = { x: px, y: py, w: pw, h: ph, ox: p.x, oy: p.y, lw: p.w, lh: p.h };
  });
  CZ.S = eskiS; CZ.CERCEVE = eskiC;
  (window.__ATLASLAR__ = window.__ATLASLAR__ || {})[id] = { olcek, parcalar: kayit };
  return c;
};
