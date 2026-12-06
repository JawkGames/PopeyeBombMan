/* Sahneler ve logo — oyunun kendi karakter çizicileriyle (popeyeCiz, dusmanCiz, bombaCiz...) kurulur.
   menu_sahne + menu_karakter (canlı menü atlasları, js/menuScene.js), cover 1280x720 (durağan sahne + logo), logo 1200x420 (saydam),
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
  // ---------- MENÜ SAHNESİ PARÇALARI (canlı menü js/menuScene.js bunları atlastan çizer; kapak aynı parçalarla durağan çizilir) ----------
  const MENU = { ufuk: 205, lamba: [108, 111], gemiler: [[445, 236, 1.05, 'k'], [560, 226, 0.72, 'm'], [196, 212, 0.46, 's', true]] /* true: adanın arkasında */,
    bulutlar: [[90, 58, 1.5], [330, 40, 1.15], [585, 132, 1.25], [228, 112, 0.8], [440, 150, 0.6]], gunes: [500, 70] };
  const GEMI_RENK = { k: '#E23B2E', m: '#2F62C0', s: '#F2C14E' };

  function uzakAdalar(ctx) {
    [[[[-40, 210], [10, 186], [60, 176], [110, 186], [160, 172], [225, 210]], '#A3CBDC'],
     [[[420, 210], [470, 188], [525, 192], [580, 166], [640, 178], [690, 210]], '#A9D0DE'],
     [[[-30, 210], [25, 194], [80, 199], [140, 210]], '#82B2C8'],
     [[[490, 210], [550, 191], [610, 197], [680, 210]], '#89B8CC']].forEach(([pts, renk]) => {
      const t = egri([...pts, [pts[pts.length - 1][0], 216], [pts[0][0], 216]], true, 0.5);
      ctx.fillStyle = lin(ctx, 0, 165, 0, 212, [[0, ton(renk, 0.14)], [1, ton(renk, -0.1)]]); ctx.fill(t);
      icinde(ctx, t, () => { ctx.strokeStyle = ak(0.35); ctx.lineWidth = 1.6; ctx.stroke(egri(pts, false, 0.5)); }); // sırt ışığı
    });
    const r = rng(31);
    for (let i = 0; i < 18; i++) { const x = i < 9 ? 5 + r() * 190 : 470 + r() * 170, y = 199 + r() * 6; nokta(ctx, saydam('#5E93AE', 0.75), [[x, y, 1.8 + r() * 2.2], [x + 2.4, y + 0.8, 1.4 + r()]]); }
    ctx.fillStyle = lin(ctx, 0, 186, 0, 214, [[0, 'rgba(220,244,255,0)'], [1, 'rgba(220,244,255,0.6)']]); ctx.fillRect(-60, 160, 760, 56); // ufuk pusu
  }
  function gunesDisk(ctx) {
    kutle(ctx, daire(0, 0, 23), { dolgu: rad(ctx, -6, -7, 3, 0, 0, 24, [[0, '#FFFFFF'], [0.45, '#FFF4A8'], [1, '#FFC83A']]), kontur: 0, golge: 0.18, isik: 0.2, yumusak: 6, kay: 3 });
    ctx.strokeStyle = 'rgba(255,214,90,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.stroke();
    parlak(ctx, -8, -9, 6, 3, -0.6, 0.55);
  }
  function agac(ctx, x, y, r) {
    serit(ctx, [[x, y + r * 0.5], [x, y + r * 1.35]], 2.8, '#7A4A22', { kontur: 1.2 });
    [[-0.5, 0.2, 0.72], [0.52, 0.18, 0.74], [0, -0.38, 0.78], [0, 0.08, 0.9]].forEach(([dx, dy, k]) => {
      const cx = x + dx * r, cy = y + dy * r, rr = k * r;
      kutle(ctx, daire(cx, cy, rr), { dolgu: rad(ctx, cx - rr * 0.4, cy - rr * 0.5, 0.5, cx, cy, rr * 1.2, [[0, '#C2F592'], [0.5, '#5CBD4A'], [1, '#2A7A36']]), kontur: 1.9, golge: 0.4, isik: 0.35, yumusak: 2.4, kay: 1.6 });
    });
  }
  function ev(ctx, x, y, cati) {
    kutle(ctx, kutu2(x + 15.5, y - 29, 4.4, 9, 0.6), { dolgu: lin(ctx, x + 15, 0, x + 20, 0, [[0, '#D2785A'], [1, '#8A3A22']]), kontur: 1.5, golge: 0.3, isik: 0.2, yumusak: 1, kay: 0.6 }); // baca
    kutle(ctx, kutu2(x, y - 14, 24, 16, 1.5), { dolgu: lin(ctx, x, 0, x + 24, 0, [[0, '#FFFCF0'], [1, '#E3D5B6']]), kontur: 2, golge: 0.32, isik: 0, yumusak: 2, kay: 1.2 });
    kutle(ctx, yol((q) => { q.moveTo(x - 3.5, y - 12.5); q.lineTo(x + 12, y - 26.5); q.lineTo(x + 27.5, y - 12.5); q.closePath(); }), { dolgu: lin(ctx, x, y - 26, x + 24, y - 12, [[0, ton(cati, 0.22)], [1, ton(cati, -0.25)]]), kontur: 2, golge: 0.3, isik: 0.35, yumusak: 1.6, kay: 1 });
    cizgi(ctx, saydam(ton(cati, -0.45), 0.6), 0.8, () => { [-16, -19.5, -23].forEach((yy) => { const w = (yy + 26.5) * 1.1; ctx.moveTo(x + 12 - w, yy); ctx.lineTo(x + 12 + w, yy); }); });
    kutle(ctx, kutu2(x + 3, y - 9.5, 6, 11.5, 2.4), { dolgu: lin(ctx, 0, y - 9, 0, y + 2, [[0, '#9A5E2E'], [1, '#5A3418']]), kontur: 1.4, golge: 0.3, isik: 0, yumusak: 1, kay: 0.6 });
    nokta(ctx, '#F2C14E', [[x + 7.6, y - 3.5, 0.8]]);
    kutle(ctx, kutu2(x + 12.5, y - 10.5, 8, 7, 1), { dolgu: rad(ctx, x + 16.5, y - 7, 0.5, x + 16.5, y - 7, 5.5, [[0, '#FFF6C8'], [1, '#8FC6E8']]), kontur: 1.4, golge: 0, isik: 0 });
    cizgi(ctx, INK, 0.9, () => { ctx.moveTo(x + 16.5, y - 10.5); ctx.lineTo(x + 16.5, y - 3.5); ctx.moveTo(x + 12.5, y - 7); ctx.lineTo(x + 20.5, y - 7); });
    kutle(ctx, kutu2(x + 11.5, y - 3.6, 10, 2, 0.6), { dolgu: '#FFFFFF', kontur: 1.1, golge: 0, isik: 0 }); // pencere pervazı
  }
  function fenerKule(ctx, x, y) { // (x,y) kule tabanı; lamba merkezi (x, y-79)
    ctx.save(); ctx.translate(x, y);
    kutle(ctx, kutu2(-18, -7, 36, 9, 3.5), { dolgu: lin(ctx, 0, -7, 0, 2, [[0, '#D8DEE6'], [1, '#7A8494']]), kontur: 2.2, golge: 0.35, isik: 0.3, yumusak: 2, kay: 1.2 });
    icinde(ctx, kutu2(-18, -7, 36, 9, 3.5), () => cizgi(ctx, saydam('#4A5466', 0.5), 0.9, () => { [-10, -1, 8].forEach((xx, i) => { ctx.moveTo(xx + (i % 2) * 3, -7); ctx.lineTo(xx + (i % 2) * 3, 2); }); ctx.moveTo(-18, -2.5); ctx.lineTo(18, -2.5); }));
    const kule = yol((q) => { q.moveTo(-13, -6); q.lineTo(-8.5, -68); q.lineTo(8.5, -68); q.lineTo(13, -6); q.closePath(); });
    kutle(ctx, kule, { dolgu: lin(ctx, -13, 0, 13, 0, [[0, '#FFFFFF'], [0.55, '#F3EDE0'], [1, '#B9B19C']]), golge: 0.4, isik: 0.3, yumusak: 5, kay: 3 });
    icinde(ctx, kule, () => {
      [[-58, 13], [-32, 13]].forEach(([yy, hh]) => { ctx.fillStyle = lin(ctx, -13, 0, 13, 0, [[0, '#FF7A62'], [0.5, '#E23B2E'], [1, '#9A1A14']]); ctx.fillRect(-14, yy, 28, hh); cizgi(ctx, INK, 1.4, () => { ctx.moveTo(-14, yy); ctx.lineTo(14, yy); ctx.moveTo(-14, yy + hh); ctx.lineTo(14, yy + hh); }); });
      CZ.icIsik(ctx, kule, koyu(0.35), 5, -3, -2);
    });
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(kule);
    [[-42, 2.4], [-24, 2.6]].forEach(([yy, ww]) => { kutle(ctx, kutu2(-ww, yy, ww * 2, 6, ww), { dolgu: rad(ctx, 0, yy + 2, 0.3, 0, yy + 3, 4, [[0, '#FFF4B0'], [1, '#2A3858']]), kontur: 1.4, golge: 0, isik: 0 }); });
    kutle(ctx, kutu2(-3.8, -19, 7.6, 13, 3.8), { dolgu: lin(ctx, 0, -19, 0, -6, [[0, '#3A4E6A'], [1, '#1E2A40']]), kontur: 1.8, golge: 0, isik: 0 }); // kapı
    // fener odası
    kutle(ctx, kutu2(-8, -90, 16, 19, 1.5), { dolgu: rad(ctx, 0, -80, 1, 0, -80, 12, [[0, '#FFFFFF'], [0.45, '#FFF4A8'], [1, '#F5B93E']]), kontur: 2.2, golge: 0.15, isik: 0, yumusak: 2 });
    cizgi(ctx, INK, 1.3, () => { ctx.moveTo(-2.7, -90); ctx.lineTo(-2.7, -71); ctx.moveTo(2.7, -90); ctx.lineTo(2.7, -71); });
    // balkon + korkuluk
    kutle(ctx, kutu2(-15, -72, 30, 5, 1.6), { dolgu: lin(ctx, 0, -72, 0, -67, [[0, '#5A7090'], [1, '#26344E']]), kontur: 2.2, golge: 0.3, isik: 0.4, yumusak: 1.4, kay: 0.9 });
    cizgi(ctx, INK, 1.2, () => { ctx.moveTo(-14, -78.5); ctx.lineTo(14, -78.5); for (let i = -14; i <= 14; i += 4) { ctx.moveTo(i, -78.5); ctx.lineTo(i, -72); } });
    // çatı
    kutle(ctx, yol((q) => { q.moveTo(-11, -90); q.quadraticCurveTo(-6, -100, 0, -103); q.quadraticCurveTo(6, -100, 11, -90); q.closePath(); }), { dolgu: lin(ctx, -10, -103, 10, -90, [[0, '#FF8A72'], [1, '#A81B16']]), kontur: 2.2, golge: 0.35, isik: 0.35, yumusak: 1.6, kay: 1 });
    serit(ctx, [[0, -103], [0, -108]], 1.4, '#3A4E6A', { kontur: 1 });
    kutle(ctx, daire(0, -109.5, 2.2), { dolgu: '#F2C14E', kontur: 1.5, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 });
    ctx.restore();
  }
  function adaCiz(ctx) { // ada + fener + evler (ışık huzmesi canlı çizilir)
    const ada = egri([[16, 232], [40, 200], [88, 178], [140, 182], [182, 204], [210, 232], [110, 245]], true, 0.6);
    kutle(ctx, ada, { dolgu: lin(ctx, 0, 176, 0, 240, [[0, '#A2E474'], [0.5, '#58B24C'], [1, '#2F7A3A']]), golge: 0.4, isik: 0.35, yumusak: 8, kay: 4 });
    icinde(ctx, ada, () => { const r = rng(12); for (let i = 0; i < 46; i++) { const x = 28 + r() * 175, y = 186 + r() * 44; cizgi(ctx, saydam('#2F7A3A', 0.55), 1, () => { ctx.moveTo(x, y); ctx.lineTo(x - 1.5, y - 3.6); ctx.moveTo(x + 2, y); ctx.lineTo(x + 2.6, y - 3.2); }); } nokta(ctx, '#FFF27A', [[62, 222, 1.3], [140, 214, 1.2], [176, 222, 1.3], [84, 214, 1.1]]); nokta(ctx, '#FF9AC8', [[70, 226, 1.2], [150, 226, 1.2]]); });
    serit(ctx, egri([[108, 192], [101, 207], [114, 220], [104, 238]], false), 4.2, '#F3DFA4', { kontur: 1.1 });
    const kum = egri([[6, 237], [60, 225], [120, 229], [182, 222], [220, 237], [110, 251]], true, 0.6);
    kutle(ctx, kum, { dolgu: lin(ctx, 0, 223, 0, 251, [[0, '#FFF0BA'], [1, '#D9B466']]), kontur: 2.2, golge: 0.3, isik: 0.3, yumusak: 3, kay: 2 });
    icinde(ctx, kum, () => { const r = rng(14); for (let i = 0; i < 30; i++) nokta(ctx, saydam('#B8924A', 0.45), [[10 + r() * 205, 228 + r() * 20, 0.6 + r() * 0.6]]); });
    [[12, 239, 9, 6], [25, 244, 6, 4], [208, 239, 8.5, 5.5], [197, 245, 5, 3.5]].forEach(([x, y, rx, ry]) => kutle(ctx, elips(x, y, rx, ry), { dolgu: rad(ctx, x - rx * 0.3, y - ry * 0.5, 0.5, x, y, rx * 1.1, [[0, '#D4DCE6'], [1, '#62728A']]), kontur: 2, golge: 0.4, isik: 0.35, yumusak: 2, kay: 1.4 }));
    [[50, 207, 9], [168, 209, 7.5]].forEach(([x, y, r]) => agac(ctx, x, y, r));
    fenerKule(ctx, 108, 192);
    [[70, 199, 11], [150, 201, 9.5]].forEach(([x, y, r]) => agac(ctx, x, y, r));
    ev(ctx, 24, 226, '#FFB86A'); ev(ctx, 160, 220, '#FF8A7A');
  }
  function gemi(ctx, renk) { // (0,0) su çizgisi ortası, pruva +x; zincir deliği (33,-4)
    cizgi(ctx, saydam(INK, 0.75), 0.8, () => { ctx.moveTo(0, -58); ctx.lineTo(34, -10); ctx.moveTo(0, -58); ctx.lineTo(-29, -10); ctx.moveTo(0, -40); ctx.lineTo(-26, -10); });
    serit(ctx, [[0, -3], [0, -59]], 2.3, '#7A4A22', { kontur: 1.2 });
    serit(ctx, [[1, -10.5], [27, -10.5]], 1.6, '#6A3E1C', { kontur: 1 }); // bumba
    const ana = yol((q) => { q.moveTo(2.6, -55); q.quadraticCurveTo(31, -32, 26.5, -12); q.lineTo(2.6, -12); q.closePath(); });
    kutle(ctx, ana, { dolgu: lin(ctx, 2, -55, 27, -12, [[0, '#FFFFFF'], [1, '#D0DAE8']]), kontur: 2, golge: 0.35, isik: 0, yumusak: 4, kay: 2.4 });
    icinde(ctx, ana, () => { ctx.fillStyle = saydam(renk, 0.92); ctx.beginPath(); ctx.moveTo(0, -33); ctx.quadraticCurveTo(16, -31, 40, -27); ctx.lineTo(40, -21); ctx.quadraticCurveTo(16, -25, 0, -27); ctx.fill(); cizgi(ctx, saydam('#8A9AB4', 0.65), 0.8, () => { [-47, -40, -18].forEach((yy) => { ctx.moveTo(2, yy); ctx.quadraticCurveTo(16, yy + 1.5, 34, yy + 3.5); }); }); });
    const flok = yol((q) => { q.moveTo(-2.6, -51); q.quadraticCurveTo(-21, -28, -19, -12); q.lineTo(-2.6, -12); q.closePath(); });
    kutle(ctx, flok, { dolgu: lin(ctx, -19, -51, -2, -12, [[0, '#FFF8E6'], [1, '#E2CDA2']]), kontur: 2, golge: 0.35, isik: 0, yumusak: 4, kay: 2.4 });
    icinde(ctx, flok, () => cizgi(ctx, saydam('#B09A6A', 0.6), 0.8, () => { [-38, -26].forEach((yy) => { ctx.moveTo(-22, yy + 3); ctx.lineTo(-2, yy); }); }));
    kutle(ctx, yol((q) => { q.moveTo(0, -59); q.quadraticCurveTo(6, -62, 13, -59); q.quadraticCurveTo(8, -56.5, 13, -54); q.quadraticCurveTo(6, -55.5, 0, -53.5); q.closePath(); }), { dolgu: lin(ctx, 0, -60, 13, -54, [[0, ton(renk, 0.25)], [1, ton(renk, -0.2)]]), kontur: 1.4, golge: 0.2, isik: 0.3, yumusak: 1, kay: 0.6 });
    kutle(ctx, daire(0, -60, 1.9), { dolgu: '#F2C14E', kontur: 1.2, golge: 0, isik: 0 });
    const g = yol((q) => { q.moveTo(-32, -10); q.lineTo(37, -11); q.quadraticCurveTo(31, 6, 18, 10); q.lineTo(-18, 10); q.quadraticCurveTo(-28, 6, -32, -10); q.closePath(); });
    kutle(ctx, g, { dolgu: lin(ctx, 0, -11, 0, 10, [[0, '#B0723E'], [1, '#55301A']]), kontur: 2.2, golge: 0.45, isik: 0.35, yumusak: 2.4, kay: 1.4 });
    icinde(ctx, g, () => {
      cizgi(ctx, saydam('#3A1E08', 0.45), 0.9, () => { [-1, 4, 8].forEach((yy) => { ctx.moveTo(-34, yy); ctx.lineTo(40, yy - 0.4); }); [-20, 4, 26].forEach((xx) => { ctx.moveTo(xx, -1); ctx.lineTo(xx, 4); }); });
      ctx.fillStyle = lin(ctx, 0, -8.5, 0, -4.5, [[0, ton(renk, 0.2)], [1, ton(renk, -0.15)]]); ctx.fillRect(-34, -8.5, 74, 4); cizgi(ctx, INK, 1, () => { ctx.moveTo(-34, -8.5); ctx.lineTo(40, -8.9); ctx.moveTo(-34, -4.5); ctx.lineTo(40, -4.9); });
    });
    [-15, -3, 9, 21].forEach((px) => kutle(ctx, daire(px, -0.8, 2.1), { dolgu: rad(ctx, px - 0.7, -1.6, 0.2, px, -0.8, 2.3, [[0, '#F0FAFF'], [1, '#4E7AA6']]), kontur: 1.4, ink: '#C9963A', golge: 0, isik: 0 }));
    kutle(ctx, daire(33, -4.5, 1.7), { dolgu: '#1E2A40', kontur: 1.2, golge: 0, isik: 0 }); // zincir deliği
    cizgi(ctx, INK, 1, () => { ctx.moveTo(-31, -14); ctx.lineTo(36, -15); for (let i = -28; i <= 34; i += 5.5) { ctx.moveTo(i, -14.2); ctx.lineTo(i, -10.6); } });
    cizgi(ctx, '#C99A5A', 0.8, () => { ctx.moveTo(-31, -14.6); ctx.lineTo(36, -15.6); });
  }
  /** Önde ahşap iskele: y0'dan aşağı */
  function iskele(ctx, w, y0, h, renk = '#B9804A') {
    const g = kutu2(-4, y0, w + 8, h + 8, 0);
    kutle(ctx, g, { dolgu: lin(ctx, 0, y0, 0, y0 + h, [[0, ton(renk, 0.18)], [1, ton(renk, -0.24)]]), kontur: 0, golge: 0, isik: 0 });
    const r = rng(8);
    for (let i = 0; i <= 5; i++) {
      const y = y0 + (h * i * i) / 25, y2 = y0 + (h * (i + 1) * (i + 1)) / 25;
      cizgi(ctx, koyu(0.5), 1.2 + i * 0.25, () => { ctx.moveTo(0, y); ctx.lineTo(w, y); });
      cizgi(ctx, ak(0.3), 0.9, () => { ctx.moveTo(0, y + 1.5 + i * 0.2); ctx.lineTo(w, y + 1.5 + i * 0.2); });
      for (let x = r() * 60; x < w; x += 46 + r() * 50) {
        cizgi(ctx, koyu(0.42), 1.1, () => { ctx.moveTo(x, y); ctx.lineTo(x, y2); });
        if (i < 5) nokta(ctx, saydam('#3A2410', 0.7), [[x + 3, y + 2.5 + i * 0.5, 0.7 + i * 0.12], [x - 3, y + 2.5 + i * 0.5, 0.7 + i * 0.12]]); // çiviler
      }
    }
    for (let i = 0; i < 90; i++) { const x = r() * w, y = y0 + r() * h; cizgi(ctx, saydam(ton(renk, -0.5), 0.28), 0.8, () => { ctx.moveTo(x, y); ctx.bezierCurveTo(x + 5, y + 0.8, x + 10, y - 0.6, x + 10 + r() * 14, y + r() * 1.4); }); }
    for (let i = 0; i < 8; i++) { const x = r() * w, y = y0 + 6 + r() * (h - 10); kutle(ctx, elips(x, y, 1.8 + r(), 1 + r() * 0.5), { dolgu: ton(renk, -0.35), kontur: 0.8, ink: saydam('#3A2410', 0.6), golge: 0, isik: 0 }); } // budak
    ctx.fillStyle = lin(ctx, 0, y0 - 5, 0, y0 + 3, [[0, koyu(0)], [1, koyu(0.32)]]); ctx.fillRect(0, y0 - 5, w, 8);
    cizgi(ctx, saydam('#FFE2A8', 0.5), 1.2, () => { ctx.moveTo(0, y0 + 0.8); ctx.lineTo(w, y0 + 0.8); });
  }
  function babalar(ctx, x, y, s) { // halatlı iskele babası
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    CZ.golge(ctx, 2, 1, 15, 4, 0.3);
    const d = kutu2(-8, -34, 16, 34, 3);
    kutle(ctx, d, { dolgu: lin(ctx, -8, 0, 8, 0, [[0, '#B07A44'], [0.4, '#8A5628'], [1, '#4E2E12']]), golge: 0.4, isik: 0.3, yumusak: 3, kay: 2 });
    icinde(ctx, d, () => cizgi(ctx, saydam('#3A1E08', 0.45), 0.8, () => { [-4, 1.5, 5].forEach((xx) => { ctx.moveTo(xx, -32); ctx.quadraticCurveTo(xx + 1, -16, xx - 0.5, 0); }); }));
    kutle(ctx, kutu2(-8.8, -6, 17.6, 3.6, 1), { dolgu: lin(ctx, -8, 0, 8, 0, [[0, '#B8C4D2'], [1, '#4E5A6E']]), kontur: 1.4, golge: 0.2, isik: 0.3, yumusak: 0.8, kay: 0.5 }); // demir kuşak
    kutle(ctx, elips(0, -34, 8.6, 3.6), { dolgu: rad(ctx, -2, -35, 0.5, 0, -34, 9, [[0, '#E2B07A'], [1, '#9A6634']]), kontur: 2, golge: 0.2, isik: 0.3, yumusak: 1, kay: 0.6 });
    cizgi(ctx, saydam('#6A3E1C', 0.6), 0.7, () => { ctx.ellipse(0, -34, 5, 2, 0, 0, TAU); ctx.moveTo(2, -34); ctx.ellipse(0, -34, 2, 0.8, 0, 0, TAU); });
    [-23, -18, -13].forEach((yy) => serit(ctx, egri([[-8.6, yy], [0, yy + 2.2], [8.6, yy]], false), 3, '#E6D2A0', { kontur: 1.2, golge: '#B89A5A' }));
    ctx.restore();
  }
  function iskeleKatmani(ctx) { // iskele + babalar + halatlar + sandık/fıçı/simit (karakterler canlı çizilir)
    iskele(ctx, 640, 292, 68);
    [30, 196, 430, 612].forEach((x) => babalar(ctx, x, 302, 1.15));
    serit(ctx, egri([[30, 274], [112, 291], [196, 274]], false), 3, '#E6D2A0', { kontur: 1.3, golge: '#B89A5A' }); serit(ctx, egri([[430, 274], [522, 291], [612, 274]], false), 3, '#E6D2A0', { kontur: 1.3, golge: '#B89A5A' });
    koyKutu(ctx, 86, 336, 0.95, (c) => CZ.kirilirCiz(c, 'world_1')); koyKutu(ctx, 136, 348, 0.8, (c) => CZ.kirilirCiz(c, 'world_2')); koyKutu(ctx, 558, 340, 0.92, (c) => CZ.kirilirCiz(c, 'world_3')); koyKutu(ctx, 508, 352, 0.74, (c) => CZ.kirilirCiz(c, 'world_4'));
    koyKutu(ctx, 600, 358, 0.5, (c) => CZ.susCiz(c, 'simit'));
  }
  // Menü karakter kareleri: [ad, ölçek, çizici]  (çizici hücre merkezli, zemin y=+25)
  const pop = (o) => (c) => CZ.popeyeCiz(c, { pipo: false, ...o });
  const MENU_KARELER = [
    ['p_dur0', 1.7, pop({})], ['p_dur1', 1.7, pop({ bob: -1 })], ['p_kirp', 1.7, pop({ ifade: 'goz_kirp' })],
    ['p_bas0', 1.7, pop({ kolR: [15.5, 1], basparmak: 1, ifade: 'goz_kirp' })], ['p_bas1', 1.7, pop({ bob: -1, kolR: [15.5, -1], basparmak: 1, ifade: 'gulen' })],
    ['p_el0', 1.7, pop({ kolR: [15, -9], ifade: 'gulen' })], ['p_el1', 1.7, pop({ kolR: [20, -5], ifade: 'gulen' })],
    ['p_isp0', 1.7, pop({ kolR: [15, 2], elde: (c, l, r) => CZ.konserveCiz(c, r[0] + 1, r[1] - 8) })],
    ['p_isp1', 1.7, pop({ kolR: [9.5, 0.5], ifade: 'saskin', elde: (c, l, r) => CZ.konserveCiz(c, r[0] - 3, r[1] - 7, -0.9, true) })],
    ['p_guc0', 1.7, pop({ bob: -1, kolL: [-16, -4], kolR: [16, -4], guc: 1.35, ifade: 'guclu' })],
    ['p_guc1', 1.7, pop({ bob: -2, kolL: [-15, -7], kolR: [15, -7], guc: 1.55, ifade: 'guclu', on: (c) => CZ.isiltilar(c, [[-22, -19, 3.8], [23, -14, 3], [20, 13, 2.6], [-21, 12, 2.2]]) })],
    ['p_gul', 1.7, pop({ bob: -1, kolL: [-14, 9], kolR: [14, 9], ifade: 'gulen' })],
    ['p_yan', 1.7, pop({ yon: 'left', ifade: 'saskin' })],
    ...[0, 1, 2, 3].map((k) => [`y_sag${k}`, 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'right', kare: k, durum: 'yuru' })]),
    ...[0, 1, 2, 3].map((k) => [`y_sol${k}`, 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'left', kare: k, durum: 'yuru' })]),
    ...[[0.35, 0.2], [1, 1], [1, 0]].map(([uz, sn], k) => [`y_kis${k}`, 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'right', kare: 0, durum: 'bekle', snap: sn, uzat: uz })]), // Popeye'a kıskaç uzatır
    ['y_on0', 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'down', kare: 0, durum: 'bekle' })],
    ['y_kirp', 1.15, (c) => CZ.dusmanCiz(c, 'crabby', { yon: 'down', kare: 1, durum: 'bekle' })],
    ...[0, 1, 2, 3].map((k) => [`d_sol${k}`, 1.05, (c) => CZ.dusmanCiz(c, 'jelly_jumper', { yon: 'left', kare: k, durum: 'yuru' })]),
    ...[0, 1, 2, 3].map((k) => [`d_sag${k}`, 1.05, (c) => CZ.dusmanCiz(c, 'jelly_jumper', { yon: 'right', kare: k, durum: 'yuru' })]),
    ...[0, 1, 2, 3].map((k) => [`d_on${k}`, 1.05, (c) => CZ.dusmanCiz(c, 'jelly_jumper', { yon: 'down', kare: k, durum: 'bekle' })]),
    ...[0, 1, 2, 3].map((k) => [`b${k}`, 1.25, (c) => CZ.bombaCiz(c, { kare: k, kizgin: false, uzaktan: false })]),
  ];
  /** Karakter karesini (0,0) ayak noktasına göre çizer */
  const karakterCiz = (ctx, s, fn) => koy(ctx, 0, 0, s, fn);
  const karakterKutu = (s) => ({ x: -40 * s, y: -66 * s, w: 80 * s, h: 82 * s });

  /** Durağan menü sahnesi (kapak için): canlı sahnenin t=0 hali */
  function menuSahnesi(ctx, w, h) { // 640 x 360
    gok(ctx, w, 214, [[0, '#2E8FE0'], [0.55, '#6CC0F5'], [1, '#D8F2FF']]);
    const [gx, gy] = MENU.gunes;
    ctx.fillStyle = rad(ctx, gx, gy, 6, gx, gy, 150, [[0, 'rgba(255,250,200,0.95)'], [0.25, 'rgba(255,240,160,0.5)'], [1, 'rgba(255,240,160,0)']]); ctx.fillRect(0, 0, w, 214);
    ctx.save(); ctx.translate(gx, gy); gunesDisk(ctx); ctx.restore();
    MENU.bulutlar.forEach(([x, y, s]) => bulut(ctx, x, y, s));
    [[150, 96, 1], [176, 86, 0.75], [392, 96, 0.9], [300, 142, 0.65]].forEach(([x, y, s]) => marti(ctx, x, y, s));
    uzakAdalar(ctx);
    deniz(ctx, w, MENU.ufuk, 300, [[0, '#4CC6EA'], [0.4, '#1F9AD6'], [1, '#12669E']]);
    const gemiCiz = ([x, y, s, r]) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); gemi(ctx, GEMI_RENK[r]); ctx.restore(); ctx.save(); ctx.globalAlpha = 0.82; ctx.fillStyle = lin(ctx, 0, MENU.ufuk, 0, 300, [[0, '#4CC6EA'], [0.4, '#1F9AD6'], [1, '#12669E']]); ctx.beginPath(); ctx.moveTo(x - 40 * s, y + 1.6 * s); for (let px = x - 40 * s; px <= x + 50 * s; px += 3 * s) ctx.lineTo(px, y + 1.6 * s + Math.sin(px * 0.35 / s) * 0.9 * s); ctx.lineTo(x + 50 * s, y + 34 * s); ctx.lineTo(x - 40 * s, y + 34 * s); ctx.closePath(); ctx.fill(); ctx.restore(); cizgi(ctx, ak(0.7), 1.4 * s, () => { ctx.moveTo(x - 33 * s, y + 2.1 * s); ctx.quadraticCurveTo(x, y + 4.1 * s, x + 38 * s, y + 2.1 * s); }); };
    MENU.gemiler.filter((g) => g[4]).forEach(gemiCiz);
    adaCiz(ctx);
    MENU.gemiler.filter((g) => !g[4]).forEach(gemiCiz);
    iskeleKatmani(ctx);
    const kare = (ad) => MENU_KARELER.find((k) => k[0] === ad);
    [['y_sag1', 230, 350], ['p_bas0', 320, 346], ['b0', 372, 350], ['d_sol2', 440, 344]].forEach(([ad, x, y]) => { const [, s, fn] = kare(ad); ctx.save(); ctx.translate(x, y); karakterCiz(ctx, s, fn); ctx.restore(); });
    ctx.fillStyle = lin(ctx, 0, 0, 0, h, [[0, koyu(0.12)], [0.3, koyu(0)], [0.8, koyu(0)], [1, koyu(0.3)]]); ctx.fillRect(0, 0, w, h);
  }
  function menuAtlaslari() {
    const sahne = [
      { ad: 'uzak', x: -10, y: 160, w: 660, h: 56, ciz: uzakAdalar },
      { ad: 'ada', x: 0, y: 76, w: 228, h: 178, ciz: adaCiz },
      { ad: 'iskele', x: 0, y: 252, w: 640, h: 108, ciz: iskeleKatmani },
      { ad: 'gunes', x: -30, y: -30, w: 60, h: 60, ciz: gunesDisk },
      ...MENU.bulutlar.map(([, , s], i) => ({ ad: `bulut${i}`, x: -44 * s, y: -30 * s, w: 88 * s, h: 54 * s, ciz: (c) => bulut(c, 0, 0, s) })),
      ...Object.entries(GEMI_RENK).map(([k, renk]) => ({ ad: `gemi_${k}`, x: -38, y: -66, w: 82, h: 80, ciz: (c) => gemi(c, renk) })),
    ];
    CZ.atlas('menu_sahne', 3, sahne);
    CZ.atlas('menu_karakter', 3, MENU_KARELER.map(([ad, s, fn]) => ({ ad, ...karakterKutu(s), ciz: (c) => karakterCiz(c, s, fn) })));
  }
  const marti = (ctx, x, y, s) => cizgi(ctx, saydam('#2A3858', 0.8), 1.3 * s, () => { ctx.moveTo(x - 7 * s, y); ctx.quadraticCurveTo(x - 3.5 * s, y - 4.5 * s, x, y); ctx.quadraticCurveTo(x + 3.5 * s, y - 4.5 * s, x + 7 * s, y); });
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
    menuAtlaslari();
    CZ.tuval('cover', 640, 360, 2, (ctx, w, h) => { menuSahnesi(ctx, w, h); ctx.fillStyle = koyu(0.18); ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(w / 2 - 210, 22); ctx.scale(0.7, 0.7); logo(ctx, 600, 210); ctx.restore(); });
    CZ.tuval('victory_illustration', 600, 200, 2, zaferSahnesi);
    CZ.tuval('gameover_illustration', 600, 200, 2, oyunBittiSahnesi);
    CZ.tuval('campaign_complete', 600, 200, 2, kampanyaSonuSahnesi);
  };
})();
