/* Bombalar, patlama çekirdeği, parçacıklar ve güç kutuları.
   bomb_sheet      8x2 (128 px): satır 0 fitilli, satır 1 uzaktan kumandalı — 4 nabız + 2 kızgın kare
   explosion_sheet 1x4 (128 px): patlama merkezindeki yıldız, 4 evre (artı kolları oyunda kodla çizilir)
   particles_sheet 8x1 (64 px):  0 duman, 1 tahta, 2 koyu tahta, 3 taş, 4 yıldız, 5 ıspanak, 6 baloncuk, 7 konfeti
   powerups_sheet  10x4 (128 px): GUCLER sırasıyla, 4 parıltı karesi */
(() => {
  const { INK, lin, rad, ton, saydam, kutle, icinde, kutu2, daire, elips, yol, egri, serit, parlak, TAU } = CZ;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  const capaYolu = (ctx, s = 1) => { ctx.beginPath(); ctx.arc(0, -6.6 * s, 2 * s, 0, TAU); ctx.moveTo(0, -4.6 * s); ctx.lineTo(0, 7 * s); ctx.moveTo(-4 * s, -2 * s); ctx.lineTo(4 * s, -2 * s); ctx.moveTo(6.5 * s, 2.6 * s); ctx.arc(0, 0.4 * s, 6.8 * s, Math.PI * 0.1, Math.PI * 0.9); };
  const ikiKat = (ctx, yolFn, dis, ic, lwDis, lwIc) => { ctx.strokeStyle = dis; ctx.lineWidth = lwDis; yolFn(); ctx.stroke(); ctx.strokeStyle = ic; ctx.lineWidth = lwIc; yolFn(); ctx.stroke(); };

  // ================= BOMBA =================
  const NABIZ = [[1, 1], [1.05, 0.96], [1.1, 0.92], [1.04, 0.97]];
  const KIZGIN = [[1.1, 1.08], [1.17, 1.14]];
  function kivilcim(ctx, x, y, r, k) {
    ctx.fillStyle = rad(ctx, x, y, 0, x, y, r * 2.4, [[0, 'rgba(255,236,150,0.95)'], [0.45, 'rgba(255,150,40,0.5)'], [1, 'rgba(255,120,20,0)']]);
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    CZ.yildiz(ctx, x, y, 6, r * 1.55, r * 0.66, k * 0.5); CZ.dolgu(ctx, '#FF8A1E', 1.1);
    CZ.yildiz(ctx, x, y, 6, r * 0.95, r * 0.4, k * 0.5 + 0.5); ctx.fillStyle = '#FFFBE0'; ctx.fill();
    for (let i = 0; i < 4; i++) { const a = k * 1.3 + i * 1.7, d = r * (1.7 + ((i + k) % 3) * 0.45); nokta(ctx, '#FFE27A', [[x + Math.cos(a) * d, y + Math.sin(a) * d - 1, 0.9]]); }
  }
  /** o: { kare, kizgin, uzaktan } — hücre merkezli */
  function bomba(ctx, o) {
    const [sx, sy] = o.kizgin ? KIZGIN[o.kare] : NABIZ[o.kare], R = 18.5, cy = 5;
    ctx.translate(0, 25.5); ctx.scale(0.92, 0.92); ctx.translate(0, -25.5);
    CZ.golge(ctx, 0, 25.5, 17 * sx, 5, 0.32);
    if (o.kizgin) { ctx.fillStyle = rad(ctx, 0, cy, R * 0.6, 0, cy, R * 1.75, [[0, 'rgba(255,90,40,0.6)'], [1, 'rgba(255,90,40,0)']]); ctx.beginPath(); ctx.arc(0, cy, R * 1.75, 0, TAU); ctx.fill(); }
    ctx.save();
    ctx.translate(0, 24.5); ctx.scale(sx, sy); ctx.translate(0, -24.5); // yere basarak esner
    if (!o.uzaktan) { // halat fitil
      const f = yol((q) => { q.moveTo(8, -15); q.quadraticCurveTo(12, -25, 20, -23); });
      serit(ctx, f, 2.8, '#D9B98A', { kontur: 1.2 });
      ctx.strokeStyle = '#8A6A3A'; ctx.lineWidth = 2.8; ctx.setLineDash([1.6, 2.6]); ctx.stroke(f); ctx.setLineDash([]);
    } else serit(ctx, [[7, -15], [12.5, -25]], 2.2, '#C9D4E3', { kontur: 1.2, isik: ak(0.8) });
    const govde = daire(0, cy, R);
    kutle(ctx, govde, { dolgu: rad(ctx, -7, cy - 8, 1.5, 0, cy, R * 1.05, o.kizgin ? [[0, '#FFD9B0'], [0.3, '#FF6A3A'], [0.72, '#D0221C'], [1, '#6E0B12']] : [[0, '#8794B5'], [0.28, '#3B4868'], [0.7, '#1B2540'], [1, '#090F1E']]), kontur: 2.6, golge: 0.5, isik: 0.25, yumusak: 6, kay: 3.4 });
    icinde(ctx, govde, () => cizgi(ctx, o.kizgin ? 'rgba(255,200,120,0.6)' : 'rgba(120,170,255,0.45)', 2.6, () => ctx.arc(0, cy, R - 2.8, Math.PI * 0.12, Math.PI * 0.62))); // alt yansıma
    ctx.save(); ctx.translate(1.5, cy + 3.5); ctx.lineCap = 'round';
    if (!o.uzaktan) ikiKat(ctx, () => capaYolu(ctx), o.kizgin ? '#5A0A0E' : '#0A1020', o.kizgin ? '#FFE58A' : '#F2B93B', 4.2, 2.1);
    else ikiKat(ctx, () => { ctx.beginPath(); ctx.arc(0, 4, 1.4, 0, TAU); ctx.moveTo(-4.4, 0.8); ctx.arc(0, 4, 5.4, Math.PI * 1.2, Math.PI * 1.8); ctx.moveTo(-7.4, -1.9); ctx.arc(0, 4, 9.6, Math.PI * 1.22, Math.PI * 1.78); }, o.kizgin ? '#5A0A0E' : '#0A1020', o.kizgin ? '#FFE58A' : '#6FE0FF', 4.2, 2.1);
    ctx.restore();
    parlak(ctx, -8.5, cy - 9, 5.6, 2.8, -0.7, 0.85); nokta(ctx, ak(0.85), [[-12.6, cy - 2.4, 1.4]]);
    ctx.save(); ctx.translate(7.5, -13.5); ctx.rotate(0.42); // ağız bileziği
    kutle(ctx, kutu2(-6.5, -4, 13, 7.5, 2.4), { dolgu: lin(ctx, -6.5, 0, 6.5, 0, [[0, '#FFE9A0'], [0.45, '#F0B93E'], [1, '#9A6A14']]), kontur: 2.2, golge: 0.35, isik: 0.4, yumusak: 1.4, kay: 0.9 });
    ctx.restore();
    if (o.uzaktan) { // anten lambası
      const yanik = o.kizgin || o.kare % 2 === 1;
      if (yanik) { ctx.fillStyle = rad(ctx, 12.5, -26, 0, 12.5, -26, 9, [[0, 'rgba(255,80,60,0.85)'], [1, 'rgba(255,80,60,0)']]); ctx.beginPath(); ctx.arc(12.5, -26, 9, 0, TAU); ctx.fill(); }
      kutle(ctx, daire(12.5, -26, 3.6), { dolgu: rad(ctx, 11.5, -27.2, 0.3, 12.5, -26, 3.8, yanik ? [[0, '#FFFFFF'], [0.4, '#FF6A52'], [1, '#B01212']] : [[0, '#B46A6A'], [1, '#5A1A1E']]), kontur: 1.8, golge: 0.3, isik: 0, yumusak: 1, kay: 0.6 });
    }
    ctx.restore();
    if (!o.uzaktan) kivilcim(ctx, 20 * sx, 24.5 + (-23 - 24.5) * sy, o.kizgin ? 5.6 : 4.4, o.kare + (o.kizgin ? 3 : 0));
  }

  // ================= PATLAMA ÇEKİRDEĞİ =================
  function patlama(ctx, evre) {
    const kat = (n, ro, ri, rot, dolgu, kontur) => { CZ.yildiz(ctx, 0, 0, n, ro, ri, rot); ctx.lineJoin = 'round'; CZ.dolgu(ctx, dolgu, kontur); };
    if (evre === 0) { // ateşleme
      ctx.fillStyle = rad(ctx, 0, 0, 2, 0, 0, 26, [[0, 'rgba(255,255,255,0.95)'], [0.5, 'rgba(255,226,122,0.7)'], [1, 'rgba(255,160,40,0)']]); ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
      kat(8, 20, 9, 0.2, '#FFE27A', 2.2); kat(8, 12, 5, 0.6, '#FFFFFF', 0);
      return;
    }
    if (evre === 3) { // sönerken: isli yıldız + duman
      ctx.globalAlpha = 0.9;
      kat(10, 25, 14, 0.5, '#7A3A12', 2.4); kat(10, 18, 9, 0.2, '#D9862B', 0); kat(8, 9, 4, 0.5, '#FFD98A', 0);
      [[-17, -15, 7], [18, -12, 6], [14, 17, 7], [-16, 15, 6]].forEach(([x, y, r]) => CZ.duman(ctx, x, y, r, '#C9BDA8', 0.8));
      return;
    }
    const b = evre === 1 ? 1 : 1.06, rot = evre === 1 ? 0.1 : 0.42;
    ctx.fillStyle = rad(ctx, 0, 0, 8, 0, 0, 31, [[0, 'rgba(255,200,80,0.55)'], [1, 'rgba(255,120,20,0)']]); ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.fill();
    kat(12, 29 * b, 17 * b, rot, '#C4300E', 2.6);
    kat(12, 24 * b, 13 * b, rot + 0.26, '#FF7A1A', 0);
    kat(10, 18.5 * b, 9.5 * b, rot, '#FFC233', 0);
    kat(8, 12.5 * b, 6 * b, rot + 0.4, '#FFF4B8', 0);
    kat(8, 7 * b, 3.4 * b, rot, '#FFFFFF', 0);
    for (let i = 0; i < 6; i++) { const a = rot * 3 + (i * TAU) / 6, d = 26 * b; nokta(ctx, '#FFE27A', [[Math.cos(a) * d, Math.sin(a) * d, 1.5]]); }
  }

  // ================= PARÇACIKLAR =================
  const kiymik = (ctx, renk) => { ctx.rotate(-0.35); kutle(ctx, yol((q) => { q.moveTo(-20, -6); q.lineTo(16, -8); q.lineTo(21, -1); q.lineTo(17, 7); q.lineTo(-17, 8); q.lineTo(-22, 1); q.closePath(); }), { dolgu: lin(ctx, 0, -8, 0, 8, [[0, ton(renk, 0.3)], [1, ton(renk, -0.25)]]), kontur: 3.4, golge: 0.35, isik: 0.45, yumusak: 2.4, kay: 1.6 }); cizgi(ctx, saydam('#3A1E08', 0.45), 1.6, () => { ctx.moveTo(-15, 0); ctx.lineTo(15, -1); }); };
  const PARCACIK = [
    (ctx) => { CZ.duman(ctx, -6, 4, 15, '#EDE8DC', 1); CZ.duman(ctx, 9, -6, 12, '#EDE8DC', 1); CZ.duman(ctx, 6, 10, 9, '#EDE8DC', 1); },
    (ctx) => kiymik(ctx, '#CC8B3A'),
    (ctx) => kiymik(ctx, '#7A4A22'),
    (ctx) => { const t = yol((q) => { q.moveTo(-14, -14); q.lineTo(10, -18); q.lineTo(20, 2); q.lineTo(6, 19); q.lineTo(-18, 10); q.closePath(); }); kutle(ctx, t, { dolgu: lin(ctx, -15, -15, 15, 15, [[0, '#D9DEE6'], [1, '#6E7C90']]), kontur: 3.4, golge: 0.4, isik: 0.5, yumusak: 3, kay: 2 }); cizgi(ctx, 'rgba(10,14,38,0.35)', 1.6, () => { ctx.moveTo(10, -18); ctx.lineTo(0, 0); ctx.lineTo(6, 19); ctx.moveTo(0, 0); ctx.lineTo(-18, 10); }); },
    (ctx) => { const y = yol((q) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 10.5 : 24, a = (i * Math.PI) / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }); ctx.lineJoin = 'round'; kutle(ctx, y, { dolgu: rad(ctx, -5, -6, 2, 0, 0, 24, [[0, '#FFFBD0'], [0.5, '#FFD93E'], [1, '#E9920E']]), kontur: 3.4, golge: 0.35, isik: 0.4, yumusak: 3, kay: 2 }); },
    (ctx) => { ctx.rotate(-0.5); const l = yol((q) => { q.moveTo(-22, 0); q.quadraticCurveTo(0, -17, 22, 0); q.quadraticCurveTo(0, 17, -22, 0); q.closePath(); }); kutle(ctx, l, { dolgu: lin(ctx, 0, -10, 0, 10, [[0, '#7FE08A'], [1, '#1E8A3A']]), kontur: 3.4, golge: 0.35, isik: 0.4, yumusak: 2.6, kay: 1.6 }); cizgi(ctx, '#14702C', 1.8, () => { ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.moveTo(-4, 0); ctx.lineTo(2, -6); ctx.moveTo(4, 0); ctx.lineTo(10, 5); }); },
    (ctx) => { const b = daire(0, 0, 21); ctx.fillStyle = rad(ctx, -6, -7, 2, 0, 0, 21, [[0, 'rgba(255,255,255,0.75)'], [0.6, 'rgba(120,205,255,0.4)'], [1, 'rgba(70,160,235,0.75)']]); ctx.fill(b); ctx.strokeStyle = saydam('#1D5E9A', 0.9); ctx.lineWidth = 3; ctx.stroke(b); parlak(ctx, -8, -9, 6, 3, -0.7, 0.95); cizgi(ctx, ak(0.6), 2, () => ctx.arc(0, 0, 15, 0.4, 1.3)); },
    (ctx) => { ctx.rotate(0.5); kutle(ctx, kutu2(-19, -8, 38, 16, 4), { dolgu: lin(ctx, -19, -8, 19, 8, [[0, '#FF8AA8'], [1, '#E0305E']]), kontur: 3.4, golge: 0.35, isik: 0.45, yumusak: 2.4, kay: 1.6 }); },
  ];

  // ================= GÜÇ KUTULARI =================
  const mini = { kontur: 2, golge: 0.4, isik: 0.35, yumusak: 2, kay: 1.2 };
  const miniBomba = (ctx, x, y, r) => { kutle(ctx, daire(x, y, r), { ...mini, dolgu: rad(ctx, x - r * 0.4, y - r * 0.45, 0.6, x, y, r, [[0, '#8794B5'], [0.4, '#2A3554'], [1, '#090F1E']]) }); kutle(ctx, kutu2(x + r * 0.15, y - r * 1.3, r * 0.75, r * 0.5, 1), { ...mini, kontur: 1.5, dolgu: '#F0B93E' }); parlak(ctx, x - r * 0.4, y - r * 0.45, r * 0.3, r * 0.16, -0.6, 0.85); };
  const alev = (ctx, x, y, s) => {
    const dis = yol((q) => { q.moveTo(x, y - 15 * s); q.bezierCurveTo(x + 13 * s, y - 3 * s, x + 12 * s, y + 13 * s, x, y + 13 * s); q.bezierCurveTo(x - 13 * s, y + 13 * s, x - 11 * s, y + 1 * s, x - 5 * s, y - 4 * s); q.quadraticCurveTo(x - 3 * s, y - 9 * s, x, y - 15 * s); q.closePath(); });
    kutle(ctx, dis, { ...mini, dolgu: lin(ctx, 0, y - 15 * s, 0, y + 13 * s, [[0, '#FFB02E'], [1, '#E0381A']]) });
    kutle(ctx, yol((q) => { q.moveTo(x + 0.5 * s, y - 4 * s); q.bezierCurveTo(x + 7 * s, y + 3 * s, x + 6 * s, y + 10.5 * s, x, y + 10.5 * s); q.bezierCurveTo(x - 6 * s, y + 10.5 * s, x - 5 * s, y + 3 * s, x + 0.5 * s, y - 4 * s); q.closePath(); }), { dolgu: lin(ctx, 0, y - 4 * s, 0, y + 10 * s, [[0, '#FFF6C0'], [1, '#FFD23E']]), kontur: 0, golge: 0, isik: 0 });
  };
  const ok = (ctx, x, y, s, renk = '#FFFFFF') => kutle(ctx, yol((q) => { q.moveTo(x - 9 * s, y - 2.6 * s); q.lineTo(x + 1 * s, y - 2.6 * s); q.lineTo(x + 1 * s, y - 7 * s); q.lineTo(x + 10 * s, y); q.lineTo(x + 1 * s, y + 7 * s); q.lineTo(x + 1 * s, y + 2.6 * s); q.lineTo(x - 9 * s, y + 2.6 * s); q.closePath(); }), { ...mini, dolgu: renk });
  const GUCLER = [
    { renk: '#3A8FE8', ciz(ctx) { miniBomba(ctx, -2.5, 3, 10); kutle(ctx, yol((q) => { q.rect(8, -13, 3.6, 11); q.rect(4.3, -9.3, 11, 3.6); }), { ...mini, kontur: 1.8, dolgu: '#FFE27A' }); } }, // +bomba
    { renk: '#F0782A', ciz(ctx) { alev(ctx, 0, 1, 1); } }, // +ateş
    { renk: '#22A878', ciz(ctx) { // hız: kanatlı bot
      [[-13, -4, -0.5], [-14, 1, -0.2]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); kutle(ctx, elips(0, 0, 6, 2.6), { ...mini, kontur: 1.6, dolgu: '#FFFFFF' }); ctx.restore(); });
      kutle(ctx, yol((q) => { q.moveTo(-7, -13); q.lineTo(3, -13); q.lineTo(3, 2); q.quadraticCurveTo(14, 2, 14, 9); q.lineTo(14, 12); q.lineTo(-7, 12); q.closePath(); }), { ...mini, dolgu: lin(ctx, -7, -13, 14, 12, [[0, '#5C7FD0'], [1, '#22335F']]) });
      cizgi(ctx, INK, 1.6, () => { ctx.moveTo(-7, 8); ctx.lineTo(14, 8); }); cizgi(ctx, ak(0.7), 1.6, () => { ctx.moveTo(-4.6, -10); ctx.lineTo(-4.6, 4); });
    } },
    { renk: '#8A5AE0', ciz(ctx) { // duvardan geçme
      const d = kutu2(-3, -14, 15, 28, 2); kutle(ctx, d, { ...mini, dolgu: '#E8C9A0' });
      icinde(ctx, d, () => cizgi(ctx, saydam('#7A4A1E', 0.9), 1.3, () => { [-7, 0, 7].forEach((y) => { ctx.moveTo(-3, y); ctx.lineTo(12, y); }); [[4.5, -14, -7], [0.5, -7, 0], [8, -7, 0], [4.5, 0, 7], [0.5, 7, 14], [8, 7, 14]].forEach(([x, a, b]) => { ctx.moveTo(x, a); ctx.lineTo(x, b); }); }));
      ok(ctx, -5, 0, 0.95, '#7CF0FF');
    } },
    { renk: '#2AA8D8', ciz(ctx) { miniBomba(ctx, 4.5, 3.5, 8.6); ok(ctx, -6, -6.5, 0.8, '#FFFFFF'); cizgi(ctx, ak(0.9), 1.8, () => { ctx.moveTo(-14, 4); ctx.lineTo(-8, 4); ctx.moveTo(-13, 9); ctx.lineTo(-9, 9); }); } }, // bombadan geçme
    { renk: '#C98A1E', ciz(ctx) { // uzaktan kumanda
      serit(ctx, [[6, -6], [10, -14]], 1.8, '#C9D4E3', { kontur: 1.1 }); kutle(ctx, daire(10, -14, 2.2), { ...mini, kontur: 1.4, dolgu: '#FF5A4A' });
      kutle(ctx, kutu2(-11, -5, 22, 17, 3.5), { ...mini, dolgu: lin(ctx, -11, -5, 11, 12, [[0, '#B87A3A'], [1, '#6A3E14']]) });
      kutle(ctx, kutu2(-6, -11, 12, 7.5, 2.4), { ...mini, kontur: 1.8, dolgu: lin(ctx, 0, -11, 0, -4, [[0, '#FF8A7A'], [1, '#C4261E']]) });
      nokta(ctx, '#FFE27A', [[-6, 6, 1.5], [0, 6, 1.5], [6, 6, 1.5]]);
    } },
    { renk: '#D9403A', ciz(ctx) { // ateşe dayanıklılık: alevli kalkan
      kutle(ctx, yol((q) => { q.moveTo(0, -15); q.quadraticCurveTo(8, -11, 14, -11); q.quadraticCurveTo(14, 8, 0, 15); q.quadraticCurveTo(-14, 8, -14, -11); q.quadraticCurveTo(-8, -11, 0, -15); q.closePath(); }), { ...mini, dolgu: lin(ctx, -14, -15, 14, 15, [[0, '#FFF2B8'], [0.5, '#F2C14E'], [1, '#B8860B']]) });
      alev(ctx, 0, 1.5, 0.6);
    } },
    { renk: '#2FB84A', ciz(ctx) { // ıspanak
      const k = kutu2(-9, -11, 18, 23, 3); kutle(ctx, k, { ...mini, dolgu: lin(ctx, -9, 0, 9, 0, [[0, '#9FF0A8'], [0.5, '#2FA84A'], [1, '#14702C']]) });
      icinde(ctx, k, () => { ctx.fillStyle = '#F4F8F0'; ctx.fillRect(-9, -4, 18, 10); kutle(ctx, elips(0, 1, 5.4, 3.4, -0.4), { dolgu: '#2FA84A', kontur: 1.2, golge: 0, isik: 0 }); });
      kutle(ctx, elips(0, -11, 9, 2.8), { ...mini, kontur: 1.6, dolgu: '#DCE6EE' });
      [[-5, -15, 3.6], [1, -17.5, 3.2], [6, -14.5, 2.8]].forEach(([x, y, r]) => kutle(ctx, elips(x, y, r, r * 0.72, 0.5), { ...mini, kontur: 1.4, dolgu: '#3FCB5A' }));
    } },
    { renk: '#F0609A', ciz(ctx) { // +can: kalp
      const h = yol((q) => { q.moveTo(0, 13); q.bezierCurveTo(-20, 1, -15, -15, -6.5, -12.5); q.bezierCurveTo(-3, -11.5, -1, -9.5, 0, -6.5); q.bezierCurveTo(1, -9.5, 3, -11.5, 6.5, -12.5); q.bezierCurveTo(15, -15, 20, 1, 0, 13); q.closePath(); });
      kutle(ctx, h, { ...mini, golge: 0.5, yumusak: 3, kay: 1.8, dolgu: rad(ctx, -5, -6, 1, 0, 0, 17, [[0, '#FFB0B8'], [0.5, '#F0384A'], [1, '#A8101E']]) });
      parlak(ctx, -7, -7, 4, 2.2, -0.6, 0.85); nokta(ctx, ak(0.8), [[-11, -1.5, 1.2]]);
    } },
    { renk: '#E9B02A', ciz(ctx) { // hazine sandığı
      const alt = kutu2(-13, -1, 26, 14, 2.5); kutle(ctx, alt, { ...mini, dolgu: lin(ctx, 0, -1, 0, 13, [[0, '#B8743A'], [1, '#6A3A14']]) });
      kutle(ctx, yol((q) => { q.moveTo(-13, -1); q.quadraticCurveTo(-13, -13, 0, -13); q.quadraticCurveTo(13, -13, 13, -1); q.closePath(); }), { ...mini, dolgu: lin(ctx, 0, -13, 0, -1, [[0, '#D9954A'], [1, '#8A4E1E']]) });
      [-8, 8].forEach((x) => kutle(ctx, kutu2(x - 2, -13, 4, 26, 0.6), { dolgu: '#F2C14E', kontur: 1.3, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 }));
      kutle(ctx, kutu2(-3.4, -3.6, 6.8, 7.6, 1.6), { ...mini, kontur: 1.6, dolgu: '#FFE27A' }); nokta(ctx, INK, [[0, 0, 1.3]]);
    } },
  ];
  function gucKutusu(ctx, g, k) {
    ctx.translate(0, [0, -1.5, -2.5, -1.5][k]);
    const dis = kutu2(-26, -26, 52, 52, 13), ic = kutu2(-21.5, -21.5, 43, 43, 9.5);
    kutle(ctx, dis, { dolgu: lin(ctx, -26, -26, 26, 26, [[0, '#FFF2B8'], [0.5, '#F2C14E'], [1, '#B8860B']]), kontur: 2.6, golge: 0.45, isik: 0.5, yumusak: 2.6, kay: 1.6 });
    kutle(ctx, ic, { dolgu: rad(ctx, -9, -11, 2, 0, 0, 33, [[0, ton(g.renk, 0.5)], [0.5, g.renk], [1, ton(g.renk, -0.42)]]), kontur: 2, golge: 0, isik: 0 });
    CZ.icIsik(ctx, ic, 'rgba(10,12,40,0.55)', 3.4, 1.6, 2.2);
    icinde(ctx, ic, () => { ctx.fillStyle = ak(0.16); ctx.beginPath(); ctx.ellipse(0, -21, 30, 13, 0, 0, TAU); ctx.fill(); });
    ctx.save(); g.ciz(ctx); ctx.restore();
    icinde(ctx, ic, () => { // gezen parıltı bandı
      const x = -34 + k * 19;
      ctx.fillStyle = ak(0.34); ctx.beginPath(); ctx.moveTo(x, -24); ctx.lineTo(x + 9, -24); ctx.lineTo(x - 5, 24); ctx.lineTo(x - 14, 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ak(0.2); ctx.beginPath(); ctx.moveTo(x + 13, -24); ctx.lineTo(x + 16, -24); ctx.lineTo(x + 2, 24); ctx.lineTo(x - 1, 24); ctx.closePath(); ctx.fill();
    });
    if (k === 2) { CZ.isilti(ctx, 21, -22, 5.4, INK); CZ.isilti(ctx, 21, -22, 4.2, '#FFFFFF'); }
    if (k === 0) { CZ.isilti(ctx, -22, 20, 4.4, INK); CZ.isilti(ctx, -22, 20, 3.2, '#FFFFFF'); }
  }

  // ================= REKLAM GÜÇLENDİRMELERİ (boost_icons) =================
  // Sıra ve renkler oyunun config.js BOOST_SPECS tablosundan gelir (uret.py → window.__BOOSTS__). Son hücre: güçlendirme düğmesi.
  const yazi = (ctx, t, x, y, boy, renk = '#FFFFFF') => { ctx.font = `${boy}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = boy * 0.32; ctx.strokeStyle = INK; ctx.strokeText(t, x, y); ctx.fillStyle = renk; ctx.fillText(t, x, y); };
  const simsek = (ctx, x, y, s, renk = '#FFE14D') => kutle(ctx, yol((q) => { q.moveTo(x + 3 * s, y - 14 * s); q.lineTo(x - 8 * s, y + 2 * s); q.lineTo(x - 0.5 * s, y + 2 * s); q.lineTo(x - 4 * s, y + 14 * s); q.lineTo(x + 8 * s, y - 3 * s); q.lineTo(x + 0.5 * s, y - 3 * s); q.closePath(); }), { ...mini, dolgu: lin(ctx, 0, y - 14 * s, 0, y + 14 * s, [[0, '#FFFFFF'], [0.3, renk], [1, ton(renk, -0.35)]]) });
  const saat = (ctx, x, y, r) => { kutle(ctx, daire(x, y, r), { ...mini, dolgu: lin(ctx, x - r, y - r, x + r, y + r, [[0, '#FFF2B8'], [0.5, '#F2C14E'], [1, '#9A6A14']]) }); const ic = daire(x, y, r * 0.74); kutle(ctx, ic, { kontur: 1.4, golge: 0, isik: 0, dolgu: '#FFFDF2' }); cizgi(ctx, INK, Math.max(1.4, r * 0.16), () => { ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.5); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.4, y + r * 0.2); }); nokta(ctx, '#E23B2E', [[x, y, r * 0.11]]); };
  const kalkan = (ctx, s, renk) => kutle(ctx, yol((q) => { q.moveTo(0, -15 * s); q.quadraticCurveTo(8 * s, -11 * s, 14 * s, -11 * s); q.quadraticCurveTo(14 * s, 8 * s, 0, 15 * s); q.quadraticCurveTo(-14 * s, 8 * s, -14 * s, -11 * s); q.quadraticCurveTo(-8 * s, -11 * s, 0, -15 * s); q.closePath(); }), { ...mini, golge: 0.45, yumusak: 2.6, kay: 1.6, dolgu: lin(ctx, -14 * s, -15 * s, 14 * s, 15 * s, [[0, ton(renk, 0.45)], [0.5, renk], [1, ton(renk, -0.35)]]) });
  const GUCLENDIRME = {
    double_bomb(ctx) { miniBomba(ctx, -6, 5, 9); miniBomba(ctx, 6, -2, 9); },
    mega_fire(ctx) { alev(ctx, -2, 0, 0.95); yazi(ctx, '+2', 10, 11, 13); },
    mine_bomb(ctx) { [12, 17].forEach((r) => cizgi(ctx, ak(0.85), 2, () => ctx.arc(0, 3, r, -2.5, -0.65))); kutle(ctx, daire(0, 3, 9.5), { ...mini, golge: 0.45, dolgu: rad(ctx, -3, 0, 0.6, 0, 3, 10, [[0, '#FF9AA8'], [0.45, '#C4203E'], [1, '#5A0A14']]) }); yazi(ctx, '!', 0, 3.5, 12, '#FFE14D'); },
    remote(ctx) { serit(ctx, [[5, -6], [10, -14]], 1.8, '#C9D4E3', { kontur: 1.1 }); kutle(ctx, daire(10, -14, 2.4), { ...mini, kontur: 1.4, dolgu: '#FF5A4A' }); kutle(ctx, kutu2(-10, -6, 20, 19, 3.5), { ...mini, dolgu: lin(ctx, -10, -6, 10, 13, [[0, '#5A6A86'], [1, '#2A3448']]) }); kutle(ctx, daire(0, 2, 4.8), { ...mini, kontur: 1.6, dolgu: rad(ctx, -1.4, 0.6, 0.4, 0, 2, 5, [[0, '#FFB0A8'], [1, '#C4261E']]) }); kutle(ctx, kutu2(-5, 8.5, 10, 2.8, 1), { kontur: 1.1, golge: 0, isik: 0, dolgu: '#7FD3FF' }); },
    quick_fuse(ctx) { miniBomba(ctx, -4, 3, 10.5); simsek(ctx, 10, 2, 0.6); },
    long_flame(ctx) { alev(ctx, -3, -1, 0.9); saat(ctx, 9, 9, 7); },
    pierce(ctx) { ctx.save(); ctx.translate(-9, -10); ctx.scale(0.3, 0.3); CZ.kirilirCiz(ctx, 'world_1'); ctx.restore(); serit(ctx, [[-16, 0], [12, 0]], 3.4, '#FFE14D', { kontur: 1.6 }); kutle(ctx, yol((q) => { q.moveTo(17, 0); q.lineTo(9, -6); q.lineTo(9, 6); q.closePath(); }), { ...mini, kontur: 1.6, dolgu: '#FFE14D' }); },
    speed: (ctx) => GUCLER[2].ciz(ctx),
    wall_pass(ctx) { const d = kutu2(-3, -14, 14, 28, 2); kutle(ctx, d, { ...mini, dolgu: '#E8C9A0' }); icinde(ctx, d, () => cizgi(ctx, saydam('#7A4A1E', 0.9), 1.2, () => { [-7, 0, 7].forEach((y) => { ctx.moveTo(-3, y); ctx.lineTo(11, y); }); })); ctx.save(); ctx.translate(-6, -9); ctx.scale(0.5, 0.5); ctx.globalAlpha = 0.92; CZ.dusmanCiz(ctx, 'sea_ghost', { yon: 'right', kare: 0, durum: 'bekle' }); ctx.restore(); },
    flame_vest(ctx) { kalkan(ctx, 1, '#3C7BD6'); alev(ctx, 0, 2, 0.55); },
    shield(ctx) { const b = daire(0, 0, 15); ctx.fillStyle = rad(ctx, -5, -6, 1, 0, 0, 15, [[0, 'rgba(255,255,255,0.8)'], [0.6, 'rgba(120,255,170,0.35)'], [1, 'rgba(40,200,110,0.85)']]); ctx.fill(b); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(b); parlak(ctx, -6, -7, 4.5, 2.2, -0.7, 0.9); ctx.save(); ctx.scale(0.62, 0.62); ctx.translate(0, 4); kalkan(ctx, 0.9, '#2FA85A'); ctx.restore(); },
    freeze(ctx) { for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; const kol = () => { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(-Math.cos(a) * 14, -Math.sin(a) * 14); [1, -1].forEach((s) => { const ux = Math.cos(a) * 8 * s, uy = Math.sin(a) * 8 * s; ctx.moveTo(ux, uy); ctx.lineTo(ux + Math.cos(a + 2.4 * s) * 4.5, uy + Math.sin(a + 2.4 * s) * 4.5); ctx.moveTo(ux, uy); ctx.lineTo(ux + Math.cos(a - 2.4 * s) * 4.5, uy + Math.sin(a - 2.4 * s) * 4.5); }); }; ctx.strokeStyle = INK; ctx.lineWidth = 5.6; kol(); ctx.stroke(); ctx.strokeStyle = '#E8FBFF'; ctx.lineWidth = 2.4; kol(); ctx.stroke(); } kutle(ctx, daire(0, 0, 3.4), { ...mini, kontur: 1.4, dolgu: '#9BE8FF' }); },
    score_x2(ctx) { ctx.lineJoin = 'round'; kutle(ctx, yol((q) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 7.5 : 16, a = (i * Math.PI) / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + 1); } q.closePath(); }), { ...mini, dolgu: rad(ctx, -4, -4, 1, 0, 0, 16, [[0, '#FFFBD0'], [0.5, '#FFD93E'], [1, '#E9920E']]) }); yazi(ctx, 'x2', 0, 2.5, 11); },
    extra_life(ctx) { ctx.save(); ctx.translate(-3, -1); ctx.scale(0.85, 0.85); GUCLER[8].ciz(ctx); ctx.restore(); yazi(ctx, '+1', 10, 11, 12); },
    add_time(ctx) { saat(ctx, -2, 2, 13); yazi(ctx, '+', 11, -10, 15, '#6BFF95'); },
  };
  function guclendirmeIkonu(ctx, id, renk) {
    const dis = kutu2(-29, -29, 58, 58, 15), ic = kutu2(-24.5, -24.5, 49, 49, 11);
    kutle(ctx, dis, { dolgu: lin(ctx, -29, -29, 29, 29, [[0, '#FFF2B8'], [0.5, '#F2C14E'], [1, '#B8860B']]), kontur: 2.8, golge: 0.45, isik: 0.5, yumusak: 2.8, kay: 1.8 });
    kutle(ctx, ic, { dolgu: rad(ctx, -10, -12, 2, 0, 0, 36, [[0, ton(renk, 0.55)], [0.5, ton(renk, -0.05)], [1, ton(renk, -0.5)]]), kontur: 2, golge: 0, isik: 0 });
    CZ.icIsik(ctx, ic, 'rgba(10,12,40,0.55)', 3.4, 1.6, 2.2);
    icinde(ctx, ic, () => { ctx.fillStyle = ak(0.18); ctx.beginPath(); ctx.ellipse(0, -24, 34, 15, 0, 0, TAU); ctx.fill(); });
    ctx.save(); ctx.scale(1.15, 1.15); GUCLENDIRME[id](ctx); ctx.restore();
  }
  function guclendirmeDugmesi(ctx) {
    const d = daire(0, 0, 28);
    kutle(ctx, d, { dolgu: rad(ctx, -8, -10, 3, 0, 0, 30, [[0, '#FFF6B0'], [0.4, '#FFC21F'], [1, '#B8620C']]), kontur: 3, golge: 0.45, isik: 0.55, yumusak: 4, kay: 2.4 });
    cizgi(ctx, ak(0.6), 2, () => ctx.arc(0, 0, 23.5, Math.PI * 1.1, Math.PI * 1.65));
    simsek(ctx, 0, 1, 1.25, '#FFFFFF');
  }

  CZ.bombaCiz = bomba; // sahne çizimleri için

  CZ.efektSayfalari = () => {
    let ctx = CZ.sayfa('bomb_sheet', 8, 2);
    [false, true].forEach((uzaktan, row) => {
      for (let i = 0; i < 4; i++) CZ.hucre(ctx, i, row, (c) => bomba(c, { kare: i, kizgin: false, uzaktan }), true);
      for (let i = 0; i < 2; i++) CZ.hucre(ctx, 4 + i, row, (c) => bomba(c, { kare: i, kizgin: true, uzaktan }), true);
    });
    ctx = CZ.sayfa('explosion_sheet', 1, 4);
    for (let i = 0; i < 4; i++) CZ.hucre(ctx, 0, i, (c) => patlama(c, i), true);
    ctx = CZ.sayfa('particles_sheet', 8, 1, 64);
    PARCACIK.forEach((fn, i) => CZ.hucre(ctx, i, 0, fn, true));
    ctx = CZ.sayfa('powerups_sheet', GUCLER.length, 4);
    GUCLER.forEach((g, i) => { for (let k = 0; k < 4; k++) CZ.hucre(ctx, i, k, (c) => gucKutusu(c, g, k), true); });
    const liste = window.__BOOSTS__ || [];
    ctx = CZ.sayfa('boost_icons', liste.length + 1, 1);
    liste.forEach(([id, renk], i) => CZ.hucre(ctx, i, 0, (c) => guclendirmeIkonu(c, id, renk), true));
    CZ.hucre(ctx, liste.length, 0, guclendirmeDugmesi, true);
  };
})();
