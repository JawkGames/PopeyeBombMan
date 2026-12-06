/* Popeye BombMan — ortak çizim yardımcıları (v2 görseller).
   Tüm çizimler 64 birimlik mantıksal hücrede yapılır, 2 kat (128 px) basılır. */
const CZ = (window.CZ = {});
CZ.S = 2;
CZ.U = 64;
CZ.CELL = CZ.U * CZ.S;
CZ.INK = '#14203A';
CZ.sayfalar = [];

/** Yeni sprite sayfası (canvas) açar */
CZ.sayfa = (id, cols, rows) => {
  const c = document.createElement('canvas');
  c.id = id;
  c.width = cols * CZ.CELL;
  c.height = rows * CZ.CELL;
  document.body.appendChild(c);
  CZ.sayfalar.push(id);
  return c.getContext('2d');
};

/** Bir hücreye çizer: (0,0) hücrenin sol üstü, 64 birim. merkez=true ise (0,0) hücre ortası. */
CZ.hucre = (ctx, col, row, fn, merkez = false) => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(col * CZ.CELL, row * CZ.CELL, CZ.CELL, CZ.CELL);
  ctx.clip();
  ctx.translate(col * CZ.CELL, row * CZ.CELL);
  ctx.scale(CZ.S, CZ.S);
  if (merkez) ctx.translate(CZ.U / 2, CZ.U / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  fn(ctx);
  ctx.restore();
};

/** Ayrı katmana çizip döndürür (beyaz parlama, saydam kopya vb. için). Katman hücre merkezli. */
CZ.katman = (fn) => {
  const c = document.createElement('canvas');
  c.width = c.height = CZ.CELL * 2;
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
