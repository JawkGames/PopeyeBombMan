/* Sahneler ve logo — oyunun kendi karakter çizicileriyle (popeyeCiz, dusmanCiz, bombaCiz...) kurulur.
   menu_bg 1280x720, cover 1280x720 (menu_bg + logo), logo 1200x420 (saydam),
   victory_illustration / gameover_illustration / campaign_complete 1200x400 */
(() => {
  const { INK, lin, rad, ton, saydam, kutle, icinde, kutu2, daire, elips, yol, egri, serit, parlak, rng, TAU } = CZ;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const koyu = (a) => `rgba(10,14,38,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  /** (x,y) zemine basan, s ölçekli bir karakter/nesne çizer: fn hücre merkezli (zemin y=+25) çizer */
  const koy = (ctx, x, y, s, fn, o = {}) => { ctx.save(); ctx.translate(x, y - 25 * s); ctx.scale(s * (o.ayna ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot); if (o.golge !== false) CZ.golge(ctx, 0, 25, 15, 4.4, 0.3); fn(ctx); ctx.restore(); };
  /** 64 birimlik kutuya çizilen karo nesnesini (sandık, fıçı, süs) (x,y) tabanına koyar */
  const koyKutu = (ctx, x, y, s, fn) => { ctx.save(); ctx.translate(x - 32 * s, y - 64 * s); ctx.scale(s, s); fn(ctx); ctx.restore(); };

  // ---------- ortak sahne parçaları ----------
  const gok = (ctx, w, h, stops) => { ctx.fillStyle = lin(ctx, 0, 0, 0, h, stops); ctx.fillRect(0, 0, w, h); };
  function bulut(ctx, x, y, s, golgeR = 'rgba(90,130,200,0.45)', renk = '#FFFFFF') {
    const b = yol((q) => { [[0, 0, 15], [-17, 5, 11], [17, 4, 12], [-7, -9, 11], [9, -8, 12], [30, 8, 7], [-29, 9, 7]].forEach(([dx, dy, r]) => { q.moveTo(x + (dx + r) * s, y + dy * s); q.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }); q.rect(x - 30 * s, y + 4 * s, 60 * s, 11 * s); });
    // taban gölge renginde, üstüne sola-yukarı kaydırılmış yumuşak beyaz katman → pofuduk hacim
    ctx.fillStyle = renk; ctx.fill(b);
    ctx.save(); ctx.clip(b); ctx.fillStyle = golgeR; ctx.fillRect(x - 60 * s, y - 40 * s, 120 * s, 80 * s);
    ctx.filter = `blur(${3.2 * s * CZ.S}px)`; ctx.translate(-2.5 * s, -6.5 * s); ctx.fillStyle = renk; ctx.fill(b);
    ctx.restore();
  }
  function deniz(ctx, w, y0, y1, renkler, dalgaR = ak(0.55), seed = 4) {
    ctx.fillStyle = lin(ctx, 0, y0, 0, y1, renkler); ctx.fillRect(0, y0, w, y1 - y0);
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const y = y0 + 5 + ((y1 - y0 - 8) * i * i) / 64, gen = 9 + i * 3.4, kay = r() * 40;
      cizgi(ctx, dalgaR, 0.9 + i * 0.22, () => { for (let x = -kay; x < w + gen; x += gen * 2.6) { if (r() < 0.25) continue; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + gen / 2, y - 2.2 - i * 0.3, x + gen, y); } });
    }
    for (let i = 0; i < 26; i++) CZ.isilti(ctx, r() * w, y0 + 4 + r() * (y1 - y0) * 0.5, 1 + r() * 1.6, ak(0.85));
  }
  function fener(ctx, x, y, s) { // (x,y) kule tabanı
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lin(ctx, 0, -78, 150, -78, [[0, 'rgba(255,244,170,0.75)'], [1, 'rgba(255,244,170,0)']]);
    ctx.beginPath(); ctx.moveTo(4, -78); ctx.lineTo(170, -100); ctx.lineTo(170, -52); ctx.closePath(); ctx.fill();
    const kule = yol((q) => { q.moveTo(-13, 0); q.lineTo(-8.5, -66); q.lineTo(8.5, -66); q.lineTo(13, 0); q.closePath(); });
    kutle(ctx, kule, { dolgu: lin(ctx, -13, 0, 13, 0, [[0, '#FFFFFF'], [0.6, '#F1EBDD'], [1, '#B9B19C']]), golge: 0.4, isik: 0.3, yumusak: 5, kay: 3 });
    icinde(ctx, kule, () => { [[-56, 14], [-28, 14]].forEach(([yy, hh]) => { ctx.fillStyle = lin(ctx, -13, 0, 13, 0, [[0, '#FF6A52'], [1, '#A81B16']]); ctx.fillRect(-14, yy, 28, hh); cizgi(ctx, INK, 1.4, () => { ctx.moveTo(-14, yy); ctx.lineTo(14, yy); ctx.moveTo(-14, yy + hh); ctx.lineTo(14, yy + hh); }); }); CZ.icIsik(ctx, kule, koyu(0.35), 5, -3, -2); });
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(kule);
    kutle(ctx, kutu2(-12, -70, 24, 5, 1.5), { dolgu: '#3A4E6A', kontur: 2.2, golge: 0.3, isik: 0.4, yumusak: 1.4, kay: 0.9 });
    kutle(ctx, kutu2(-7.5, -86, 15, 16, 1.5), { dolgu: rad(ctx, 0, -78, 1, 0, -78, 11, [[0, '#FFFFFF'], [0.5, '#FFF2A8'], [1, '#F5B93E']]), kontur: 2.2, golge: 0.2, isik: 0, yumusak: 2 });
    cizgi(ctx, INK, 1.4, () => { ctx.moveTo(-2.5, -86); ctx.lineTo(-2.5, -70); ctx.moveTo(2.5, -86); ctx.lineTo(2.5, -70); });
    kutle(ctx, yol((q) => { q.moveTo(-10.5, -86); q.lineTo(0, -99); q.lineTo(10.5, -86); q.closePath(); }), { dolgu: lin(ctx, -10, -99, 10, -86, [[0, '#FF7A62'], [1, '#A81B16']]), kontur: 2.2, golge: 0.35, isik: 0.3, yumusak: 1.6, kay: 1 });
    kutle(ctx, daire(0, -101, 2.4), { dolgu: '#F2C14E', kontur: 1.6, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 });
    kutle(ctx, kutu2(-3.4, -14, 6.8, 14, 3), { dolgu: '#2A3858', kontur: 1.8, golge: 0, isik: 0 });
    ctx.restore();
  }
  function yelkenli(ctx, x, y, s, renk = '#E23B2E') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    serit(ctx, [[0, 0], [0, -46]], 1.8, '#6A4630', { kontur: 1.1 });
    kutle(ctx, yol((q) => { q.moveTo(2.5, -44); q.quadraticCurveTo(26, -22, 23, -5); q.lineTo(2.5, -5); q.closePath(); }), { dolgu: lin(ctx, 2, -44, 24, -5, [[0, '#FFFFFF'], [1, '#D9E2EE']]), kontur: 2, golge: 0.3, isik: 0, yumusak: 3, kay: 2 });
    kutle(ctx, yol((q) => { q.moveTo(-2.5, -38); q.quadraticCurveTo(-17, -20, -15, -5); q.lineTo(-2.5, -5); q.closePath(); }), { dolgu: lin(ctx, -16, -38, -2, -5, [[0, '#FFF6E0'], [1, '#E6D2A8']]), kontur: 2, golge: 0.3, isik: 0, yumusak: 3, kay: 2 });
    kutle(ctx, yol((q) => { q.moveTo(-24, -3); q.lineTo(28, -3); q.quadraticCurveTo(22, 8, 14, 8); q.lineTo(-14, 8); q.quadraticCurveTo(-21, 6, -24, -3); q.closePath(); }), { dolgu: lin(ctx, 0, -3, 0, 8, [[0, '#9A6234'], [1, '#5A3418']]), kontur: 2, golge: 0.4, isik: 0.35, yumusak: 2, kay: 1.2 });
    cizgi(ctx, renk, 1.8, () => { ctx.moveTo(-23, -0.5); ctx.lineTo(26.5, -0.5); });
    kutle(ctx, yol((q) => { q.moveTo(0, -46); q.lineTo(9, -49.5); q.lineTo(0, -53); q.closePath(); }), { dolgu: renk, kontur: 1.4, golge: 0, isik: 0 });
    ctx.restore();
  }
  const marti = (ctx, x, y, s) => cizgi(ctx, saydam('#2A3858', 0.8), 1.3 * s, () => { ctx.moveTo(x - 7 * s, y); ctx.quadraticCurveTo(x - 3.5 * s, y - 4.5 * s, x, y); ctx.quadraticCurveTo(x + 3.5 * s, y - 4.5 * s, x + 7 * s, y); });
  /** Önde ahşap iskele: y0'dan aşağı */
  function iskele(ctx, w, y0, h, renk = '#B9804A') {
    const g = kutu2(-4, y0, w + 8, h + 8, 0);
    kutle(ctx, g, { dolgu: lin(ctx, 0, y0, 0, y0 + h, [[0, ton(renk, 0.16)], [1, ton(renk, -0.22)]]), kontur: 0, golge: 0, isik: 0 });
    const r = rng(8);
    for (let i = 0; i <= 5; i++) { const y = y0 + (h * i * i) / 25; cizgi(ctx, koyu(0.5), 1.2 + i * 0.25, () => { ctx.moveTo(0, y); ctx.lineTo(w, y); }); cizgi(ctx, ak(0.28), 0.9, () => { ctx.moveTo(0, y + 1.5 + i * 0.2); ctx.lineTo(w, y + 1.5 + i * 0.2); }); for (let x = r() * 60; x < w; x += 46 + r() * 50) cizgi(ctx, koyu(0.42), 1.1, () => { ctx.moveTo(x, y); ctx.lineTo(x, y0 + (h * (i + 1) * (i + 1)) / 25); }); }
    for (let i = 0; i < 70; i++) { const x = r() * w, y = y0 + r() * h; cizgi(ctx, saydam(ton(renk, -0.5), 0.3), 0.8, () => { ctx.moveTo(x, y); ctx.lineTo(x + 8 + r() * 16, y + r() * 1.4); }); }
    ctx.fillStyle = lin(ctx, 0, y0 - 5, 0, y0 + 2, [[0, koyu(0)], [1, koyu(0.3)]]); ctx.fillRect(0, y0 - 5, w, 7);
  }
  function babalar(ctx, x, y, s) { // halatlı iskele babası
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    CZ.golge(ctx, 2, 1, 15, 4, 0.3);
    kutle(ctx, kutu2(-8, -34, 16, 34, 3), { dolgu: lin(ctx, -8, 0, 8, 0, [[0, '#A8703C'], [0.4, '#8A5628'], [1, '#4E2E12']]), golge: 0.4, isik: 0.3, yumusak: 3, kay: 2 });
    kutle(ctx, elips(0, -34, 8.6, 3.6), { dolgu: '#C9925A', kontur: 2, golge: 0.2, isik: 0.3, yumusak: 1, kay: 0.6 });
    [-21, -16, -11].forEach((yy) => serit(ctx, egri([[-8.6, yy], [0, yy + 2.2], [8.6, yy]], false), 3, '#E6D2A0', { kontur: 1.2, golge: '#B89A5A' }));
    ctx.restore();
  }
  const isin = (ctx, cx, cy, n, r, c1, c2) => { for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? c1 : c2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, (i * TAU) / n, ((i + 1) * TAU) / n); ctx.closePath(); ctx.fill(); } };
  const konfeti = (ctx, w, h, n, seed) => { const r = rng(seed), R = ['#FF5A6A', '#FFD93E', '#4FD1C5', '#7CA8FF', '#FF9A3E', '#B98AFF', '#FFFFFF']; for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(r() * w, r() * h); ctx.rotate(r() * 3); const k = kutu2(-3.4, -1.6, 6.8, 3.2, 0.8); ctx.fillStyle = R[i % R.length]; ctx.fill(k); ctx.strokeStyle = koyu(0.45); ctx.lineWidth = 0.7; ctx.stroke(k); ctx.restore(); } };
  const havaiFisek = (ctx, x, y, r, renk) => { ctx.fillStyle = rad(ctx, x, y, 0, x, y, r * 1.2, [[0, saydam(renk, 0.55)], [1, saydam(renk, 0)]]); ctx.beginPath(); ctx.arc(x, y, r * 1.2, 0, TAU); ctx.fill(); for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16, r0 = r * (i % 2 ? 0.35 : 0.2), r1 = r * (i % 2 ? 1 : 0.75); cizgi(ctx, i % 2 ? renk : '#FFFFFF', 1.6, () => { ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }); nokta(ctx, '#FFFFFF', [[x + Math.cos(a) * r1, y + Math.sin(a) * r1, 1.3]]); } nokta(ctx, '#FFFFFF', [[x, y, 2.4]]); };
  const hazine = (ctx, x, y, w) => { const r = rng(21); for (let i = 0; i < 70; i++) { const t = r(), px = x + (r() - 0.5) * w * (1 - t * 0.75), py = y - t * w * 0.24; kutle(ctx, elips(px, py, 4.2, 2.6), { dolgu: lin(ctx, 0, py - 3, 0, py + 3, [[0, '#FFF2B8'], [1, '#E0A21E']]), kontur: 1.1, golge: 0.25, isik: 0.3, yumusak: 0.8, kay: 0.5 }); } };

  // ---------- LOGO ----------
  /** Hacimli başlık yazısı: gölge kalınlığı + mürekkep + degrade + üst ışık */
  function yazi(ctx, metin, x, y, boy, stops, o = {}) {
    ctx.font = `${boy}px "Lilita One", "Archivo Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const kal = o.kalinlik ?? boy * 0.09;
    ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = boy * 0.2;
    for (let d = kal; d >= 0; d -= 0.5) ctx.strokeText(metin, x, y + d);
    ctx.fillStyle = lin(ctx, 0, y - boy * 0.72, 0, y, stops); ctx.fillText(metin, x, y);
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.restore();
    ctx.lineWidth = boy * 0.035; ctx.strokeStyle = ak(0.55); ctx.strokeText(metin, x - boy * 0.012, y - boy * 0.018);
    ctx.fillStyle = lin(ctx, 0, y - boy * 0.72, 0, y, stops); ctx.fillText(metin, x, y);
    ctx.fillStyle = ak(0.22); ctx.save(); ctx.beginPath(); ctx.rect(x - 400, y - boy, 800, boy * 0.58); ctx.clip(); ctx.fillText(metin, x, y); ctx.restore();
  }
  function logo(ctx, w, h) { // 600 x 210
    const cx = w / 2;
    cizgi(ctx, INK, 7, () => ctx.arc(cx, 13, 8, 0, TAU)); cizgi(ctx, '#F2C14E', 3.4, () => ctx.arc(cx, 13, 8, 0, TAU));
    serit(ctx, [[cx, 21], [cx, 30]], 4, '#8FA3BC', { kontur: 1.8 });
    const tabela = kutu2(34, 28, w - 68, 120, 26);
    ctx.save(); ctx.translate(0, 5); ctx.fillStyle = koyu(0.35); ctx.fill(tabela); ctx.restore();
    kutle(ctx, tabela, { dolgu: lin(ctx, 0, 28, 0, 148, [[0, '#2F4C8A'], [0.5, '#1E3266'], [1, '#101C40']]), kontur: 4, golge: 0.5, isik: 0.35, yumusak: 7, kay: 4 });
    icinde(ctx, tabela, () => { ctx.fillStyle = ak(0.07); ctx.beginPath(); ctx.ellipse(cx, 20, 300, 46, 0, 0, TAU); ctx.fill(); });
    const ip = kutu2(43, 37, w - 86, 102, 19); // altın halat çerçeve
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(ip); ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 3.4; ctx.stroke(ip);
    ctx.strokeStyle = '#B07A16'; ctx.lineWidth = 3.4; ctx.setLineDash([2.2, 5]); ctx.stroke(ip); ctx.setLineDash([]);
    ctx.strokeStyle = ak(0.5); ctx.lineWidth = 0.9; ctx.stroke(kutu2(42, 36, w - 84, 102, 19));
    [[78, 96, false], [w - 78, 96, true]].forEach(([x, y, ayna]) => koy(ctx, x, y + 34, 1.42, (c) => CZ.bombaCiz(c, { kare: 1, kizgin: false, uzaktan: false }), { ayna, golge: false }));
    yazi(ctx, 'POPEYE', cx, 91, 62, [[0, '#FFFFFF'], [0.55, '#FFF4C8'], [1, '#F2D27A']]);
    yazi(ctx, 'BOMBMAN', cx, 138, 56, [[0, '#FFE27A'], [0.5, '#FFB02E'], [1, '#E0661A']]);
    const plaka = kutu2(cx - 118, 156, 236, 34, 9);
    ctx.save(); ctx.translate(0, 3.5); ctx.fillStyle = koyu(0.35); ctx.fill(plaka); ctx.restore();
    kutle(ctx, plaka, { dolgu: lin(ctx, 0, 156, 0, 190, [[0, '#C98A45'], [1, '#7A4A1E']]), kontur: 3.4, golge: 0.45, isik: 0.4, yumusak: 3, kay: 2 });
    icinde(ctx, plaka, () => { [164, 172, 181].forEach((y) => cizgi(ctx, saydam('#3A1E08', 0.25), 0.9, () => { ctx.moveTo(cx - 118, y); ctx.bezierCurveTo(cx - 40, y + 2, cx + 40, y - 2, cx + 118, y); })); });
    [cx - 104, cx + 104].forEach((x) => kutle(ctx, daire(x, 173, 3.6), { dolgu: rad(ctx, x - 1, 172, 0.4, x, 173, 3.8, [[0, '#FFF2B8'], [0.6, '#F2C14E'], [1, '#9A6A14']]), kontur: 1.8, golge: 0.3, isik: 0, yumusak: 1, kay: 0.6 }));
    ctx.font = '17px "Lilita One", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.6; ctx.strokeStyle = saydam(INK, 0.85); ctx.strokeText('Developed by Jawk Games', cx, 174); ctx.fillStyle = '#FFF6DC'; ctx.fillText('Developed by Jawk Games', cx, 174);
  }

  // ---------- SAHNELER ----------
  function menuSahnesi(ctx, w, h) { // 640 x 360
    gok(ctx, w, 210, [[0, '#2E8FE0'], [0.55, '#6CC0F5'], [1, '#D8F2FF']]);
    ctx.fillStyle = rad(ctx, 500, 70, 6, 500, 70, 150, [[0, 'rgba(255,250,200,0.95)'], [0.25, 'rgba(255,240,160,0.5)'], [1, 'rgba(255,240,160,0)']]); ctx.fillRect(0, 0, w, 210);
    kutle(ctx, daire(500, 70, 23), { dolgu: rad(ctx, 494, 63, 3, 500, 70, 24, [[0, '#FFFFFF'], [0.5, '#FFF2A0'], [1, '#FFD23E']]), kontur: 0, golge: 0.15, isik: 0, yumusak: 5, kay: 3 });
    bulut(ctx, 90, 58, 1.5); bulut(ctx, 330, 40, 1.15); bulut(ctx, 585, 132, 1.25); bulut(ctx, 228, 112, 0.8); bulut(ctx, 440, 150, 0.6);
    [[150, 96, 1], [176, 86, 0.75], [392, 96, 0.9], [300, 142, 0.65]].forEach(([x, y, s]) => marti(ctx, x, y, s));
    // uzak adalar
    [[0, 150, 190, '#7FB6C8'], [450, 190, 215, '#93C4D2']].forEach(([x, gen, y, renk]) => { ctx.fillStyle = renk; ctx.fill(egri([[x - 20, y], [x + gen * 0.25, y - 22], [x + gen * 0.55, y - 12], [x + gen * 0.8, y - 26], [x + gen + 20, y], [x + gen / 2, y + 10]], true, 0.6)); });
    deniz(ctx, w, 205, 300, [[0, '#48C2E8'], [0.4, '#1F9AD6'], [1, '#12669E']]);
    // fenerli ada
    const ada = egri([[18, 232], [44, 198], [92, 176], [142, 182], [182, 206], [206, 232], [110, 244]], true, 0.6);
    kutle(ctx, ada, { dolgu: lin(ctx, 0, 176, 0, 240, [[0, '#8FD86A'], [0.55, '#4FA84A'], [1, '#2F7A3A']]), golge: 0.4, isik: 0.35, yumusak: 8, kay: 4 });
    const kum = egri([[10, 236], [60, 226], [120, 230], [180, 224], [216, 236], [110, 248]], true, 0.6);
    kutle(ctx, kum, { dolgu: lin(ctx, 0, 224, 0, 248, [[0, '#FBE7A8'], [1, '#DDB96A']]), kontur: 2.2, golge: 0.3, isik: 0.3, yumusak: 3, kay: 2 });
    [[52, 205, 9], [70, 198, 11], [150, 200, 9], [166, 208, 7]].forEach(([x, y, r]) => kutle(ctx, daire(x, y, r), { dolgu: rad(ctx, x - 3, y - 4, 1, x, y, r, [[0, '#A8E87A'], [1, '#2F8A3E']]), kontur: 2, golge: 0.4, isik: 0.3, yumusak: 3, kay: 2 }));
    fener(ctx, 108, 190, 1);
    [[30, 222, '#FFB86A'], [160, 216, '#FF8A7A']].forEach(([x, y, cati]) => { kutle(ctx, kutu2(x, y - 13, 22, 15, 1.5), { dolgu: '#FFF6E0', kontur: 2, golge: 0.3, isik: 0, yumusak: 2, kay: 1.2 }); kutle(ctx, yol((q) => { q.moveTo(x - 3, y - 12); q.lineTo(x + 11, y - 24); q.lineTo(x + 25, y - 12); q.closePath(); }), { dolgu: cati, kontur: 2, golge: 0.3, isik: 0.3, yumusak: 1.6, kay: 1 }); ctx.fillStyle = '#2A3858'; ctx.fillRect(x + 8, y - 7, 6, 9); });
    yelkenli(ctx, 390, 236, 1.05); yelkenli(ctx, 560, 226, 0.7, '#2F62C0'); yelkenli(ctx, 286, 222, 0.5, '#F2C14E');
    // ön plan: iskele
    iskele(ctx, w, 292, 68);
    [30, 196, 430, 612].forEach((x) => babalar(ctx, x, 302, 1.15));
    serit(ctx, egri([[30, 276], [112, 292], [196, 276]], false), 3, '#E6D2A0', { kontur: 1.3, golge: '#B89A5A' }); serit(ctx, egri([[430, 276], [522, 292], [612, 276]], false), 3, '#E6D2A0', { kontur: 1.3, golge: '#B89A5A' });
    koyKutu(ctx, 86, 336, 0.95, (c) => CZ.kirilirCiz(c, 'world_1')); koyKutu(ctx, 136, 348, 0.8, (c) => CZ.kirilirCiz(c, 'world_2')); koyKutu(ctx, 558, 340, 0.92, (c) => CZ.kirilirCiz(c, 'world_3')); koyKutu(ctx, 508, 352, 0.74, (c) => CZ.kirilirCiz(c, 'world_4'));
    koyKutu(ctx, 596, 356, 0.5, (c) => CZ.susCiz(c, 'simit'));
    koy(ctx, 320, 346, 1.7, (c) => CZ.popeyeCiz(c, { kolR: [15.5, 1], basparmak: 1, ifade: 'goz_kirp', pipo: false }));
    koy(ctx, 372, 350, 1.25, (c) => CZ.bombaCiz(c, { kare: 2, kizgin: false, uzaktan: false }), { golge: false });
    koy(ctx, 252, 350, 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'right', kare: 1, durum: 'yuru' }));
    koy(ctx, 440, 344, 1.05, (c) => CZ.dusmanCiz(c, 'jelly_jumper', { yon: 'left', kare: 2, durum: 'yuru' }));
    ctx.fillStyle = lin(ctx, 0, 0, 0, h, [[0, koyu(0.12)], [0.3, koyu(0)], [0.8, koyu(0)], [1, koyu(0.3)]]); ctx.fillRect(0, 0, w, h);
  }

  function zaferSahnesi(ctx, w, h) { // 600 x 200
    gok(ctx, w, h, [[0, '#2E8FE0'], [1, '#7CD0FF']]);
    isin(ctx, w / 2, h * 0.62, 26, 420, 'rgba(255,214,90,0.5)', 'rgba(255,170,60,0.28)');
    ctx.fillStyle = rad(ctx, w / 2, h * 0.6, 10, w / 2, h * 0.6, 190, [[0, 'rgba(255,255,220,0.85)'], [1, 'rgba(255,255,220,0)']]); ctx.fillRect(0, 0, w, h);
    konfeti(ctx, w, h, 90, 3);
    iskele(ctx, w, 162, 44);
    koyKutu(ctx, 300, 184, 1.05, (c) => CZ.kirilirCiz(c, 'world_1'));
    koy(ctx, 300, 142, 2.25, (c) => CZ.popeyeCiz(c, { bob: -2, kolL: [-15, -8], kolR: [15, -9], ifade: 'gulen', pipo: false }), { golge: false });
    koy(ctx, 150, 188, 1.9, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'down', kare: 0, durum: 'vuruldu' }), { rot: 0.25 });
    koy(ctx, 78, 184, 1.5, (c) => CZ.dusmanCiz(c, 'jelly_jumper', { yon: 'down', kare: 0, durum: 'vuruldu' }), { rot: -0.3 });
    CZ.yildizlar(ctx, [[128, 96, 7, 0.3], [170, 84, 5, 0.9], [66, 104, 6, 0.5]]);
    ctx.save(); ctx.translate(452, 150); ctx.scale(3.6, 3.6); CZ.kupaCiz(ctx, 0, 0); ctx.restore();
    koy(ctx, 536, 190, 1.7, (c) => CZ.bombaCiz(c, { kare: 0, kizgin: false, uzaktan: false }));
    ctx.save(); ctx.translate(392, 172); ctx.scale(2.2, 2.2); CZ.konserveCiz(ctx, 0, 0, -0.2, true); ctx.restore();
    CZ.isiltilar(ctx, [[232, 44, 7], [372, 36, 9], [452, 84, 6], [520, 58, 5], [196, 138, 5], [36, 40, 6], [568, 120, 6]]);
  }

  function oyunBittiSahnesi(ctx, w, h) { // 600 x 200
    gok(ctx, w, h, [[0, '#0C1230'], [0.6, '#1E2A5E'], [1, '#34447E']]);
    const r = rng(11); for (let i = 0; i < 70; i++) nokta(ctx, ak(0.35 + r() * 0.6), [[r() * w, r() * 120, 0.5 + r() * 1.1]]);
    ctx.fillStyle = rad(ctx, 470, 50, 8, 470, 50, 110, [[0, 'rgba(255,246,190,0.6)'], [1, 'rgba(255,246,190,0)']]); ctx.fillRect(0, 0, w, h);
    const ay = daire(470, 50, 26); kutle(ctx, ay, { dolgu: rad(ctx, 462, 42, 3, 470, 50, 27, [[0, '#FFFDF0'], [1, '#F2E2A0']]), kontur: 0, golge: 0.3, isik: 0, yumusak: 6, kay: 4 });
    icinde(ctx, ay, () => nokta(ctx, 'rgba(190,170,110,0.45)', [[460, 44, 5], [478, 58, 6.5], [482, 38, 3.4], [464, 62, 2.6]]));
    bulut(ctx, 110, 44, 1.2, 'rgba(8,10,34,0.5)', '#46558E'); bulut(ctx, 330, 30, 0.9, 'rgba(8,10,34,0.5)', '#46558E'); bulut(ctx, 560, 96, 0.8, 'rgba(8,10,34,0.5)', '#46558E');
    deniz(ctx, w, 122, 200, [[0, '#2B4C92'], [0.5, '#1B2F6A'], [1, '#0E1840']], ak(0.3), 9);
    ctx.fillStyle = lin(ctx, 0, 122, 0, 200, [[0, 'rgba(255,246,190,0.3)'], [1, 'rgba(255,246,190,0)']]); ctx.beginPath(); ctx.moveTo(440, 122); ctx.lineTo(500, 122); ctx.lineTo(540, 200); ctx.lineTo(400, 200); ctx.closePath(); ctx.fill();
    // can simidinde sersemlemiş Popeye
    ctx.save(); ctx.translate(250, 150); ctx.rotate(-0.08);
    ctx.save(); ctx.beginPath(); ctx.rect(-80, -120, 160, 124); ctx.clip();
    koy(ctx, 0, 34, 2.2, (c) => CZ.popeyeCiz(c, { ifade: 'aci', kolL: [-17, 4], kolR: [17, 2], sapkaDy: -40, pipo: false }), { golge: false });
    ctx.restore();
    koyKutu(ctx, 0, 36, 1.75, (c) => { c.save(); c.beginPath(); c.rect(0, 30, 64, 40); c.clip(); CZ.susCiz(c, 'simit'); c.restore(); });
    cizgi(ctx, ak(0.55), 1.6, () => { ctx.ellipse(0, 12, 56, 9, 0, 0, Math.PI); });
    ctx.restore();
    CZ.yildizlar(ctx, [[214, 62, 6, 0.2], [250, 50, 5, 0.9], [288, 62, 6, 0.5]]);
    ctx.save(); ctx.translate(366, 142); ctx.rotate(0.3); ctx.scale(2.1, 2.1); CZ.popeyeSapka(ctx, { gorunum: 'on' }, 12); ctx.restore(); // suda yüzen kasket
    cizgi(ctx, ak(0.5), 1.4, () => { ctx.ellipse(368, 152, 34, 5, 0, 0, Math.PI); });
    koy(ctx, 106, 180, 1.7, (c) => CZ.bombaCiz(c, { kare: 0, kizgin: false, uzaktan: false }), { golge: false, rot: -0.2 });
    cizgi(ctx, ak(0.5), 1.4, () => { ctx.ellipse(104, 172, 30, 5, 0, 0, Math.PI); });
    [[142, 96, 5], [150, 78, 7], [146, 56, 9]].forEach(([x, y, rr]) => cizgi(ctx, ak(0.4), 1.6, () => ctx.ellipse(x, y, rr * 1.4, rr * 0.7, -0.2, 0, TAU)));
    koy(ctx, 528, 178, 1.5, (c) => CZ.dusmanCiz(c, 'sea_ghost', { yon: 'left', kare: 2, durum: 'yuru' }), { golge: false });
    ctx.fillStyle = lin(ctx, 0, 150, 0, h, [[0, koyu(0)], [1, koyu(0.45)]]); ctx.fillRect(0, 150, w, 50);
  }

  function kampanyaSonuSahnesi(ctx, w, h) { // 600 x 200
    gok(ctx, w, h, [[0, '#2A1E5E'], [0.45, '#7A3E9A'], [0.8, '#F0785A'], [1, '#FFC86A']]);
    [[90, 46, 30, '#FFD93E'], [208, 30, 22, '#7CE8FF'], [398, 34, 26, '#FF7AA8'], [516, 52, 32, '#8AFF9A'], [300, 22, 18, '#FFB86A']].forEach(([x, y, r, c]) => havaiFisek(ctx, x, y, r, c));
    konfeti(ctx, w, 150, 80, 6);
    deniz(ctx, w, 150, 200, [[0, '#7A4EA8'], [1, '#2A1E5E']], ak(0.35), 5);
    iskele(ctx, w, 166, 40, '#8A5A3A');
    hazine(ctx, 300, 186, 190);
    koyKutu(ctx, 300, 178, 1.1, (c) => CZ.kirilirCiz(c, 'bonus_world'));
    koy(ctx, 300, 134, 2.2, (c) => CZ.popeyeCiz(c, { bob: -2, kolL: [-15, -7], kolR: [15.5, -7], ifade: 'gulen', pipo: false, elde: (x, l, rr) => CZ.kupaCiz(x, rr[0] + 0.5, rr[1] - 12) }), { golge: false });
    // yenilen düşmanlar iki yanda dizilmiş
    [['jelly_jumper', 40], ['crabby', 92], ['barrel_bandit', 148], ['sea_ghost', 200]].forEach(([id, x], i) => koy(ctx, x, 192 - (i % 2) * 5, 1.25, (c) => CZ.dusmanCiz(c, id, { yon: 'right', kare: i % 4, durum: 'yuru' })));
    [['pirate_rat', 400], ['octo_sneaker', 452], ['iron_crab', 508], ['phantom_captain', 560]].forEach(([id, x], i) => koy(ctx, x, 187 + (i % 2) * 5, 1.25, (c) => CZ.dusmanCiz(c, id, { yon: 'left', kare: i % 4, durum: 'yuru' })));
    CZ.isiltilar(ctx, [[236, 60, 7], [368, 52, 8], [262, 150, 5], [346, 158, 5], [150, 110, 5], [452, 112, 6]]);
  }

  CZ.sahneSayfalari = () => {
    CZ.tuval('logo', 600, 210, 2, logo);
    CZ.tuval('menu_bg', 640, 360, 2, menuSahnesi);
    CZ.tuval('cover', 640, 360, 2, (ctx, w, h) => { menuSahnesi(ctx, w, h); ctx.fillStyle = koyu(0.18); ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(w / 2 - 210, 22); ctx.scale(0.7, 0.7); logo(ctx, 600, 210); ctx.restore(); });
    CZ.tuval('victory_illustration', 600, 200, 2, zaferSahnesi);
    CZ.tuval('gameover_illustration', 600, 200, 2, oyunBittiSahnesi);
    CZ.tuval('campaign_complete', 600, 200, 2, kampanyaSonuSahnesi);
  };
})();
