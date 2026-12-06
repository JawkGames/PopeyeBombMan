/* Popeye — parametrik iskelet. Tek çizici (popeye) poz verisiyle tüm kareleri üretir.
   Hücre merkezli: zemin y=+25. KARELER listesi atlas adlarını ve pozları tutar; yeni kare = listeye satır.
   Çıktılar: popeye_sheet (10 sütun, 128 px hücre) + atlas JSON, popeye_expressions (6 portre). */
(() => {
  const { INK, lin, rad, ton, saydam, kutle, icinde, kutu2, daire, elips, yol, egri, serit, goz, parlak, TAU } = CZ;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  const R = { ten: '#F6BE93', tenA: '#FFE1C2', tenK: '#C98557', lacivert: '#22335F', lacA: '#3C5494', lacK: '#111A36', kirmizi: '#E23B2E', pantolon: '#2F62C0', panK: '#1B3C82', ayakkabi: '#6A4630', altin: '#F2C14E', pipo: '#8A5A32' };
  const tenDolgu = (ctx, x, y, r) => rad(ctx, x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.2, [[0, R.tenA], [0.55, R.ten], [1, R.tenK]]);
  const hacim = { golge: 0.45, isik: 0.4, yumusak: 3.4, kay: 2 };

  /** Birleşik siluet: önce hepsinin kalın konturu, sonra dolguları (iç konturlar gizlenir) */
  function birlesik(ctx, parcalar) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    parcalar.forEach(([p]) => ctx.stroke(p));
    parcalar.forEach(([p, o]) => kutle(ctx, p, { ...hacim, ...o, kontur: 0 }));
  }

  // ================= KAFA =================
  /** (0,0) kafa merkezi. o: { gorunum: 'on'|'arka'|'yan', ifade, pipo, duman, sapkaDy } — yan görünüm sola bakar */
  /** Şeffaf sabun baloncuğu */
  function baloncuk(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.15)'); g.addColorStop(0.75, 'rgba(170,225,255,0.35)'); g.addColorStop(1, 'rgba(200,170,255,0.7)');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(0.6, r * 0.28); ctx.strokeStyle = 'rgba(70,120,190,0.85)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.restore();
  }
  function kafa(ctx, o) {
    const { gorunum = 'on', ifade = 'normal', pipo = true, sapkaDy = 0 } = o;
    const yan = gorunum === 'yan', arka = gorunum === 'arka';
    // kulaklar
    (yan ? [[11.6, 1.5]] : [[-12.4, 1.5], [12.4, 1.5]]).forEach(([x, y]) => { kutle(ctx, elips(x, y, 3.2, 4), { dolgu: tenDolgu(ctx, x, y, 4), kontur: 2.2, ...hacim, yumusak: 1.6, kay: 1 }); if (!arka) cizgi(ctx, saydam(R.tenK, 0.9), 1, () => ctx.arc(x, y, 1.6, 0.4, 2.6)); });
    // kafa + iri çene
    const kf = egri([[-12, -3], [-10.5, -10.5], [0, -13], [10.5, -10.5], [12, -3], [12.8, 4.5], [8.5, 11], [0, 13.2], [-8.5, 11], [-12.8, 4.5]], true, 0.55);
    if (yan) birlesik(ctx, [[elips(-7.5, 8.4, 7.2, 5.4), { dolgu: tenDolgu(ctx, -7.5, 8.4, 7.5) }], [kf, { dolgu: tenDolgu(ctx, 0, 0, 14) }]]);
    else kutle(ctx, kf, { dolgu: tenDolgu(ctx, 0, 0, 14), kontur: 2.5, ...hacim, yumusak: 4.5, kay: 2.6 });
    if (arka) { icinde(ctx, kf, () => { ctx.fillStyle = saydam(R.tenK, 0.35); ctx.fillRect(-14, 7, 28, 8); cizgi(ctx, saydam(R.tenK, 0.8), 1.2, () => { ctx.moveTo(-4, 9.5); ctx.quadraticCurveTo(0, 11, 4, 9.5); }); cizgi(ctx, saydam('#5A3A22', 0.75), 1.1, () => { [-6, -3, 0, 3, 6].forEach((x) => { ctx.moveTo(x, -3.5); ctx.lineTo(x + 0.6, -0.5 + Math.abs(x) * 0.15); }); }); }); sapka(ctx, o, sapkaDy); return; }

    const fx = yan ? -3.6 : 0;
    const kas = (x, y, aci, w = 4.2) => { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); cizgi(ctx, INK, 2.3, () => { ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -1.6, w, 0); }); ctx.restore(); };
    const kisik = (x, y) => { cizgi(ctx, INK, 2.2, () => { ctx.moveTo(x - 3.2, y - 0.4); ctx.quadraticCurveTo(x, y + 2.4, x + 3.2, y - 0.4); }); cizgi(ctx, INK, 1.2, () => { ctx.moveTo(x - 3.2, y - 0.4); ctx.lineTo(x - 4.6, y - 1.6); }); };
    const acik = (x, y, r, bak, ek) => goz(ctx, x, y, r, bak, ek);
    const gL = [fx - 5.2, -2.4], gR = [fx + 4.8, -2.6];
    const bak = yan ? [-0.7, 0.1] : [-0.15, 0.25];
    // gözler ve kaşlar (ifadeye göre)
    if (ifade === 'aci') {
      [gL, gR].forEach(([x, y], i) => { cizgi(ctx, INK, 2.2, () => { ctx.moveTo(x - 2.8, y - 2.4); ctx.lineTo(x + 2.8, y + 2.4); ctx.moveTo(x + 2.8, y - 2.4); ctx.lineTo(x - 2.8, y + 2.4); }); });
    } else if (ifade === 'saskin') {
      acik(gR[0], gR[1], 4, bak, { bebek: 0.36 }); acik(gL[0], gL[1], 4, bak, { bebek: 0.36 });
      kas(gL[0], gL[1] - 6.6, -0.15); kas(gR[0], gR[1] - 6.6, 0.15);
    } else if (ifade === 'gulen') {
      [gL, gR].forEach(([x, y], i) => { cizgi(ctx, INK, 2.3, () => { ctx.moveTo(x - 3.2, y + 1); ctx.quadraticCurveTo(x, y - 3, x + 3.2, y + 1); }); });
    } else {
      const guclu = ifade === 'guclu';
      {
        if (ifade === 'goz_kirp' || !guclu) kisik(gL[0], gL[1]); else acik(gL[0], gL[1], 3.3, bak, { kapak: { aci: 0.4, renk: R.ten } });
        acik(gR[0], gR[1], 3.4, bak, guclu ? { kapak: { aci: -0.4, renk: R.ten } } : {});
        kas(gL[0], gL[1] - 4.6, guclu ? 0.45 : 0.25); kas(gR[0], gR[1] - 5.6, guclu ? -0.45 : -0.1);
      }
    }
    // yanaklar + burun
    nokta(ctx, saydam('#FF8A6A', 0.3), yan ? [[6, 4.5, 3]] : [[-8.5, 4.5, 3], [8.5, 4.5, 3]]);
    const bx = yan ? -5.2 : 0.4, by = 1.8;
    kutle(ctx, elips(bx, by, 3.7, 3.2), { dolgu: rad(ctx, bx - 1.2, by - 1.2, 0.4, bx, by, 3.8, [[0, '#FFD2B8'], [1, '#EE9A78']]), kontur: 1.8, golge: 0.35, isik: 0.3, yumusak: 1.4, kay: 0.9 });
    nokta(ctx, ak(0.75), [[bx - 1.2, by - 1.3, 0.9]]);
    // ağız
    const ax = yan ? -5.4 : -0.8, ay = 7.4;
    if (ifade === 'saskin') kutle(ctx, elips(ax, ay + 0.6, 2.6, 3.1), { dolgu: '#5A0A1E', kontur: 1.8, golge: 0, isik: 0 });
    else if (ifade === 'aci') { const d = kutu2(ax - 4.6, ay - 1.4, 9.2, 4.4, 1.6); kutle(ctx, d, { dolgu: '#FFFFFF', kontur: 1.8, golge: 0, isik: 0 }); cizgi(ctx, INK, 1, () => { [-2.3, 0, 2.3].forEach((dx) => { ctx.moveTo(ax + dx, ay - 1.4); ctx.lineTo(ax + dx, ay + 3); }); ctx.moveTo(ax - 4.6, ay + 0.8); ctx.lineTo(ax + 4.6, ay + 0.8); }); }
    else if (ifade === 'gulen' || ifade === 'guclu') {
      const g = yol((q) => { q.moveTo(ax - 5, ay - 1); q.quadraticCurveTo(ax, ay + 0.6, ax + 5, ay - 1.4); q.quadraticCurveTo(ax + 3.4, ay + 5, ax - 0.5, ay + 4.6); q.quadraticCurveTo(ax - 4, ay + 4, ax - 5, ay - 1); q.closePath(); });
      kutle(ctx, g, { dolgu: '#5A0A1E', kontur: 1.8, golge: 0, isik: 0 });
      icinde(ctx, g, () => { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ax - 6, ay - 2, 12, 2.9); ctx.fillStyle = '#FF7A8A'; ctx.beginPath(); ctx.ellipse(ax, ay + 5, 3, 1.8, 0, 0, TAU); ctx.fill(); });
    } else cizgi(ctx, INK, 2, () => { ctx.moveTo(ax - 4.8, ay - 0.8); ctx.quadraticCurveTo(ax - 0.5, ay + 2.4, ax + 4.4, ay + 0.2); });
    cizgi(ctx, saydam(R.tenK, 0.95), 1.3, () => { const cx = yan ? -6.5 : 0; ctx.moveTo(cx - 1.6, 11); ctx.quadraticCurveTo(cx, 12, cx + 1.6, 11); }); // çene çukuru
    // pipo
    if (pipo && ifade !== 'aci') {
      const s = yan ? -1 : 1, px = yan ? ax - 4.4 : ax + 4.6, py = ay + 0.6;
      serit(ctx, [[px, py], [px + s * 7.5, py + 1.8]], 1.9, '#3A2616', { kontur: 1.1 });
      const kx = px + s * 9.6, ky = py - 1.6;
      kutle(ctx, kutu2(kx - 2.9, ky - 3, 5.8, 6.4, 1.6), { dolgu: lin(ctx, kx - 3, 0, kx + 3, 0, [[0, ton(R.pipo, 0.3)], [1, ton(R.pipo, -0.3)]]), kontur: 1.7, golge: 0.35, isik: 0.3, yumusak: 1, kay: 0.6 });
      ctx.fillStyle = '#2A1808'; ctx.beginPath(); ctx.ellipse(kx, ky - 2.9, 2.2, 0.9, 0, 0, TAU); ctx.fill();
      if (o.duman) [[kx + s * 1.5, ky - 7, 2.4], [kx + s * 3.8, ky - 11.5, 1.8]].forEach(([x, y, r]) => baloncuk(ctx, x, y, r)); // pipodan sabun baloncuğu
    }
    sapka(ctx, o, sapkaDy);
  }

  /** Beyaz denizci kasketi: lacivert bant + altın çapa rozeti */
  function sapka(ctx, o, dy = 0) {
    const yan = o.gorunum === 'yan', arka = o.gorunum === 'arka', kx = yan ? 1 : 0;
    ctx.save(); ctx.translate(kx, dy);
    const tepe = yol((q) => { q.moveTo(-13.2, -8.5); q.bezierCurveTo(-17.5, -18.5, -8, -21, 0.5, -21); q.bezierCurveTo(9, -21, 17.5, -18.5, 13.2, -8.5); q.quadraticCurveTo(0, -12, -13.2, -8.5); q.closePath(); });
    kutle(ctx, tepe, { dolgu: lin(ctx, -10, -24, 8, -8, [[0, '#FFFFFF'], [0.6, '#F1F5FB'], [1, '#C4D2E6']]), kontur: 2.5, golge: 0.3, isik: 0, yumusak: 4, kay: 2.6 });
    icinde(ctx, tepe, () => { cizgi(ctx, saydam('#8FA5C4', 0.6), 1.1, () => { ctx.moveTo(-9.5, -18.5); ctx.quadraticCurveTo(-11.5, -14, -10.5, -11); ctx.moveTo(10, -18); ctx.quadraticCurveTo(11.5, -14, 10.5, -11); }); parlak(ctx, -5, -17, 5, 1.8, -0.25, 0.9); });
    const bant = yol((q) => { q.moveTo(-13.4, -9.6); q.quadraticCurveTo(0, -13.4, 13.4, -9.6); q.lineTo(12.9, -5.2); q.quadraticCurveTo(0, -9.2, -12.9, -5.2); q.closePath(); });
    kutle(ctx, bant, { dolgu: lin(ctx, 0, -13, 0, -5, [[0, R.lacA], [1, R.lacK]]), kontur: 2.2, golge: 0.3, isik: 0.3, yumusak: 1.4, kay: 0.9 });
    if (!arka) { // rozet
      const rx = yan ? -4.6 : 0, ry = yan ? -9.3 : -9.6;
      kutle(ctx, daire(rx, ry, 3), { dolgu: rad(ctx, rx - 1, ry - 1, 0.3, rx, ry, 3.2, [[0, '#FFF2B8'], [0.6, R.altin], [1, '#9A6A14']]), kontur: 1.5, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 });
      cizgi(ctx, '#7A5208', 0.9, () => { ctx.moveTo(rx, ry - 1.8); ctx.lineTo(rx, ry + 1.8); ctx.moveTo(rx - 1.4, ry - 0.6); ctx.lineTo(rx + 1.4, ry - 0.6); ctx.arc(rx, ry + 0.2, 1.7, 0.3, Math.PI - 0.3); });
    }
    ctx.restore();
  }

  // ================= GÖVDE =================
  /** Kol: omuz → (bükük dirsek) → yumruk. Ön kol Popeye usulü kalın; dövmeli. */
  function kol(ctx, omuz, el, o = {}) {
    const dx = el[0] - omuz[0], dy = el[1] - omuz[1], L = Math.hypot(dx, dy) || 1, b = (o.buk ?? 2.4) * (o.yon || 1);
    const dirsek = [omuz[0] + dx * 0.42 - (dy / L) * b, omuz[1] + dy * 0.42 + (dx / L) * b];
    serit(ctx, [omuz, dirsek], 4.6, R.lacivert, { kontur: 1.7, isik: saydam(R.lacA, 0.9) });
    const g = o.guc || 1, onKol = [dirsek, [el[0] - dx * 0.08, el[1] - dy * 0.08]];
    serit(ctx, onKol, 6.4 * g, R.ten, { kontur: 1.8, golge: saydam(R.tenK, 0.9), isik: saydam(R.tenA, 0.95) });
    if (o.dovme !== false) { const mx = (dirsek[0] + el[0]) / 2, my = (dirsek[1] + el[1]) / 2; cizgi(ctx, saydam('#2A3F7A', 0.85), 0.9, () => { ctx.moveTo(mx, my - 1.8); ctx.lineTo(mx, my + 1.8); ctx.moveTo(mx - 1.3, my - 0.7); ctx.lineTo(mx + 1.3, my - 0.7); ctx.arc(mx, my + 0.3, 1.7, 0.3, Math.PI - 0.3); }); }
    kutle(ctx, daire(el[0], el[1], 4.4 * (g > 1 ? 1.1 : 1)), { dolgu: tenDolgu(ctx, el[0], el[1], 4.6), kontur: 2.2, ...hacim, yumusak: 1.8, kay: 1.1 });
    if (o.basparmak) kutle(ctx, elips(el[0] + o.basparmak * 1.5, el[1] - 5, 1.9, 3.2), { dolgu: R.ten, kontur: 1.8, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 });
    else cizgi(ctx, saydam(R.tenK, 0.9), 1, () => { ctx.moveTo(el[0] - 2, el[1] + 0.8); ctx.lineTo(el[0] + 2, el[1] + 0.8); });
  }

  function bacak(ctx, x, yKalca, ayak, yanYon) {
    const ax = x + ayak[0], ay = 23.2 + ayak[1];
    serit(ctx, [[x, yKalca], [ax, ay - 2.5]], 6, R.pantolon, { kontur: 1.8, golge: saydam(R.panK, 0.9), isik: saydam('#6C96E8', 0.8) });
    const sx = ax + (yanYon ? yanYon * 1.8 : Math.sign(x) * 0.8);
    kutle(ctx, elips(sx, ay, 5.6, 3.1), { dolgu: lin(ctx, 0, ay - 3, 0, ay + 3, [[0, ton(R.ayakkabi, 0.3)], [1, ton(R.ayakkabi, -0.45)]]), kontur: 2, golge: 0.35, isik: 0.35, yumusak: 1.4, kay: 0.9 });
  }

  /** Tüm karakter. p: { yon, bob, egim, kafaDy, kafaRot, ifade, kolL, kolR, ayakL, ayakR, guc, pipo, duman, sapkaDy, basparmak, arka(ctx), on(ctx), elde(ctx,el) } */
  function popeye(ctx, p) {
    const yon = p.yon || 'down', yan = yon === 'left' ? -1 : yon === 'right' ? 1 : 0, arka = yon === 'up';
    const bob = p.bob || 0, aL = p.ayakL || [0, 0], aR = p.ayakR || [0, 0], guc = p.guc || 1;
    ctx.save(); ctx.translate(0, 25); ctx.scale(0.93, 0.93); ctx.translate(0, -25);
    if (p.arka) p.arka(ctx);
    ctx.save();
    if (yan > 0) ctx.scale(-1, 1); // yan görünüm sola bakar; sağ için aynalanır
    if (p.egim) { ctx.translate(0, 22); ctx.rotate(p.egim); ctx.translate(0, -22); }
    const govdeY = 3 + bob;
    if (yan) {
      const kL = p.kolL || [5, 14], kR = p.kolR || [-5, 14];
      kol(ctx, [2.5, govdeY + 3], [kL[0], kL[1] + bob], { yon: -1, dovme: false, guc }); // uzak kol
      bacak(ctx, 2, 15 + bob, aL, -1); bacak(ctx, -2, 15 + bob, aR, -1);
      const g = yol((q) => { q.moveTo(-6.5, govdeY); q.quadraticCurveTo(-8.5, govdeY + 7, -7, govdeY + 13.5); q.lineTo(7, govdeY + 13.5); q.quadraticCurveTo(8.5, govdeY + 7, 6.5, govdeY); q.closePath(); });
      kutle(ctx, g, { dolgu: lin(ctx, -8, 0, 8, 0, [[0, R.lacA], [0.5, R.lacivert], [1, R.lacK]]), kontur: 2.4, ...hacim });
      icinde(ctx, g, () => { ctx.fillStyle = R.pantolon; ctx.fillRect(-10, govdeY + 11, 20, 4); cizgi(ctx, INK, 1.2, () => { ctx.moveTo(-10, govdeY + 11); ctx.lineTo(10, govdeY + 11); }); nokta(ctx, R.altin, [[-4.6, govdeY + 5.5, 1.1], [-4.8, govdeY + 9, 1.1]]); });
      kutle(ctx, yol((q) => { q.moveTo(-7, govdeY - 0.5); q.lineTo(2, govdeY - 0.5); q.lineTo(-3.4, govdeY + 4.6); q.closePath(); }), { dolgu: R.kirmizi, kontur: 1.6, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 });
      ctx.save(); ctx.translate(0, -9 + bob + (p.kafaDy || 0)); ctx.rotate(p.kafaRot || 0); kafa(ctx, { gorunum: 'yan', ifade: p.ifade, pipo: p.pipo !== false, duman: p.duman, sapkaDy: p.sapkaDy }); ctx.restore();
      kol(ctx, [-2, govdeY + 3], [kR[0], kR[1] + bob], { yon: 1, guc }); // yakın kol
      if (p.elde) p.elde(ctx, [kR[0], kR[1] + bob]);
      ctx.restore();
      if (p.on) p.on(ctx);
      ctx.restore();
      return;
    }
    const kL = p.kolL || [-15, 14], kR = p.kolR || [15, 14];
    bacak(ctx, -4.4, 15 + bob, aL); bacak(ctx, 4.4, 15 + bob, aR);
    const kollar = () => { kol(ctx, [-9, govdeY + 2.5], [kL[0], kL[1] + bob], { yon: 1, guc, basparmak: p.basparmak && p.basparmak < 0 ? -1 : 0 }); kol(ctx, [9, govdeY + 2.5], [kR[0], kR[1] + bob], { yon: -1, guc, basparmak: p.basparmak && p.basparmak > 0 ? 1 : 0 }); };
    const yukarda = kL[1] < 2 || kR[1] < 2;
    if (!yukarda || arka) kollar();
    const g = yol((q) => { q.moveTo(-9.8, govdeY); q.quadraticCurveTo(-11.5, govdeY + 7, -9.2, govdeY + 13.5); q.lineTo(9.2, govdeY + 13.5); q.quadraticCurveTo(11.5, govdeY + 7, 9.8, govdeY); q.closePath(); });
    kutle(ctx, g, { dolgu: lin(ctx, -11, 0, 11, 0, [[0, R.lacA], [0.45, R.lacivert], [1, R.lacK]]), kontur: 2.4, ...hacim });
    icinde(ctx, g, () => {
      ctx.fillStyle = R.pantolon; ctx.fillRect(-12, govdeY + 11, 24, 4); cizgi(ctx, INK, 1.2, () => { ctx.moveTo(-12, govdeY + 11); ctx.lineTo(12, govdeY + 11); });
      if (arka) { // bahriyeli yakası
        const yk = kutu2(-8, govdeY - 2, 16, 8.5, 1.5); kutle(ctx, yk, { dolgu: R.lacA, kontur: 1.4, golge: 0.3, isik: 0.3, yumusak: 1.2, kay: 0.8 });
        cizgi(ctx, ak(0.9), 0.9, () => { ctx.moveTo(-6.4, govdeY); ctx.lineTo(-6.4, govdeY + 4.8); ctx.lineTo(6.4, govdeY + 4.8); ctx.lineTo(6.4, govdeY); });
      } else nokta(ctx, R.altin, [[0, govdeY + 6.6, 1.2], [0, govdeY + 9.8, 1.2]]);
    });
    if (!arka) { // kırmızı fular
      kutle(ctx, yol((q) => { q.moveTo(-8.5, govdeY - 0.6); q.lineTo(8.5, govdeY - 0.6); q.lineTo(0, govdeY + 5.6); q.closePath(); }), { dolgu: lin(ctx, 0, govdeY, 0, govdeY + 6, [[0, ton(R.kirmizi, 0.2)], [1, ton(R.kirmizi, -0.25)]]), kontur: 1.7, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 });
      kutle(ctx, daire(0, govdeY + 4.4, 1.7), { dolgu: R.kirmizi, kontur: 1.3, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 });
    }
    ctx.save(); ctx.translate(0, -9 + bob + (p.kafaDy || 0)); ctx.rotate(p.kafaRot || 0); kafa(ctx, { gorunum: arka ? 'arka' : 'on', ifade: p.ifade, pipo: p.pipo !== false, duman: p.duman, sapkaDy: p.sapkaDy }); ctx.restore();
    if (yukarda && !arka) kollar();
    if (p.elde) p.elde(ctx, [kL[0], kL[1] + bob], [kR[0], kR[1] + bob]);
    ctx.restore();
    if (p.on) p.on(ctx);
    ctx.restore();
  }

  // ================= EK NESNELER / EFEKTLER =================
  const isiltilar = (ctx, liste, renk = '#FFE27A') => liste.forEach(([x, y, r]) => { CZ.isilti(ctx, x, y, r + 1.2, INK); CZ.isilti(ctx, x, y, r, renk); CZ.isilti(ctx, x, y, r * 0.45, '#FFFFFF'); });
  const hale = (ctx, renk = '#4FE38A', r = 29) => { ctx.fillStyle = rad(ctx, 0, 2, 6, 0, 2, r, [[0, saydam('#FFF882', 0.55)], [0.55, saydam(renk, 0.42)], [1, saydam(renk, 0)]]); ctx.beginPath(); ctx.arc(0, 2, r, 0, TAU); ctx.fill(); };
  const yildizlar = (ctx, liste) => liste.forEach(([x, y, r, rot]) => { CZ.yildiz(ctx, x, y, 5, r, r * 0.45, rot || 0); CZ.dolgu(ctx, '#FFE27A', 1.5); });
  function kucukBomba(ctx, x, y, r = 6) {
    CZ.golge(ctx, x, y + r, r * 1.1, 2.2, 0.3);
    kutle(ctx, daire(x, y, r), { dolgu: rad(ctx, x - r * 0.4, y - r * 0.45, 0.6, x, y, r, [[0, '#8794B5'], [0.4, '#2A3554'], [1, '#090F1E']]), kontur: 2, golge: 0.4, isik: 0.3, yumusak: 2, kay: 1.2 });
    kutle(ctx, kutu2(x + r * 0.2, y - r * 1.25, r * 0.7, r * 0.5, 1), { dolgu: R.altin, kontur: 1.4, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 });
    CZ.yildiz(ctx, x + r * 0.95, y - r * 1.55, 5, 3.2, 1.3, 0.3); CZ.dolgu(ctx, '#FFB02E', 1.2); nokta(ctx, '#FFFBE0', [[x + r * 0.95, y - r * 1.55, 1]]);
    parlak(ctx, x - r * 0.4, y - r * 0.45, r * 0.3, r * 0.16, -0.6, 0.8);
  }
  function kumanda(ctx, x, y, basili) {
    kutle(ctx, kutu2(x - 4.5, y - 3, 9, 9, 2), { dolgu: lin(ctx, x - 4, 0, x + 4, 0, [[0, '#D9A05A'], [1, '#8A5A22']]), kontur: 1.8, golge: 0.35, isik: 0.35, yumusak: 1.2, kay: 0.8 });
    kutle(ctx, kutu2(x - 2.6, y - (basili ? 4.4 : 6.4), 5.2, basili ? 2.4 : 4.2, 1.2), { dolgu: '#FF5A4A', kontur: 1.5, golge: 0.3, isik: 0.4, yumusak: 0.8, kay: 0.5 });
  }
  function konserve(ctx, x, y, aci = 0, acik = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
    const k = kutu2(-4.6, -6, 9.2, 12, 1.6);
    kutle(ctx, k, { dolgu: lin(ctx, -5, 0, 5, 0, [[0, '#7FE08A'], [0.5, '#2FA84A'], [1, '#14702C']]), kontur: 1.9, golge: 0.35, isik: 0.35, yumusak: 1.4, kay: 0.9 });
    icinde(ctx, k, () => { ctx.fillStyle = '#F4F8F0'; ctx.fillRect(-5, -2.6, 10, 5.6); ctx.fillStyle = '#2FA84A'; ctx.beginPath(); ctx.ellipse(0, 0.2, 2.6, 1.7, -0.4, 0, TAU); ctx.fill(); });
    kutle(ctx, elips(0, -6, 4.6, 1.5), { dolgu: acik ? '#1E7A34' : '#C9D4DC', kontur: 1.5, golge: 0, isik: 0 });
    if (acik) [[-2.5, -9, 2.4], [1.5, -11, 2], [3.5, -8, 1.7]].forEach(([lx, ly, r]) => kutle(ctx, elips(lx, ly, r, r * 0.7, 0.6), { dolgu: '#3FCB5A', kontur: 1.2, golge: 0.25, isik: 0.3, yumusak: 0.8, kay: 0.5 }));
    ctx.restore();
  }
  function kupa(ctx, x, y) {
    const k = yol((q) => { q.moveTo(x - 6, y - 7); q.lineTo(x + 6, y - 7); q.quadraticCurveTo(x + 6, y + 2, x + 1.6, y + 3.4); q.lineTo(x + 1.6, y + 6); q.lineTo(x + 4.4, y + 6); q.lineTo(x + 4.4, y + 8.4); q.lineTo(x - 4.4, y + 8.4); q.lineTo(x - 4.4, y + 6); q.lineTo(x - 1.6, y + 6); q.lineTo(x - 1.6, y + 3.4); q.quadraticCurveTo(x - 6, y + 2, x - 6, y - 7); q.closePath(); });
    cizgi(ctx, INK, 4.6, () => { ctx.arc(x - 6.5, y - 3, 3, 1.2, 4.9); ctx.moveTo(x + 9.5, y - 3); ctx.arc(x + 6.5, y - 3, 3, 0, TAU); }); cizgi(ctx, R.altin, 2, () => { ctx.arc(x - 6.5, y - 3, 3, 1.2, 4.9); ctx.moveTo(x + 9.5, y - 3); ctx.arc(x + 6.5, y - 3, 3, 0, TAU); });
    kutle(ctx, k, { dolgu: lin(ctx, x - 6, 0, x + 6, 0, [[0, '#FFF2B8'], [0.45, R.altin], [1, '#9A6A14']]), kontur: 2, golge: 0.35, isik: 0.4, yumusak: 1.6, kay: 1 });
    CZ.yildiz(ctx, x, y - 2.6, 5, 2.8, 1.2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }

  // ================= POZLAR =================
  const YONLER = ['down', 'up', 'left', 'right'];
  const yuruPoz = (yon, k) => {
    const s = [1, 0, -1, 0][k], bob = [0, -1.5, 0, -1.5][k], kalk = (v) => -Math.max(0, v) * 3;
    if (yon === 'left' || yon === 'right') return { yon, bob, ayakL: [s * 5, kalk(s)], ayakR: [-s * 5, kalk(-s)], kolL: [3 + s * 6, 13.5 - Math.abs(s) * 1.5], kolR: [-3 - s * 6.5, 13.5 - Math.abs(s) * 1.5] };
    return { yon, bob, ayakL: [0, kalk(s)], ayakR: [0, kalk(-s)], kolL: [-15, 14 - s * 2.2], kolR: [15, 14 + s * 2.2] };
  };
  const KARELER = [];
  const ekle = (ad, poz) => KARELER.push([ad, poz]);
  YONLER.forEach((yon) => { ekle(`idle_${yon}_0`, { yon }); ekle(`idle_${yon}_1`, { yon, bob: -0.9, duman: true }); });
  YONLER.forEach((yon) => { for (let k = 0; k < 4; k++) ekle(`walk_${yon}_${k}`, yuruPoz(yon, k)); });
  // bomba bırakma: çömelip yere koyar
  [0, 1, 2].forEach((k) => ekle(`place_${k}`, { bob: [1, 3, 4.5][k], kolL: k < 2 ? [-5.5, 12 + k * 2.5] : [-12, 12], kolR: k < 2 ? [5.5, 12 + k * 2.5] : [12, 12], ifade: k === 2 ? 'gulen' : 'normal', on: (c) => kucukBomba(c, 0, [15.5, 19, 19.5][k], 5.6) }));
  // uzaktan patlatma: kumandaya basar
  [0, 1, 2].forEach((k) => ekle(`remote_${k}`, { kolR: [15.5, 1], ifade: k ? 'gulen' : 'normal', elde: (c, l, r) => { kumanda(c, r[0], r[1] - 6, k > 0); if (k === 1) cizgi(c, '#FFE27A', 1.8, () => { c.arc(r[0], r[1] - 9, 6.5, Math.PI * 1.15, Math.PI * 1.85); }); if (k) isiltilar(c, k === 1 ? [[r[0] + 6, r[1] - 16, 2.6]] : [[r[0] + 6, r[1] - 16, 3.6], [r[0] - 7, r[1] - 15, 2.4]]); } }));
  // ıspanak: kutuyu sıkar, yer, kaslarını şişirir
  ekle('spinach_0', { kolR: [15, 2], elde: (c, l, r) => konserve(c, r[0] + 1, r[1] - 8) });
  ekle('spinach_1', { kolR: [9.5, 0.5], ifade: 'saskin', pipo: false, elde: (c, l, r) => konserve(c, r[0] - 3, r[1] - 7, -0.9, true) });
  ekle('spinach_2', { bob: -1, kolL: [-16, -4], kolR: [16, -4], guc: 1.35, ifade: 'guclu', arka: (c) => hale(c), on: (c) => isiltilar(c, [[-22, -16, 3.2], [22, 10, 2.6]]) });
  ekle('spinach_3', { bob: -2, kolL: [-15, -7], kolR: [15, -7], guc: 1.55, ifade: 'guclu', arka: (c) => hale(c, '#4FE38A', 31), on: (c) => isiltilar(c, [[-22, -19, 3.8], [23, -14, 3], [20, 13, 2.6], [-21, 12, 2.2]]) });
  // güç toplama sevinci
  [0, 1, 2].forEach((k) => ekle(`powerup_${k}`, { bob: -k * 1.5, kolL: [-15, -5 - k * 2], kolR: [15, -7 - k * 1.5], ifade: 'gulen', on: (c) => isiltilar(c, [[-21, -18 + k * 2, 2.8 + k * 0.4], [22, -10 - k * 3, 2.4 + k * 0.5], [19, 12 - k * 4, 2.2]]) }));
  // hasar
  [0, 1, 2].forEach((k) => ekle(`damage_${k}`, { bob: -1 - k, egim: [-0.12, 0.14, -0.08][k], kolL: [-17, 2 - k], kolR: [17, 0 + k], ifade: 'aci', sapkaDy: -2 - k * 1.5, on: (c) => { yildizlar(c, [[-17, -22 + k * 2, 3.4, k], [18, -24 + k * 3, 2.8, k * 0.7], [2, -29 + k, 2.4, k * 1.3]]); if (!k) { CZ.yildiz(c, 19, 8, 7, 8, 3.6, 0.3); CZ.dolgu(c, '#FFFFFF', 1.6); } } }));
  // ıspanak gücü (yenilmez) yürüyüşü
  YONLER.forEach((yon) => { [0, 1].forEach((k) => ekle(`inv_${yon}_${k}`, { ...yuruPoz(yon, k * 2), ifade: yon === 'up' ? 'normal' : 'guclu', guc: 1.25, arka: (c) => hale(c), on: (c) => isiltilar(c, k ? [[-21, -12, 3], [20, 12, 2.4], [16, -22, 2]] : [[21, -14, 3], [-20, 12, 2.4], [-15, -23, 2]]) })); });
  // ölüm: sersemler, döner, yere serilir, dumana karışır
  const olu = (rot, y, s, a, sapkaDy) => ({ ozel: (c) => { c.save(); c.translate(0, y); c.rotate(rot); c.scale(s, s); CZ.katmanBas(c, CZ.katman((x) => popeye(x, { ifade: 'aci', kolL: [-17, 4], kolR: [17, 2], sapkaDy })), a); c.restore(); } });
  ekle('death_0', { ifade: 'aci', egim: -0.1, kolL: [-17, 3], kolR: [17, 1], sapkaDy: -3, on: (c) => { CZ.yildiz(c, 18, -14, 7, 9, 4, 0.3); CZ.dolgu(c, '#FFE27A', 1.8); yildizlar(c, [[-16, -24, 3, 0.4]]); } });
  ekle('death_1', olu(0.6, -5, 1, 1, -5));
  ekle('death_2', olu(1.25, 0, 0.96, 1, -9));
  ekle('death_3', { ozel: (c) => { olu(1.5708, 8, 0.9, 1, -40).ozel(c); c.save(); c.translate(17, 14); c.rotate(0.5); sapka(c, { gorunum: 'on' }, 12); c.restore(); } });
  ekle('death_4', { ozel: (c) => { olu(1.5708, 9, 0.7, 0.7, -40).ozel(c); [[-10, 12, 7], [8, 14, 8], [0, 6, 6]].forEach(([x, y, r]) => CZ.duman(c, x, y, r, '#F4F4F8', 0.9)); } });
  ekle('death_5', { ozel: (c) => { [[-9, 10, 9], [9, 8, 10], [0, 0, 9], [-1, 15, 8], [15, 16, 5]].forEach(([x, y, r]) => CZ.duman(c, x, y, r, '#F4F4F8', 0.95)); c.save(); c.translate(0, 8); c.rotate(-0.15); sapka(c, { gorunum: 'on' }, 0); c.restore(); yildizlar(c, [[-19, -8, 2.6, 0.2], [20, -4, 2.2, 0.8]]); } });
  // zafer: zıplayarak sevinir
  [0, 1, 2, 3].forEach((k) => ekle(`victory_${k}`, { bob: [0, -3.5, -5, -2][k], kolL: [-15, [-2, -8, -9, -5][k]], kolR: [15, [-8, -3, -9, -6][k]], ayakL: [0, k === 2 ? -1.5 : 0], ayakR: [0, k === 1 ? -1.5 : 0], ifade: 'gulen', on: (c) => isiltilar(c, [[-22, -15 + k, 2.6 + (k % 2)], [22, -18 + k * 2, 3 - (k % 2) * 0.6], [-19, 13, 2]]) }));
  // bölüm sonu: başparmak + göz kırpma
  [0, 1].forEach((k) => ekle(`level_clear_${k}`, { bob: -k, kolR: [15.5, 1 - k * 2], basparmak: 1, ifade: k ? 'gulen' : 'goz_kirp', on: (c) => isiltilar(c, [[21, -12 - k * 3, 2.8 + k]]) }));
  // oyun sonu: kupa kaldırır
  [0, 1, 2, 3].forEach((k) => ekle(`celebrate_${k}`, { bob: [0, -2, -3, -1][k], kolL: [-15, [-3, -7, -8, -5][k]], kolR: [15.5, -6 - (k % 2)], ifade: 'gulen', elde: (c, l, r) => kupa(c, r[0] + 0.5, r[1] - 12), on: (c) => isiltilar(c, [[22, -27 + k, 3.4 - (k % 2)], [8, -30 + (k % 2) * 2, 2.2], [-21, -14 + k * 2, 2.6 + (k % 2) * 0.6], [-18, 13, 2]]) }));

  const ANIMASYONLAR = (() => {
    const a = {};
    YONLER.forEach((y) => { a[`idle_${y}`] = [0, 1].map((k) => `idle_${y}_${k}`); a[`walk_${y}`] = [0, 1, 2, 3].map((k) => `walk_${y}_${k}`); a[`invincible_${y}`] = [0, 1].map((k) => `inv_${y}_${k}`); });
    const d = (ad, on, n) => { a[ad] = [...Array(n).keys()].map((k) => `${on}_${k}`); };
    d('place_bomb', 'place', 3); d('remote_detonate', 'remote', 3); d('spinach', 'spinach', 4); d('powerup', 'powerup', 3); d('damage', 'damage', 3); d('death', 'death', 6); d('victory', 'victory', 4); d('game_complete', 'celebrate', 4);
    a.level_clear = ['level_clear_0', 'level_clear_1', 'victory_1', 'victory_3'];
    return a;
  })();

  // ================= PORTRELER (HUD) =================
  const PORTRELER = [ // sıra ui.js EXPR_INDEX ile aynı: normal, mutlu, güçlü, şaşkın, acı, zafer
    { zemin: '#3A9BE8', ifade: 'normal' }, { zemin: '#2FA86A', ifade: 'gulen' }, { zemin: '#39D05E', ifade: 'guclu', isilti: true },
    { zemin: '#F08A28', ifade: 'saskin' }, { zemin: '#D9403A', ifade: 'aci', yildiz: true }, { zemin: '#E9B02A', ifade: 'gulen', isilti: true },
  ];
  function portre(ctx, p) {
    const d = daire(32, 32, 29);
    kutle(ctx, d, { dolgu: rad(ctx, 24, 22, 4, 32, 32, 30, [[0, ton(p.zemin, 0.35)], [1, ton(p.zemin, -0.25)]]), kontur: 0, golge: 0.35, isik: 0, yumusak: 5, kay: 3 });
    icinde(ctx, d, () => {
      ctx.translate(32, 44.5); ctx.scale(1.2, 1.2);
      const g = yol((q) => { q.moveTo(-13, 14); q.quadraticCurveTo(-12, 3, 0, 3); q.quadraticCurveTo(12, 3, 13, 14); q.closePath(); });
      kutle(ctx, g, { dolgu: lin(ctx, -12, 0, 12, 0, [[0, R.lacA], [0.5, R.lacivert], [1, R.lacK]]), kontur: 2.2, ...hacim });
      kutle(ctx, yol((q) => { q.moveTo(-8, 3.6); q.lineTo(8, 3.6); q.lineTo(0, 9.6); q.closePath(); }), { dolgu: R.kirmizi, kontur: 1.6, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 });
      ctx.translate(0, -8.5); kafa(ctx, { gorunum: 'on', ifade: p.ifade, pipo: false, sapkaDy: p.ifade === 'aci' ? -2 : 0 });
    });
    ctx.strokeStyle = INK; ctx.lineWidth = 6.4; ctx.stroke(d);
    ctx.strokeStyle = lin(ctx, 6, 6, 58, 58, [[0, '#FFF2B8'], [0.5, R.altin], [1, '#B8860B']]); ctx.lineWidth = 3.6; ctx.stroke(d);
    if (p.isilti) isiltilar(ctx, [[52, 16, 4.6], [10, 44, 3]]);
    if (p.yildiz) yildizlar(ctx, [[12, 14, 4.2, 0.3], [53, 12, 3.6, 0.8]]);
  }

  // sahne çizimleri için dışa açılanlar
  Object.assign(CZ, { popeyeCiz: popeye, popeyeSapka: sapka, kupaCiz: kupa, konserveCiz: konserve, isiltilar, yildizlar });

  CZ.popeyeSayfalari = () => {
    const COLS = 10, rows = Math.ceil(KARELER.length / COLS);
    const ctx = CZ.sayfa('popeye_sheet', COLS, rows);
    const frames = {};
    KARELER.forEach(([ad, poz], i) => {
      const col = i % COLS, row = Math.floor(i / COLS);
      frames[ad] = { x: col * CZ.CELL, y: row * CZ.CELL, w: CZ.CELL, h: CZ.CELL };
      CZ.hucre(ctx, col, row, (c) => {
        if (!/^death_[3-5]/.test(ad)) CZ.golge(c, 0, 25, 14, 4.4, 0.3);
        if (poz.ozel) poz.ozel(c); else popeye(c, poz);
      }, true);
    });
    window.__POPEYE_ATLAS__ = { frameWidth: CZ.CELL, frameHeight: CZ.CELL, cols: COLS, rows, animations: ANIMASYONLAR, frames };
    // portre şeridi: 6 x 192 px
    const eskiS = CZ.S, B = 192;
    const c = document.createElement('canvas'); c.id = 'popeye_expressions'; c.width = B * PORTRELER.length; c.height = B; document.body.appendChild(c); CZ.sayfalar.push(c.id);
    const x = c.getContext('2d'); CZ.S = B / 64;
    PORTRELER.forEach((p, i) => { x.save(); x.translate(i * B, 0); x.scale(CZ.S, CZ.S); x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); x.rect(0, 0, 64, 64); x.clip(); portre(x, p); x.restore(); });
    CZ.S = eskiS;
  };
})();
