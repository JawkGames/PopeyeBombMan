/* Zemin, duvar, kırılır blok, çıkış kapısı ve süsler — tüm dünyalar veriden (TEMALAR) üretilir.
   Sayfa düzeni (8 sütun x 2 satır, hücre 128 px):
     Satır 0: zemin A, zemin B, kenar duvarı, iç sütun, kırılır blok, kırılma 1-2-3
     Satır 1: çıkış kapalı, çıkış açık 1-2, duvar süsü 1-2-3, zemin süsü 1-2
   Yeni dünya eklemek = TEMALAR'a bir kayıt eklemek. Yeni malzeme = ZEMIN / DUVAR / KIRILIR'a bir çizici. */
(() => {
  const { INK, lin, rad, ton, saydam, rng, kutle, icinde, doku, kutu2, daire, elips, yol, egri, TAU } = CZ;

  const SU = { duvar: ['capa', 'fener', 'simit'], zemin: ['kabuk', 'catlak'] };
  CZ.TEMALAR = {
    world_1: { // Güneşli Liman
      zemin: { tur: 'tas', a: '#EFDCAE', b: '#E6CF9A', derz: '#B99A62' },
      duvar: { tur: 'blok', ust: '#AFC2D2', on: '#6B8198', yosun: '#7DB45F' },
      sutun: { tur: 'celik', ust: '#8AA3C0', on: '#4C6480', percin: '#F6C552', amblem: 'capa' },
      kirilir: { tur: 'sandik', ust: '#CC8B3A', on: '#8A531F', demir: '#5E7189' },
      cikis: { isik: '#3EE6A8', metal: '#7F93AB', pirinc: '#F0B93E' }, susler: SU,
    },
    world_2: { // Balıkçı Köyü
      zemin: { tur: 'tahta', a: '#B9C9AE', b: '#AABD9F', derz: '#5F7458' },
      duvar: { tur: 'ahsap', ust: '#B9804A', on: '#74482A', demir: '#55657A' },
      sutun: { tur: 'blok', ust: '#C9C3B0', on: '#857D6A', yosun: '#6FA85A', amblem: 'balik' },
      kirilir: { tur: 'fici', ust: '#C98B45', on: '#8A5522', demir: '#5B6E86' },
      cikis: { isik: '#5BE0FF', metal: '#8C9A8C', pirinc: '#E9B13A' },
      susler: { duvar: ['simit', 'fener', 'capa'], zemin: ['kabuk', 'ot'] },
    },
    world_3: { // Korsan Rıhtımı
      zemin: { tur: 'tahta', a: '#A47F5A', b: '#93704D', derz: '#4A3220' },
      duvar: { tur: 'ahsap', ust: '#7C5536', on: '#472C1A', demir: '#3C4658' },
      sutun: { tur: 'celik', ust: '#69768A', on: '#353F52', percin: '#E0503E', amblem: 'kurukafa' },
      kirilir: { tur: 'fici', ust: '#9B6130', on: '#5E3716', demir: '#3C4658' },
      cikis: { isik: '#FFD23E', metal: '#6B7486', pirinc: '#D99A2B' },
      susler: { duvar: ['kurukafa', 'fener', 'capa'], zemin: ['catlak', 'su'] },
    },
    world_4: { // Kargo Gemisi
      zemin: { tur: 'tahta', a: '#D2A56C', b: '#C4955A', derz: '#7A5226' },
      duvar: { tur: 'celik', ust: '#5E84B8', on: '#2F4C7C', percin: '#DCE6F2', serit: '#F6C552' },
      sutun: { tur: 'celik', ust: '#C8D2DE', on: '#77859A', percin: '#E0503E', amblem: 'civata' },
      kirilir: { tur: 'sandik', ust: '#C4553A', on: '#7E2C1C', demir: '#DCE6F2' },
      cikis: { isik: '#3EE6A8', metal: '#8FA0B5', pirinc: '#F0B93E' },
      susler: { duvar: ['simit', 'capa', 'fener'], zemin: ['catlak', 'su'] },
    },
    world_5: { // Tropik Ada
      zemin: { tur: 'kum', a: '#F6E2A4', b: '#EFD68E', derz: '#CFAE5E' },
      duvar: { tur: 'kaya', ust: '#C9A77A', on: '#84643E', yosun: '#58B55A' },
      sutun: { tur: 'kaya', ust: '#A8B0A0', on: '#5F6A5C', yosun: '#58B55A', amblem: 'yildiz' },
      kirilir: { tur: 'sandik', ust: '#D9B45A', on: '#9A7426', demir: '#5C8A3E' },
      cikis: { isik: '#4FE3C0', metal: '#B79A6A', pirinc: '#F0B93E' },
      susler: { duvar: ['simit', 'fener', 'capa'], zemin: ['kabuk', 'ot'] },
    },
    world_6: { // Kaçakçı Mağaraları
      zemin: { tur: 'tas', a: '#737B92', b: '#666E85', derz: '#3A4156' },
      duvar: { tur: 'kaya', ust: '#5E6680', on: '#2E3448', yosun: '#4FD1C5' },
      sutun: { tur: 'kaya', ust: '#8A7FA6', on: '#463E63', yosun: '#C08BFF', amblem: 'kristal' },
      kirilir: { tur: 'kaya', ust: '#A9A7A0', on: '#5F5D58', demir: '#4FD1C5' },
      cikis: { isik: '#7CE8FF', metal: '#59617A', pirinc: '#D9A441' },
      susler: { duvar: ['fener', 'kurukafa', 'capa'], zemin: ['catlak', 'su'] },
    },
    world_7: { // Hayalet Gemi Enkazı
      zemin: { tur: 'tahta', a: '#64807A', b: '#587169', derz: '#27383A' },
      duvar: { tur: 'ahsap', ust: '#4E6A66', on: '#27393B', demir: '#7A6A4A' },
      sutun: { tur: 'celik', ust: '#7A8E86', on: '#3A4D48', percin: '#7CFFB2', amblem: 'kurukafa' },
      kirilir: { tur: 'fici', ust: '#6E8A70', on: '#39503C', demir: '#8A7A52' },
      cikis: { isik: '#7CFFB2', metal: '#5A6E68', pirinc: '#BFA35A' },
      susler: { duvar: ['kurukafa', 'fener', 'capa'], zemin: ['catlak', 'su'], fener: '#7CFFB2' },
    },
    world_8: { // Donmuş Liman
      zemin: { tur: 'buz', a: '#CDEBFA', b: '#BAE0F4', derz: '#7FB6D6' },
      duvar: { tur: 'buz', ust: '#A5DAF5', on: '#5A9CC8' },
      sutun: { tur: 'blok', ust: '#9FB0C4', on: '#5C6E86', kar: true },
      kirilir: { tur: 'buz', ust: '#8CCBF2', on: '#3A7FB8' },
      cikis: { isik: '#8FE9FF', metal: '#8EA4BC', pirinc: '#F0C95A' },
      susler: { duvar: ['fener', 'simit', 'capa'], zemin: ['kar', 'catlak'] },
    },
    world_9: { // Endüstriyel Tersane
      zemin: { tur: 'metal', a: '#959EA8', b: '#868F9A', derz: '#4C545F' },
      duvar: { tur: 'celik', ust: '#F2B632', on: '#9A6A10', percin: '#3A4250', serit: '#22262E' },
      sutun: { tur: 'celik', ust: '#6E7886', on: '#363D49', percin: '#FF8A3D', amblem: 'civata' },
      kirilir: { tur: 'fici', ust: '#D9483A', on: '#8A2118', demir: '#C9D2DC', metal: true },
      cikis: { isik: '#FFB03E', metal: '#7A8492', pirinc: '#E0E6EE' },
      susler: { duvar: ['fener', 'simit', 'capa'], zemin: ['catlak', 'su'] },
    },
    world_10: { // Korsan Kalesi
      zemin: { tur: 'tas', a: '#7A7286', b: '#6C6478', derz: '#3B3546' },
      duvar: { tur: 'blok', ust: '#5D566C', on: '#2F2A3C' },
      sutun: { tur: 'blok', ust: '#8D7FA0', on: '#4A3F5E', amblem: 'kurukafa', altin: true },
      kirilir: { tur: 'sandik', ust: '#7A4A2E', on: '#432416', demir: '#E9B13A' },
      cikis: { isik: '#FF6A5A', metal: '#5A5368', pirinc: '#E9B13A' },
      susler: { duvar: ['kurukafa', 'fener', 'capa'], zemin: ['catlak', 'su'], fener: '#FF8A5A' },
    },
    bonus_world: { // Hazine Bonusu
      zemin: { tur: 'tas', a: '#FBE08A', b: '#F2CF62', derz: '#B98A1C' },
      duvar: { tur: 'celik', ust: '#F6C84A', on: '#A8780F', percin: '#7CE8FF' },
      sutun: { tur: 'celik', ust: '#FFE27A', on: '#B98A1C', percin: '#FF6A8A', amblem: 'yildiz' },
      kirilir: { tur: 'sandik', ust: '#D9483A', on: '#8A2118', demir: '#F6C84A' },
      cikis: { isik: '#FFFFFF', metal: '#D9A62B', pirinc: '#FFE27A' },
      susler: { duvar: ['capa', 'fener', 'simit'], zemin: ['isilti', 'para'] },
    },
  };

  const koyu = (a) => `rgba(10,14,38,${a})`;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  const serit4 = (ctx, renk, liste, alt) => { ctx.fillStyle = renk; liste.forEach(([x, w, kay]) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w - kay, alt); ctx.lineTo(x - kay, alt); ctx.closePath(); ctx.fill(); }); };

  // ================= ZEMİN =================
  const levha = (ctx, renk, r, o = {}) => {
    const lev = kutu2(1, 1, 62, 62, r);
    kutle(ctx, lev, { dolgu: lin(ctx, 0, 0, 64, 64, [[0, ton(renk, o.ac || 0.1)], [0.55, renk], [1, ton(renk, -0.07)]]), kontur: 0, golge: o.golge || 0.3, isik: o.isik || 0.6, yumusak: 2.6, kay: 1.6 });
    return lev;
  };
  const ZEMIN = {
    /** Taş döşeme: pahlı tek levha */
    tas(ctx, p, v) {
      ctx.fillStyle = p.derz; ctx.fillRect(0, 0, 64, 64);
      const lev = levha(ctx, v ? p.b : p.a, 5);
      doku(ctx, lev, v ? 5 : 9, 30, 0.1, [2, 2, 60, 60]);
      icinde(ctx, lev, () => {
        nokta(ctx, saydam(p.derz, 0.35), [v ? [62, 62, 8] : [2, 2, 7]]); // yıpranmış köşe
        cizgi(ctx, saydam(p.derz, 0.55), 0.9, () => {
          if (v) { ctx.moveTo(44, 8); ctx.lineTo(48, 15); ctx.lineTo(46, 21); ctx.lineTo(51, 26); }
          else { ctx.moveTo(10, 46); ctx.lineTo(16, 49); ctx.lineTo(19, 55); }
        });
      });
    },
    /** Güverte / iskele tahtası: 3 yatay kalas, çivili ek yerleri, budak */
    tahta(ctx, p, v) {
      const renk = v ? p.b : p.a, r = rng(v ? 33 : 71);
      ctx.fillStyle = p.derz; ctx.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 3; i++) {
        const y = i * 21.33 + 0.8, h = 19.8, t = ton(renk, (r() - 0.5) * 0.12);
        const k = kutu2(-2, y, 68, h, 1.5);
        kutle(ctx, k, { dolgu: lin(ctx, 0, y, 0, y + h, [[0, ton(t, 0.1)], [1, ton(t, -0.08)]]), kontur: 0, golge: 0.28, isik: 0.5, yumusak: 1.8, kay: 1.1 });
        icinde(ctx, k, () => {
          for (let j = 0; j < 4; j++) {
            const yy = y + 3 + j * 4.4 + r() * 1.5;
            cizgi(ctx, saydam(p.derz, 0.2 + r() * 0.12), 0.8, () => { ctx.moveTo(0, yy); ctx.bezierCurveTo(20, yy + r() * 3 - 1.5, 44, yy + r() * 3 - 1.5, 64, yy); });
          }
          const ex = ((i + (v ? 1 : 0)) % 3) * 21 + 11;
          cizgi(ctx, saydam(p.derz, 0.9), 1.4, () => { ctx.moveTo(ex, y); ctx.lineTo(ex, y + h); });
          cizgi(ctx, ak(0.3), 0.8, () => { ctx.moveTo(ex + 1.1, y + 1); ctx.lineTo(ex + 1.1, y + h - 1); });
          [[ex - 3.2, y + 4.5], [ex - 3.2, y + h - 4.5], [ex + 3.4, y + 4.5], [ex + 3.4, y + h - 4.5]].forEach(([nx, ny]) => { nokta(ctx, koyu(0.55), [[nx, ny, 1.05]]); nokta(ctx, ak(0.5), [[nx - 0.3, ny - 0.3, 0.4]]); });
          if (i === (v ? 0 : 2)) {
            const bx = v ? 44 : 22, byy = y + h / 2;
            ctx.fillStyle = saydam(p.derz, 0.5); ctx.beginPath(); ctx.ellipse(bx, byy, 3, 2, 0, 0, TAU); ctx.fill();
            cizgi(ctx, saydam(p.derz, 0.4), 0.8, () => ctx.ellipse(bx, byy, 5, 3.4, 0, 0, TAU));
          }
        });
      }
    },
    /** Kum: yumuşak dalga izleri */
    kum(ctx, p, v) {
      const renk = v ? p.b : p.a, r = rng(v ? 12 : 48);
      ctx.fillStyle = lin(ctx, 0, 0, 64, 64, [[0, ton(renk, 0.06)], [1, ton(renk, -0.04)]]); ctx.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 4; i++) {
        const y = 9 + i * 15 + (v ? 6 : 0);
        cizgi(ctx, saydam(p.derz, 0.32), 1.5, () => { ctx.moveTo(-2, y); ctx.bezierCurveTo(16, y - 5, 30, y + 5, 46, y); ctx.bezierCurveTo(54, y - 2.5, 60, y - 1, 66, y); });
        cizgi(ctx, ak(0.4), 1.1, () => { ctx.moveTo(-2, y + 1.7); ctx.bezierCurveTo(16, y - 3.3, 30, y + 6.7, 46, y + 1.7); ctx.bezierCurveTo(54, y - 0.8, 60, y + 0.7, 66, y + 1.7); });
      }
      for (let i = 0; i < 40; i++) nokta(ctx, r() < 0.55 ? saydam(p.derz, 0.3) : ak(0.55), [[r() * 64, r() * 64, 0.4 + r() * 0.6]]);
      ctx.strokeStyle = saydam(p.derz, 0.16); ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, 63, 63);
    },
    /** Buz: cilalı, yansımalı levha */
    buz(ctx, p, v) {
      ctx.fillStyle = p.derz; ctx.fillRect(0, 0, 64, 64);
      const lev = levha(ctx, v ? p.b : p.a, 4, { ac: 0.35, golge: 0.22, isik: 0.75 });
      icinde(ctx, lev, () => {
        serit4(ctx, ak(0.42), [[v ? 30 : 8, 9, 26], [v ? 44 : 22, 5, 26]], 64);
        cizgi(ctx, ak(0.85), 1, () => {
          if (v) { ctx.moveTo(12, 40); ctx.lineTo(20, 45); ctx.lineTo(22, 54); ctx.moveTo(20, 45); ctx.lineTo(28, 43); }
          else { ctx.moveTo(48, 12); ctx.lineTo(42, 20); ctx.lineTo(45, 28); ctx.moveTo(42, 20); ctx.lineTo(35, 19); }
        });
        nokta(ctx, ak(0.7), [[6, 6, v ? 4 : 5], [58, 59, v ? 5 : 6], [57, 6, 3]]);
      });
    },
    /** Baklava desenli çelik güverte sacı */
    metal(ctx, p, v) {
      const renk = v ? p.b : p.a;
      ctx.fillStyle = p.derz; ctx.fillRect(0, 0, 64, 64);
      const lev = levha(ctx, renk, 3, { ac: 0.16, isik: 0.55 });
      icinde(ctx, lev, () => {
        for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 5; gx++) {
          ctx.save(); ctx.translate(8 + gx * 12, 8 + gy * 12); ctx.rotate((gx + gy + v) % 2 ? 0.6 : -0.6);
          ctx.fillStyle = koyu(0.3); ctx.beginPath(); ctx.ellipse(0.6, 0.7, 4, 1.3, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = ton(renk, 0.3); ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.3, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        serit4(ctx, ak(0.13), [[34, 16, 28]], 64);
      });
      [[5, 5], [59, 5], [5, 59], [59, 59]].forEach(([x, y]) => percin(ctx, x, y, ton(renk, 0.25), 1.7));
    },
  };

  // ================= ORTAK PARÇALAR =================
  function percin(ctx, x, y, renk, r = 2.6) {
    kutle(ctx, daire(x, y, r), { dolgu: rad(ctx, x - r * 0.4, y - r * 0.4, 0.2, x, y, r, [[0, ton(renk, 0.6)], [0.6, renk], [1, ton(renk, -0.35)]]), kontur: 1.3, golge: 0.3, isik: 0, yumusak: 1.2, kay: 0.7 });
  }
  const yosunlar = (ctx, renk, liste) => liste.forEach(([x, y, s]) => kutle(ctx, daire(x, y, s), { dolgu: renk, kontur: 0, golge: 0.35, isik: 0.45, yumusak: 1.6, kay: 0.9 }));

  /** Kabartma amblemler (üst yüzün ortasına) */
  const AMBLEM = {
    capa(c) {
      c.beginPath(); c.arc(0, -7.5, 2.6, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 8); c.moveTo(-5, -1.5); c.lineTo(5, -1.5); c.stroke();
      c.beginPath(); c.arc(0, 0.5, 8, Math.PI * 0.12, Math.PI * 0.88); c.stroke();
    },
    kurukafa(c) {
      c.beginPath(); c.arc(0, -2.5, 6.4, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(3.6, 5); c.lineTo(-3.6, 5); c.closePath(); c.stroke();
      c.beginPath(); c.arc(-2.6, -2.2, 1.3, 0, TAU); c.moveTo(3.9, -2.2); c.arc(2.6, -2.2, 1.3, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(-8, 5.5); c.lineTo(8, 10.5); c.moveTo(8, 5.5); c.lineTo(-8, 10.5); c.stroke();
    },
    yildiz(c) { CZ.yildiz(c, 0, 0.5, 5, 9, 4); c.stroke(); },
    civata(c) {
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 8, Math.sin(a) * 8); } c.closePath(); c.stroke();
      c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.stroke();
    },
    balik(c) {
      c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-2, -7, 5, 0); c.quadraticCurveTo(-2, 7, -9, 0); c.moveTo(5, 0); c.lineTo(10, -4.5); c.lineTo(10, 4.5); c.closePath(); c.stroke();
      c.beginPath(); c.arc(-4.5, -1, 0.7, 0, TAU); c.stroke();
    },
    kristal(c) { c.beginPath(); c.moveTo(0, -9); c.lineTo(6, -2); c.lineTo(3, 9); c.lineTo(-3, 9); c.lineTo(-6, -2); c.closePath(); c.moveTo(-6, -2); c.lineTo(6, -2); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); },
  };
  function amblem(ctx, ad, x, y, isikR, golgeR, altin) {
    if (!ad) return;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (altin) { ctx.strokeStyle = INK; ctx.lineWidth = 4.6; AMBLEM[ad](ctx); ctx.strokeStyle = '#F0B93E'; ctx.lineWidth = 2.4; AMBLEM[ad](ctx); }
    else {
      ctx.save(); ctx.translate(0.9, 1); ctx.strokeStyle = isikR; ctx.lineWidth = 2.5; AMBLEM[ad](ctx); ctx.restore();
      ctx.strokeStyle = golgeR; ctx.lineWidth = 2.5; AMBLEM[ad](ctx);
    }
    ctx.restore();
  }

  /** 2.5B blok iskeleti: ön yüz + hacimli üst yüz + konturlar. Dönüş: üst yüz yolu */
  function iskelet(ctx, o) {
    const { x = 0, y = 0, w = 64, h = 64, on = 19, r = 6, ustR, onR, ustCiz, onCiz } = o;
    const yOn = y + h - on;
    const tum = kutu2(x, y, w, h, r), ust = kutu2(x, y, w, h - on, r);
    ctx.fillStyle = lin(ctx, 0, yOn, 0, y + h, [[0, ton(onR, 0.04)], [1, ton(onR, -0.36)]]);
    ctx.fill(tum);
    icinde(ctx, tum, () => {
      if (onCiz) { ctx.save(); ctx.beginPath(); ctx.rect(x, yOn - 2, w, on + 2); ctx.clip(); onCiz(yOn); ctx.restore(); }
      ctx.fillStyle = lin(ctx, 0, yOn, 0, yOn + 6, [[0, koyu(0.42)], [1, koyu(0)]]); ctx.fillRect(x, yOn, w, 6); // üst yüzün gölgesi
      ctx.fillStyle = lin(ctx, 0, y + h - 5, 0, y + h, [[0, koyu(0)], [1, koyu(0.35)]]); ctx.fillRect(x, y + h - 5, w, 5); // zemin teması
    });
    kutle(ctx, ust, { dolgu: lin(ctx, x, y, x + w, yOn, [[0, ton(ustR, 0.22)], [0.5, ustR], [1, ton(ustR, -0.1)]]), kontur: 0, golge: 0.36, isik: 0.7, yumusak: 3, kay: 1.9 });
    if (ustCiz) icinde(ctx, ust, () => ustCiz(yOn));
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(kutu2(x + 1.2, y + 1.2, w - 2.4, h - 2.4, r));
    cizgi(ctx, INK, 1.7, () => { ctx.moveTo(x + 2, yOn); ctx.lineTo(x + w - 2, yOn); });
    return ust;
  }

  /** Bloğun üstüne yığılmış kar */
  function karOrtu(ctx) {
    const kar = egri([[1.5, 9], [4, 2.5], [18, 1.5], [34, 2.5], [50, 1.5], [60, 2.5], [62.5, 9], [61, 15], [55, 12], [48, 16.5], [40, 12], [31, 15.5], [22, 11.5], [13, 16], [6, 12.5]], true, 0.6);
    kutle(ctx, kar, { dolgu: lin(ctx, 0, 0, 0, 17, [[0, '#FFFFFF'], [1, '#DDF1FF']]), kontur: 1.8, golge: 0.25, isik: 0, yumusak: 2.4, kay: 1.6 });
  }

  // ================= DUVAR / SÜTUN =================
  const DUVAR = {
    /** Kesme taş blok (yosunlu / karlı / amblemli olabilir) */
    blok(ctx, p) {
      const ust = iskelet(ctx, {
        ustR: p.ust, onR: p.on, r: 5,
        ustCiz(yOn) {
          cizgi(ctx, koyu(0.32), 1.1, () => { ctx.moveTo(40, 4); ctx.lineTo(44, 12); ctx.lineTo(41, 17); ctx.lineTo(47, 24); ctx.moveTo(8, 30); ctx.lineTo(15, 33); ctx.lineTo(18, 40); });
          cizgi(ctx, ak(0.35), 0.8, () => { ctx.moveTo(41, 4.4); ctx.lineTo(45, 12.4); ctx.lineTo(42, 17.4); ctx.moveTo(9, 30.6); ctx.lineTo(16, 33.6); });
          ctx.fillStyle = saydam(p.on, 0.75); ctx.beginPath(); ctx.moveTo(64, yOn - 9); ctx.lineTo(57, yOn - 5); ctx.lineTo(55, yOn + 1); ctx.lineTo(64, yOn + 1); ctx.fill(); // kırık köşe
          if (p.yosun) yosunlar(ctx, p.yosun, [[7, 8, 5.4], [13, 6, 3.8], [6, 15, 3.4], [16, 11, 2.6], [58, 5, 3.2]]);
        },
        onCiz(yOn) {
          cizgi(ctx, koyu(0.5), 1.5, () => { ctx.moveTo(22, yOn); ctx.lineTo(22, 64); ctx.moveTo(45, yOn); ctx.lineTo(45, 64); });
          cizgi(ctx, ak(0.14), 1, () => { ctx.moveTo(23.2, yOn + 6); ctx.lineTo(23.2, 62); ctx.moveTo(46.2, yOn + 6); ctx.lineTo(46.2, 62); });
          if (p.yosun) nokta(ctx, saydam(p.yosun, 0.85), [[5, yOn + 1, 3.4], [10, yOn + 3, 2.2], [59, yOn + 2, 2.6]]);
        },
      });
      doku(ctx, ust, 7, 22, 0.1, [2, 2, 60, 44]);
      amblem(ctx, p.amblem, 32, 23, ak(0.5), ton(p.on, -0.2), p.altin);
      if (p.kar) karOrtu(ctx);
    },
    /** Perçinli çelik (amblemli sütun ya da ikaz şeritli kenar duvarı) */
    celik(ctx, p) {
      iskelet(ctx, {
        ustR: p.ust, onR: p.on, r: 7,
        ustCiz(yOn) {
          const pan = kutu2(9, 8, 46, yOn - 17, 5);
          kutle(ctx, pan, { dolgu: lin(ctx, 9, 8, 55, yOn - 9, [[0, ton(p.ust, -0.14)], [1, ton(p.ust, 0.1)]]), kontur: 1.4, ink: koyu(0.6), golge: 0, isik: 0 });
          CZ.icIsik(ctx, pan, koyu(0.4), 2.4, 1.6, 1.8); // içe gömük his
          amblem(ctx, p.amblem, 32, 22.5, ak(0.55), ton(p.on, -0.3));
          serit4(ctx, ak(0.2), [[40, 10, 20]], yOn);
          [[6, 6], [58, 6], [6, yOn - 6], [58, yOn - 6]].forEach(([x, y]) => percin(ctx, x, y, p.percin));
        },
        onCiz(yOn) {
          if (p.serit) { // ikaz şeridi
            for (let i = -1; i < 8; i++) { ctx.fillStyle = i % 2 ? p.serit : ton(p.ust, 0.05); ctx.beginPath(); ctx.moveTo(i * 10, 64); ctx.lineTo(i * 10 + 10, 64); ctx.lineTo(i * 10 + 18, yOn + 5); ctx.lineTo(i * 10 + 8, yOn + 5); ctx.closePath(); ctx.fill(); }
            ctx.fillStyle = koyu(0.2); ctx.fillRect(0, yOn + 5, 64, 14);
          } else {
            ctx.fillStyle = koyu(0.3); ctx.fillRect(0, yOn + 8, 64, 4);
            ctx.fillStyle = ak(0.16); ctx.fillRect(0, yOn + 6.6, 64, 1.4);
            percin(ctx, 8, yOn + 13.5, p.percin, 2); percin(ctx, 56, yOn + 13.5, p.percin, 2);
          }
        },
      });
    },
    /** Demir kuşaklı ahşap kiriş bloğu */
    ahsap(ctx, p) {
      const r = rng(23);
      iskelet(ctx, {
        ustR: p.ust, onR: p.on, r: 4,
        ustCiz(yOn) {
          for (let i = 0; i < 3; i++) {
            const y = i * (yOn / 3);
            ctx.fillStyle = saydam(ton(p.ust, (i - 1) * 0.1), 0.6); ctx.fillRect(0, y, 64, yOn / 3);
            cizgi(ctx, koyu(0.5), 1.4, () => { ctx.moveTo(0, y); ctx.lineTo(64, y); });
            cizgi(ctx, ak(0.3), 0.9, () => { ctx.moveTo(0, y + 1.3); ctx.lineTo(64, y + 1.3); });
            for (let j = 0; j < 3; j++) { const yy = y + 4 + j * 4 + r(); cizgi(ctx, saydam(p.on, 0.4), 0.8, () => { ctx.moveTo(0, yy); ctx.bezierCurveTo(20, yy + r() * 3 - 1.5, 44, yy + r() * 3 - 1.5, 64, yy); }); }
          }
          [9, 55].forEach((x) => { // demir kuşaklar
            kutle(ctx, kutu2(x - 5, -2, 10, yOn + 4, 0), { dolgu: lin(ctx, x - 5, 0, x + 5, 0, [[0, ton(p.demir, 0.35)], [1, ton(p.demir, -0.2)]]), kontur: 1.4, golge: 0.3, isik: 0.4, yumusak: 1.6, kay: 1 });
            [7, yOn / 2, yOn - 7].forEach((y) => percin(ctx, x, y, ton(p.demir, 0.45), 1.6));
          });
        },
        onCiz(yOn) {
          cizgi(ctx, koyu(0.5), 1.3, () => { ctx.moveTo(14, yOn + 9); ctx.lineTo(50, yOn + 9); });
          [[24, yOn + 5], [38, yOn + 14]].forEach(([x, y]) => cizgi(ctx, koyu(0.4), 0.9, () => ctx.ellipse(x, y, 3.5, 2.2, 0, 0, TAU)));
          [9, 55].forEach((x) => { ctx.fillStyle = ton(p.demir, -0.15); ctx.fillRect(x - 5, yOn, 10, 20); cizgi(ctx, INK, 1.3, () => { ctx.moveTo(x - 5, yOn); ctx.lineTo(x - 5, 64); ctx.moveTo(x + 5, yOn); ctx.lineTo(x + 5, 64); }); });
        },
      });
    },
    /** Kaba kaya bloğu (kırık yüzeyli, yosunlu / kristalli) */
    kaya(ctx, p) {
      const ust = iskelet(ctx, {
        ustR: p.ust, onR: p.on, r: 9,
        ustCiz(yOn) {
          [[[0, 0], [26, 0], [18, 17], [0, 22]], [[26, 0], [64, 0], [64, 14], [40, 20], [18, 17]], [[0, 22], [18, 17], [27, yOn], [0, yOn]], [[40, 20], [64, 14], [64, yOn], [44, yOn]]].forEach((pt, i) => {
            ctx.fillStyle = [ak(0.2), ak(0.06), koyu(0.07), koyu(0.16)][i];
            ctx.beginPath(); pt.forEach(([x, y], j) => ctx[j ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); ctx.fill();
          });
          cizgi(ctx, koyu(0.32), 1.1, () => { ctx.moveTo(26, 0); ctx.lineTo(18, 17); ctx.lineTo(0, 22); ctx.moveTo(18, 17); ctx.lineTo(40, 20); ctx.lineTo(64, 14); ctx.moveTo(18, 17); ctx.lineTo(27, yOn); ctx.moveTo(40, 20); ctx.lineTo(44, yOn); });
          cizgi(ctx, ak(0.3), 0.8, () => { ctx.moveTo(19, 18.2); ctx.lineTo(40, 21.2); ctx.lineTo(64, 15.2); });
          if (p.yosun) yosunlar(ctx, p.yosun, [[8, 7, 5], [14, 5, 3.4], [56, yOn - 6, 4], [50, yOn - 4, 2.6]]);
        },
        onCiz(yOn) {
          cizgi(ctx, koyu(0.45), 1.3, () => { ctx.moveTo(27, yOn); ctx.lineTo(24, 64); ctx.moveTo(44, yOn); ctx.lineTo(48, 64); });
          if (p.yosun) nokta(ctx, saydam(p.yosun, 0.8), [[57, yOn + 1.5, 3], [51, yOn + 1, 2]]);
        },
      });
      doku(ctx, ust, 3, 26, 0.12, [2, 2, 60, 44]);
      amblem(ctx, p.amblem, 32, 23, ak(0.55), ton(p.on, -0.25));
    },
    /** Buz bloğu (üstü karlı) */
    buz(ctx, p) {
      iskelet(ctx, {
        ustR: p.ust, onR: p.on, r: 6,
        ustCiz(yOn) {
          serit4(ctx, ak(0.4), [[14, 8, 18], [34, 5, 18]], yOn);
          cizgi(ctx, ak(0.9), 1, () => { ctx.moveTo(46, 22); ctx.lineTo(40, 28); ctx.lineTo(44, 36); ctx.moveTo(40, 28); ctx.lineTo(33, 30); });
        },
        onCiz(yOn) {
          ctx.fillStyle = ak(0.25); ctx.beginPath(); ctx.moveTo(10, yOn); ctx.lineTo(18, yOn); ctx.lineTo(13, 64); ctx.lineTo(5, 64); ctx.closePath(); ctx.fill();
          cizgi(ctx, ak(0.5), 1, () => { ctx.moveTo(40, yOn + 3); ctx.lineTo(44, yOn + 10); ctx.lineTo(41, 64); });
        },
      });
      karOrtu(ctx);
    },
  };

  // ================= KIRILIR BLOKLAR =================
  const KIRILIR = {
    sandik(ctx, p) {
      const acik = ton(p.ust, 0.2);
      iskelet(ctx, {
        x: 2, y: 1, w: 60, h: 61, on: 17, r: 4, ustR: p.ust, onR: p.on,
        ustCiz(yOn) {
          const r = rng(31), ic = kutu2(10, 9, 44, yOn - 17);
          for (let i = 0; i < 3; i++) { // iç tahtalar
            const x = 10 + i * 14.7;
            ctx.fillStyle = lin(ctx, x, 0, x + 14.7, 0, [[0, ton(p.ust, 0.02)], [1, ton(p.ust, -0.16)]]); ctx.fillRect(x, 9, 14.7, yOn - 17);
            for (let j = 0; j < 3; j++) { const xx = x + 3 + j * 4 + r(); cizgi(ctx, saydam(p.on, 0.45), 0.8, () => { ctx.moveTo(xx, 9); ctx.quadraticCurveTo(xx + r() * 3 - 1.5, 22, xx, yOn - 8); }); }
            cizgi(ctx, koyu(0.55), 1.2, () => { ctx.moveTo(x, 9); ctx.lineTo(x, yOn - 8); });
          }
          icinde(ctx, ic, () => { // çapraz kuşak
            const cap = yol((q) => { q.moveTo(6, yOn - 2); q.lineTo(14, yOn + 2); q.lineTo(58, 12); q.lineTo(50, 3); q.closePath(); });
            kutle(ctx, cap, { dolgu: lin(ctx, 10, yOn, 54, 9, [[0, p.ust], [1, acik]]), kontur: 1.6, golge: 0.34, isik: 0.5, yumusak: 1.6, kay: 1 });
          });
          CZ.icIsik(ctx, ic, koyu(0.5), 2.2, 1.6, 2); // çerçevenin içe gölgesi
          ctx.fillStyle = lin(ctx, 0, 0, 64, yOn, [[0, acik], [1, ton(p.ust, -0.04)]]);
          ctx.fill(yol((q) => { q.rect(2, 1, 60, yOn); q.rect(10, 9, 44, yOn - 17); }), 'evenodd');
          ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(10, 9, 44, yOn - 17);
          cizgi(ctx, koyu(0.5), 1.1, () => { ctx.moveTo(2, 9); ctx.lineTo(10, 9); ctx.moveTo(54, 9); ctx.lineTo(62, 9); ctx.moveTo(2, yOn - 8); ctx.lineTo(10, yOn - 8); ctx.moveTo(54, yOn - 8); ctx.lineTo(62, yOn - 8); });
          cizgi(ctx, ak(0.4), 1, () => { ctx.moveTo(15, 3.6); ctx.lineTo(49, 3.6); });
          [[2, 1, 1, 1], [62, 1, -1, 1], [2, yOn, 1, -1], [62, yOn, -1, -1]].forEach(([x, y, sx, sy]) => { // köşe demirleri
            const k = yol((q) => { q.moveTo(x, y); q.lineTo(x + sx * 12, y); q.lineTo(x + sx * 12, y + sy * 4.5); q.lineTo(x + sx * 4.5, y + sy * 4.5); q.lineTo(x + sx * 4.5, y + sy * 12); q.lineTo(x, y + sy * 12); q.closePath(); });
            kutle(ctx, k, { dolgu: lin(ctx, x, y, x + sx * 12, y + sy * 12, [[0, ton(p.demir, 0.3)], [1, ton(p.demir, -0.2)]]), kontur: 1.3, golge: 0.3, isik: 0.4, yumusak: 1.2, kay: 0.7 });
            nokta(ctx, ton(p.demir, 0.7), [[x + sx * 8.6, y + sy * 2.4, 0.9], [x + sx * 2.4, y + sy * 8.6, 0.9]]);
          });
        },
        onCiz(yOn) {
          cizgi(ctx, koyu(0.6), 1.3, () => { ctx.moveTo(10, yOn); ctx.lineTo(10, 62); ctx.moveTo(54, yOn); ctx.lineTo(54, 62); ctx.moveTo(25, yOn + 5); ctx.lineTo(25, 62); ctx.moveTo(40, yOn + 5); ctx.lineTo(40, 62); });
          nokta(ctx, ton(p.demir, 0.5), [[6, yOn + 10.5, 1.1], [58, yOn + 10.5, 1.1]]);
        },
      });
    },
    /** Fıçı (ahşap) ya da metal varil: üstten kapak + bombeli gövde */
    fici(ctx, p) {
      const govde = yol((q) => { q.moveTo(8, 17); q.bezierCurveTo(8, -1, 56, -1, 56, 17); q.lineTo(58, 44); q.bezierCurveTo(58, 66, 6, 66, 6, 44); q.closePath(); });
      kutle(ctx, govde, { dolgu: lin(ctx, 6, 0, 58, 0, [[0, ton(p.on, -0.2)], [0.3, ton(p.on, 0.25)], [0.6, p.on], [1, ton(p.on, -0.4)]]), kontur: 0, golge: 0.4, isik: 0.2, yumusak: 3.4, kay: 2 });
      icinde(ctx, govde, () => {
        if (!p.metal) [16, 25, 39, 48].forEach((x) => cizgi(ctx, koyu(0.42), 1.1, () => { ctx.moveTo(x, 20); ctx.quadraticCurveTo(x + (x - 32) * 0.08, 44, x, 64); }));
        [30, 50].forEach((y, i) => { // çemberler
          const c = yol((q) => { q.moveTo(0, y); q.quadraticCurveTo(32, y + 7, 64, y); q.lineTo(64, y + 5.5); q.quadraticCurveTo(32, y + 12.5, 0, y + 5.5); q.closePath(); });
          kutle(ctx, c, { dolgu: lin(ctx, 6, 0, 58, 0, [[0, ton(p.demir, -0.25)], [0.3, ton(p.demir, 0.5)], [1, ton(p.demir, -0.4)]]), kontur: 1.4, golge: 0.2, isik: 0, yumusak: 1.4, kay: 0.8 });
          if (!i) nokta(ctx, ton(p.demir, 0.75), [[14, y + 4.2, 0.9], [32, y + 6.4, 0.9], [50, y + 4.2, 0.9]]);
        });
        if (p.metal) { ctx.fillStyle = ak(0.2); ctx.fillRect(15, 20, 5, 44); }
        ctx.fillStyle = lin(ctx, 0, 24, 0, 31, [[0, koyu(0.4)], [1, koyu(0)]]); ctx.fillRect(0, 24, 64, 7); // kapağın gölgesi
      });
      const kapak = elips(32, 17, 24, 13.5);
      kutle(ctx, kapak, { dolgu: lin(ctx, 8, 4, 56, 30, [[0, ton(p.ust, 0.3)], [0.5, p.ust], [1, ton(p.ust, -0.12)]]), kontur: 0, golge: 0.3, isik: 0.6, yumusak: 2.6, kay: 1.6 });
      const ic = elips(32, 17.6, 19, 10);
      kutle(ctx, ic, { dolgu: lin(ctx, 13, 8, 51, 28, [[0, ton(p.ust, -0.14)], [1, ton(p.ust, 0.06)]]), kontur: 1.3, ink: koyu(0.65), golge: 0, isik: 0 });
      CZ.icIsik(ctx, ic, koyu(0.45), 2.2, 1.4, 1.8);
      icinde(ctx, ic, () => {
        if (p.metal) { kutle(ctx, daire(24, 15, 2.6), { dolgu: ton(p.demir, 0.2), kontur: 1.2, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 }); cizgi(ctx, koyu(0.3), 1, () => ctx.ellipse(32, 17.6, 12, 6, 0, 0, TAU)); }
        else { [23, 32, 41].forEach((x) => cizgi(ctx, koyu(0.45), 1, () => { ctx.moveTo(x, 6); ctx.lineTo(x, 30); })); kutle(ctx, daire(32, 18, 2.2), { dolgu: ton(p.on, -0.3), kontur: 1, golge: 0, isik: 0 }); }
      });
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(govde);
      cizgi(ctx, INK, 1.6, () => ctx.ellipse(32, 17, 24, 13.5, 0, 0.05, Math.PI - 0.05));
    },
    /** Kaya yığını */
    kaya(ctx, p) {
      const tas = (pts, renk, s) => {
        const k = egri(pts, true, 0.35);
        kutle(ctx, k, { dolgu: lin(ctx, 0, pts[0][1] - 12, 40, pts[0][1] + 34, [[0, ton(renk, 0.3)], [0.5, renk], [1, ton(renk, -0.4)]]), kontur: 2.2, golge: 0.5, isik: 0.55, yumusak: 3.4, kay: 2.2 });
        doku(ctx, k, s, 14, 0.14, [0, 0, 64, 64]);
        return k;
      };
      CZ.golge(ctx, 32, 58, 28, 5, 0.3);
      tas([[40, 16], [57, 22], [60, 40], [52, 55], [34, 52], [30, 30]], ton(p.ust, -0.12), 2);
      const ana = tas([[9, 26], [20, 9], [40, 7], [50, 20], [47, 44], [36, 59], [14, 58], [5, 44]], p.ust, 4);
      icinde(ctx, ana, () => {
        cizgi(ctx, koyu(0.4), 1.2, () => { ctx.moveTo(20, 9); ctx.lineTo(26, 24); ctx.lineTo(18, 38); ctx.moveTo(26, 24); ctx.lineTo(40, 28); ctx.lineTo(47, 44); });
        cizgi(ctx, ak(0.4), 0.8, () => { ctx.moveTo(27, 25.2); ctx.lineTo(40, 29.2); });
        if (p.demir) [[33, 16, 2.2], [14, 46, 1.8], [38, 46, 1.5]].forEach(([x, y, s]) => { ctx.fillStyle = p.demir; ctx.beginPath(); ctx.moveTo(x, y - s * 1.6); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 1.6); ctx.lineTo(x - s, y); ctx.fill(); });
      });
      tas([[44, 44], [56, 42], [61, 52], [55, 61], [43, 59]], ton(p.ust, 0.08), 6);
    },
    /** Buz küpü (içinde donmuş balık) */
    buz(ctx, p) {
      iskelet(ctx, {
        x: 3, y: 2, w: 58, h: 60, on: 17, r: 8, ustR: p.ust, onR: p.on,
        ustCiz(yOn) {
          ctx.save(); ctx.translate(31, 24); ctx.rotate(-0.3); ctx.globalAlpha = 0.75;
          const b = yol((q) => { q.moveTo(-11, 0); q.quadraticCurveTo(-3, -8, 6, 0); q.quadraticCurveTo(-3, 8, -11, 0); q.moveTo(6, 0); q.lineTo(12, -5); q.lineTo(12, 5); q.closePath(); });
          ctx.fillStyle = '#FF9A5A'; ctx.fill(b); ctx.strokeStyle = saydam('#1D4E7A', 0.7); ctx.lineWidth = 1.3; ctx.stroke(b);
          nokta(ctx, '#FFFFFF', [[-6, -1.2, 1.6]]); nokta(ctx, INK, [[-6.3, -1.2, 0.8]]);
          ctx.restore();
          serit4(ctx, ak(0.5), [[16, 9, 20], [36, 5, 20]], yOn);
          cizgi(ctx, ak(0.95), 1, () => { ctx.moveTo(48, 10); ctx.lineTo(44, 17); ctx.lineTo(50, 22); });
        },
        onCiz(yOn) { ctx.fillStyle = ak(0.3); ctx.beginPath(); ctx.moveTo(12, yOn); ctx.lineTo(21, yOn); ctx.lineTo(16, 64); ctx.lineTo(7, 64); ctx.closePath(); ctx.fill(); },
      });
    },
  };

  /** Uçuşan parça: tahta kıymığı ya da taş/buz kırığı */
  function parca(ctx, tur, x, y, rot, w, h, renk, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot);
    const k = tur === 'tahta'
      ? yol((q) => { q.moveTo(-w / 2, -h / 2); q.lineTo(w / 2 - 2, -h / 2); q.lineTo(w / 2, -h / 6); q.lineTo(w / 2 - 2.5, h / 2); q.lineTo(-w / 2 + 1.5, h / 2); q.lineTo(-w / 2 - 1, 0); q.closePath(); })
      : yol((q) => { q.moveTo(-w * 0.4, -h * 0.7); q.lineTo(w * 0.3, -h * 0.9); q.lineTo(w * 0.5, h * 0.2); q.lineTo(0, h * 0.9); q.lineTo(-w * 0.5, h * 0.3); q.closePath(); });
    kutle(ctx, k, { dolgu: lin(ctx, 0, -h, 0, h, [[0, ton(renk, 0.25)], [1, ton(renk, -0.2)]]), kontur: 1.8, golge: 0.35, isik: 0.45, yumusak: 1.4, kay: 0.9 });
    ctx.restore();
  }
  const PARCA_TURU = { sandik: 'tahta', fici: 'tahta', kaya: 'tas', buz: 'tas' };
  const TOZ = { buz: '#EAF8FF', kaya: '#D8D4CC' };

  /** 3 kırılma karesi (her malzemede ortak): parlayıp çatlar → parçalar saçılır → toz ve kıymık */
  function kirilma(ctx, t, k) {
    const p = t.kirilir, tur = PARCA_TURU[p.tur], tozR = TOZ[p.tur] || '#EAD9B8';
    if (k === 0) {
      const kat = CZ.katman((x) => { x.translate(-32, -32); KIRILIR[p.tur](x, p); });
      ctx.save(); ctx.translate(32, 33); ctx.scale(1.05, 1.05);
      CZ.katmanBas(ctx, CZ.boya(kat, '#FFF0B4', 0.42));
      ctx.restore();
      const cat = () => { ctx.beginPath(); ctx.moveTo(31, 22); ctx.lineTo(24, 12); ctx.lineTo(27, 5); ctx.moveTo(31, 22); ctx.lineTo(44, 27); ctx.lineTo(54, 24); ctx.moveTo(31, 22); ctx.lineTo(26, 34); ctx.lineTo(14, 39); ctx.moveTo(44, 27); ctx.lineTo(47, 38); };
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; cat(); ctx.stroke(); ctx.strokeStyle = '#FFF6C9'; ctx.lineWidth = 1; cat(); ctx.stroke();
      return;
    }
    const g = k === 1 ? 1 : 1.42, a = k === 1 ? 1 : 0.72;
    (k === 1 ? [[32, 34, 13, 0.75]] : [[18, 22, 9, 0.5], [46, 26, 10, 0.5], [30, 46, 11, 0.45], [50, 48, 7, 0.4]]).forEach(([x, y, r, al]) => CZ.duman(ctx, x, y, r, tozR, al));
    if (k === 1) {
      CZ.yildiz(ctx, 32, 32, 8, 17, 8, 0.2);
      CZ.dolgu(ctx, rad(ctx, 32, 32, 2, 32, 32, 17, [[0, '#FFFFFF'], [0.5, '#FFE27A'], [1, '#FF9A2E']]), 2);
    }
    [[-16, -15, -0.6, 19, 7], [15, -17, 0.5, 17, 6.5], [-19, 6, 1.2, 16, 6], [18, 8, -0.9, 18, 7], [-4, 19, 0.2, 15, 6], [4, -4, 2.1, 12, 5.5]].forEach(([dx, dy, rot, w, h], i) =>
      parca(ctx, tur, 32 + dx * g, 32 + dy * g, rot + (k - 1) * 0.7, w * (k === 1 ? 1 : 0.78) * (tur === 'tas' ? 0.7 : 1), h * (k === 1 ? 1 : 0.85) * (tur === 'tas' ? 1.2 : 1), i % 2 ? p.ust : i % 3 ? ton(p.ust, 0.14) : p.on, a));
    const r = rng(60 + k);
    for (let i = 0; i < 9; i++) {
      const an = r() * TAU, d = (12 + r() * 14) * g;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(32 + Math.cos(an) * d, 32 + Math.sin(an) * d); ctx.rotate(r() * 3);
      ctx.fillStyle = i % 3 === 0 ? ton(p.demir || p.on, 0.35) : ton(p.ust, 0.3); ctx.strokeStyle = INK; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.rect(-2, -1, 4, 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  // ================= ÇIKIŞ KAPISI =================
  function cikis(ctx, p, durum) {
    kutle(ctx, kutu2(4, 4, 56, 56, 11), { dolgu: lin(ctx, 4, 4, 60, 60, [[0, ton(p.metal, 0.3)], [1, ton(p.metal, -0.3)]]), golge: 0.4, isik: 0.5, yumusak: 2.6, kay: 1.6 });
    [[10.5, 10.5], [53.5, 10.5], [10.5, 53.5], [53.5, 53.5]].forEach(([x, y]) => percin(ctx, x, y, p.pirinc, 2.2));
    kutle(ctx, daire(32, 32, 21.5), { dolgu: lin(ctx, 12, 12, 52, 52, [[0, ton(p.pirinc, 0.45)], [0.5, p.pirinc], [1, ton(p.pirinc, -0.35)]]), kontur: 2.2, golge: 0.4, isik: 0.6, yumusak: 2.2, kay: 1.4 });
    const ic = daire(32, 32, 16.5);
    if (durum === 0) {
      kutle(ctx, ic, { dolgu: rad(ctx, 27, 26, 2, 32, 32, 17, [[0, ton(p.metal, 0.25)], [1, ton(p.metal, -0.38)]]), kontur: 2, golge: 0, isik: 0 });
      CZ.icIsik(ctx, ic, koyu(0.55), 3, 1.8, 2.2);
      ctx.save(); ctx.translate(32, 32);
      const dumen = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.stroke();
        for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 2.5, Math.sin(a) * 2.5); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke(); }
      };
      ctx.save(); ctx.translate(1, 1.4); dumen(koyu(0.4), 5); ctx.restore();
      dumen(INK, 5); dumen(p.pirinc, 2.6);
      cizgi(ctx, ton(p.pirinc, 0.6), 0.9, () => ctx.arc(0, 0, 9, Math.PI * 1.05, Math.PI * 1.6));
      kutle(ctx, daire(0, 0, 3.4), { dolgu: ton(p.pirinc, 0.3), kontur: 1.6, golge: 0.35, isik: 0.4, yumusak: 1, kay: 0.7 });
      ctx.restore();
    } else {
      const g = durum === 1 ? 0 : 1;
      kutle(ctx, ic, { dolgu: rad(ctx, 32, 32, 1, 32, 32, 17, [[0, '#FFFFFF'], [0.25 + g * 0.1, ton(p.isik, 0.55)], [0.7, p.isik], [1, ton(p.isik, -0.55)]]), kontur: 2, golge: 0, isik: 0 });
      CZ.icIsik(ctx, ic, koyu(0.5), 3, 1.6, 2);
      icinde(ctx, daire(32, 32, 15.5), () => {
        ctx.translate(32, 32); ctx.rotate(g * 0.8);
        ctx.strokeStyle = ak(0.6); ctx.lineWidth = 1.8;
        for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.arc(3, 0, 10.5, 0.2, 1.9); ctx.stroke(); }
      });
      const y = 32 - g * 1.6;
      const ok = yol((q) => { q.moveTo(32, y - 10); q.lineTo(41, y + 0.5); q.lineTo(35.6, y + 0.5); q.lineTo(35.6, y + 9); q.lineTo(28.4, y + 9); q.lineTo(28.4, y + 0.5); q.lineTo(23, y + 0.5); q.closePath(); });
      kutle(ctx, ok, { dolgu: lin(ctx, 0, 22, 0, 41, [[0, '#FFFFFF'], [1, ton(p.isik, 0.7)]]), kontur: 2, golge: 0.25, isik: 0, yumusak: 1.4, kay: 0.9 });
      CZ.isilti(ctx, g ? 47 : 17, g ? 17 : 15, 4.2); CZ.isilti(ctx, g ? 15 : 49, g ? 46 : 45, 3);
    }
  }

  // ================= SÜSLER =================
  /** Duvar süsleri bloğun üst yüzüne oturur: önce düşen gölgesi (g=true), sonra kendisi */
  const golgeli = (ctx, fn) => { ctx.save(); ctx.translate(1.8, 2.8); ctx.globalAlpha = 0.36; fn(true); ctx.restore(); fn(false); };
  const GOLGE = '#0A0E26';
  const SUS = {
    capa(ctx) {
      const ciz = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(32, 15, 5, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(32, 20); ctx.lineTo(32, 52); ctx.moveTo(22, 27); ctx.lineTo(42, 27); ctx.stroke();
        ctx.beginPath(); ctx.arc(32, 34, 18, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(50.5, 30); ctx.lineTo(49.5, 37.5); ctx.lineTo(43.5, 35); ctx.moveTo(13.5, 30); ctx.lineTo(14.5, 37.5); ctx.lineTo(20.5, 35); ctx.stroke();
      };
      golgeli(ctx, (g) => {
        if (g) return ciz(GOLGE, 8.6);
        ciz(INK, 8.6); ciz('#E9B13A', 4.6);
        ctx.save(); ctx.translate(1, 1.1); ciz('#B07A16', 1.5); ctx.restore();
        ctx.save(); ctx.translate(-1.1, -1.1); ciz('#FFE9A6', 1.2); ctx.restore();
      });
    },
    fener(ctx, t) {
      const alev = t.susler.fener || '#FFD25A';
      ctx.fillStyle = rad(ctx, 32, 34, 3, 32, 34, 31, [[0, saydam(alev, 0.8)], [1, saydam(alev, 0)]]); ctx.fillRect(0, 0, 64, 64);
      golgeli(ctx, (g) => {
        if (g) { ctx.fillStyle = GOLGE; ctx.fill(kutu2(20, 13, 24, 41, 3)); return; }
        cizgi(ctx, INK, 2.6, () => ctx.arc(32, 9.5, 5, Math.PI, 0));
        const metal = (x, y, w, h) => kutle(ctx, kutu2(x, y, w, h, 2.5), { dolgu: lin(ctx, x, y, x + w, y + h, [[0, '#9FB2C9'], [1, '#3A4E6A']]), kontur: 2.2, golge: 0.35, isik: 0.5, yumusak: 1.4, kay: 0.9 });
        kutle(ctx, kutu2(23, 20, 18, 26, 3), { dolgu: rad(ctx, 32, 33, 1, 32, 33, 15, [[0, '#FFFFFF'], [0.35, ton(alev, 0.45)], [1, alev]]), kontur: 2.2, golge: 0.2, isik: 0, yumusak: 2 });
        ctx.fillStyle = ton(alev, -0.3); ctx.beginPath(); ctx.moveTo(32, 26); ctx.quadraticCurveTo(37, 33, 32, 39); ctx.quadraticCurveTo(27, 33, 32, 26); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(32, 30); ctx.quadraticCurveTo(34.4, 34, 32, 37.5); ctx.quadraticCurveTo(29.6, 34, 32, 30); ctx.fill();
        cizgi(ctx, INK, 1.6, () => { ctx.moveTo(27.5, 20); ctx.lineTo(27.5, 46); ctx.moveTo(36.5, 20); ctx.lineTo(36.5, 46); });
        ctx.fillStyle = ak(0.5); ctx.fillRect(24.5, 22, 2, 21);
        metal(21, 13, 22, 7); metal(20, 46, 24, 8);
      });
    },
    simit(ctx) {
      const halka = yol((q) => { q.arc(32, 32, 23, 0, TAU); q.moveTo(42.5, 32); q.arc(32, 32, 10.5, 0, TAU, true); });
      golgeli(ctx, (g) => {
        if (g) { ctx.fillStyle = GOLGE; ctx.fill(halka, 'evenodd'); return; }
        ctx.fillStyle = rad(ctx, 25, 24, 3, 32, 32, 24, [[0, '#FFFFFF'], [0.7, '#F1EBDD'], [1, '#B9B19C']]); ctx.fill(halka, 'evenodd');
        for (let i = 0; i < 4; i++) {
          const a = Math.PI / 4 + (i * Math.PI) / 2;
          ctx.fillStyle = lin(ctx, 12, 12, 52, 52, [[0, '#FF6A52'], [1, '#B81F1A']]);
          ctx.beginPath(); ctx.arc(32, 32, 23, a - 0.36, a + 0.36); ctx.arc(32, 32, 10.5, a + 0.36, a - 0.36, true); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
        }
        ctx.save(); ctx.clip(halka, 'evenodd');
        cizgi(ctx, koyu(0.3), 5, () => ctx.arc(32, 32, 20.5, Math.PI * 0.05, Math.PI * 0.6));
        cizgi(ctx, koyu(0.25), 3, () => ctx.arc(32, 32, 11.5, Math.PI * 1.05, Math.PI * 1.6));
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(halka);
        cizgi(ctx, ak(0.75), 1.8, () => ctx.arc(32, 32, 18.5, Math.PI * 1.08, Math.PI * 1.42));
      });
    },
    kurukafa(ctx) {
      const kafa = yol((q) => { q.moveTo(17, 25); q.bezierCurveTo(17, 3, 47, 3, 47, 25); q.bezierCurveTo(47, 32, 43, 34, 41, 36); q.lineTo(41, 42); q.lineTo(23, 42); q.lineTo(23, 36); q.bezierCurveTo(21, 34, 17, 32, 17, 25); q.closePath(); });
      golgeli(ctx, (g) => {
        [0.5, -0.5].forEach((aci) => {
          ctx.save(); ctx.translate(32, 38); ctx.rotate(aci);
          CZ.serit(ctx, [[-21, 0], [21, 0]], 4.6, g ? GOLGE : '#EDE6D2', g ? { ink: GOLGE } : { isik: ak(0.8) });
          [[-21, -2.6], [-21, 2.6], [21, -2.6], [21, 2.6]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fillStyle = g ? GOLGE : '#EDE6D2'; ctx.fill(); ctx.strokeStyle = g ? GOLGE : INK; ctx.lineWidth = 2; ctx.stroke(); });
          ctx.restore();
        });
        if (g) { ctx.fillStyle = GOLGE; ctx.fill(kafa); return; }
        kutle(ctx, kafa, { dolgu: lin(ctx, 17, 6, 47, 42, [[0, '#FFFFFF'], [1, '#D9D0B8']]), golge: 0.4, isik: 0.3, yumusak: 3, kay: 1.8 });
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(25.5, 24, 4.4, 5, 0.15, 0, TAU); ctx.ellipse(38.5, 24, 4.4, 5, -0.15, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(32, 29); ctx.lineTo(34.2, 33.5); ctx.lineTo(29.8, 33.5); ctx.closePath(); ctx.fill();
        cizgi(ctx, INK, 1.5, () => { ctx.moveTo(27.5, 37); ctx.lineTo(27.5, 42); ctx.moveTo(32, 37); ctx.lineTo(32, 42); ctx.moveTo(36.5, 37); ctx.lineTo(36.5, 42); });
      });
    },
    // ---- zemin süsleri (zeminin üstüne basılır) ----
    kabuk(ctx) {
      ctx.save(); ctx.translate(44, 43); ctx.rotate(0.3);
      CZ.golge(ctx, 0.6, 2.6, 9, 4, 0.22);
      kutle(ctx, yol((q) => { q.moveTo(0, 5.5); q.bezierCurveTo(-11, 3, -9, -8.5, 0, -8); q.bezierCurveTo(9, -8.5, 11, 3, 0, 5.5); q.closePath(); }), { dolgu: lin(ctx, -8, -8, 8, 6, [[0, '#FFF1E0'], [1, '#F2A38B']]), kontur: 1.6, golge: 0.3, isik: 0.4, yumusak: 1.4, kay: 0.9 });
      [-5.5, -2.8, 0, 2.8, 5.5].forEach((x) => cizgi(ctx, saydam('#B8543E', 0.55), 0.9, () => { ctx.moveTo(0, 5); ctx.lineTo(x, -6.6 + Math.abs(x) * 0.35); }));
      ctx.restore();
      ctx.save(); ctx.translate(17, 16); ctx.rotate(-0.4);
      CZ.golge(ctx, 0.5, 1.8, 8.5, 5, 0.2);
      kutle(ctx, yol((q) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.6 : 8, a = (i * Math.PI) / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }), { dolgu: rad(ctx, -1.5, -1.5, 0.5, 0, 0, 8, [[0, '#FFD08A'], [1, '#F2823A']]), kontur: 1.6, golge: 0.3, isik: 0.4, yumusak: 1.2, kay: 0.8 });
      nokta(ctx, ak(0.75), [[0, -3.6, 0.65], [3.3, -1.1, 0.65], [-3.3, -1.1, 0.65], [2, 2.9, 0.65], [-2, 2.9, 0.65], [0, 0, 0.65]]);
      ctx.restore();
    },
    catlak(ctx) {
      const y = () => { ctx.beginPath(); ctx.moveTo(12, 14); ctx.lineTo(21, 20); ctx.lineTo(24, 30); ctx.lineTo(35, 35); ctx.lineTo(39, 46); ctx.lineTo(50, 51); ctx.moveTo(24, 30); ctx.lineTo(16, 37); ctx.moveTo(35, 35); ctx.lineTo(45, 30); };
      ctx.strokeStyle = ak(0.4); ctx.lineWidth = 1; ctx.save(); ctx.translate(0.9, 1); y(); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = koyu(0.42); ctx.lineWidth = 1.4; y(); ctx.stroke();
      [[47, 16, 3.2], [52, 20, 2], [14, 49, 2.6]].forEach(([x, yy, r]) => {
        CZ.golge(ctx, x + 0.5, yy + r * 0.7, r * 1.2, r * 0.5, 0.22);
        kutle(ctx, elips(x, yy, r, r * 0.78, 0.3), { dolgu: lin(ctx, x - r, yy - r, x + r, yy + r, [[0, '#E3E7EE'], [1, '#8794A6']]), kontur: 1.2, golge: 0.3, isik: 0.4, yumusak: 1, kay: 0.6 });
      });
    },
    ot(ctx) {
      [[18, 46, 1], [46, 18, 0.8]].forEach(([x, y, s]) => {
        CZ.golge(ctx, x, y + 1, 9 * s, 3 * s, 0.2);
        [[-6, -0.9, '#3F9A46'], [-2.5, -0.35, '#58B55A'], [1.5, 0.2, '#6FCB6A'], [5, 0.75, '#3F9A46']].forEach(([dx, a, renk]) => {
          const bx = x + dx * s, ux = bx + Math.sin(a) * 9 * s, uy = y - 13 * s * Math.cos(a * 0.6);
          kutle(ctx, yol((q) => { q.moveTo(bx - 1.6 * s, y); q.quadraticCurveTo(bx + Math.sin(a) * 4 * s, y - 8 * s, ux, uy); q.quadraticCurveTo(bx + Math.sin(a) * 3 * s + 2 * s, y - 6 * s, bx + 1.8 * s, y); q.closePath(); }), { dolgu: renk, kontur: 1.3, golge: 0.25, isik: 0.3, yumusak: 1, kay: 0.6 });
        });
      });
    },
    su(ctx) {
      const b = egri([[14, 30], [22, 20], [36, 22], [48, 18], [54, 30], [46, 42], [30, 46], [18, 42]], true, 0.6);
      ctx.fillStyle = 'rgba(40,90,150,0.3)'; ctx.fill(b);
      CZ.icIsik(ctx, b, 'rgba(10,30,70,0.5)', 2.4, 1, 1.4);
      ctx.strokeStyle = ak(0.45); ctx.lineWidth = 1; ctx.stroke(b);
      CZ.parlak(ctx, 26, 27, 6, 1.8, -0.2, 0.6); CZ.parlak(ctx, 42, 36, 3.4, 1.1, -0.2, 0.5);
    },
    kar(ctx) {
      [[20, 44, 13, 7], [44, 20, 10, 5.5]].forEach(([x, y, rx, ry]) => {
        const k = egri([[x - rx, y], [x - rx * 0.5, y - ry], [x + rx * 0.3, y - ry * 0.8], [x + rx, y - ry * 0.1], [x + rx * 0.6, y + ry], [x - rx * 0.4, y + ry * 0.9]], true, 0.6);
        kutle(ctx, k, { dolgu: '#FFFFFF', kontur: 0, golge: 0.22, isik: 0, yumusak: 2.4, kay: 1.6 });
        ctx.strokeStyle = saydam('#5A9CC8', 0.5); ctx.lineWidth = 1; ctx.stroke(k);
      });
      CZ.isilti(ctx, 22, 41, 2.6); CZ.isilti(ctx, 46, 18, 2);
    },
    isilti(ctx) { CZ.isilti(ctx, 18, 20, 6); CZ.isilti(ctx, 44, 42, 4); CZ.isilti(ctx, 46, 14, 2.6); },
    para(ctx) {
      [[20, 44, 6], [42, 22, 5]].forEach(([x, y, r]) => {
        CZ.golge(ctx, x + 0.5, y + r * 0.8, r * 1.1, r * 0.4, 0.22);
        kutle(ctx, daire(x, y, r), { dolgu: rad(ctx, x - 2, y - 2, 0.5, x, y, r, [[0, '#FFF6C0'], [0.6, '#F6C84A'], [1, '#B8860B']]), kontur: 1.5, golge: 0.3, isik: 0.4, yumusak: 1.2, kay: 0.8 });
        cizgi(ctx, saydam('#8A6208', 0.7), 1, () => ctx.arc(x, y, r * 0.55, 0, TAU));
      });
    },
  };

  /** Sahne çizimleri için: bir temanın kırılır bloğunu (sandık/fıçı/...) 64 birimlik kutuya çizer */
  CZ.kirilirCiz = (ctx, temaId) => { const p = CZ.TEMALAR[temaId].kirilir; KIRILIR[p.tur](ctx, p); };
  CZ.susCiz = (ctx, ad, temaId = 'world_1') => SUS[ad](ctx, CZ.TEMALAR[temaId]);

  CZ.karoSayfasi = (id) => {
    const t = CZ.TEMALAR[id];
    const ctx = CZ.sayfa(`tile_${id}`, 8, 2);
    CZ.hucre(ctx, 0, 0, (c) => ZEMIN[t.zemin.tur](c, t.zemin, 0));
    CZ.hucre(ctx, 1, 0, (c) => ZEMIN[t.zemin.tur](c, t.zemin, 1));
    CZ.hucre(ctx, 2, 0, (c) => DUVAR[t.duvar.tur](c, t.duvar));
    CZ.hucre(ctx, 3, 0, (c) => DUVAR[t.sutun.tur](c, t.sutun));
    CZ.hucre(ctx, 4, 0, (c) => KIRILIR[t.kirilir.tur](c, t.kirilir));
    for (let i = 0; i < 3; i++) CZ.hucre(ctx, 5 + i, 0, (c) => kirilma(c, t, i));
    for (let i = 0; i < 3; i++) CZ.hucre(ctx, i, 1, (c) => cikis(c, t.cikis, i));
    t.susler.duvar.forEach((s, i) => CZ.hucre(ctx, 3 + i, 1, (c) => SUS[s](c, t)));
    t.susler.zemin.forEach((s, i) => CZ.hucre(ctx, 6 + i, 1, (c) => SUS[s](c, t)));
  };
})();
