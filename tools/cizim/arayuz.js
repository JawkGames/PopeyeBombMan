/* Arayüz görselleri.
   hud_icons 16x1 (96 px): yıldız, boş yıldız, can, saat, düşman, bomba, ateş, bot, kupa, kilit, ses, sessiz, tam ekran, duraklat, EN, TR
   touch_bomb / touch_remote / touch_pause (256 px): yuvarlak dokunmatik tuşlar */
(() => {
  const { INK, lin, rad, ton, saydam, kutle, icinde, kutu2, daire, elips, yol, serit, parlak, TAU } = CZ;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  const H = { kontur: 3, golge: 0.42, isik: 0.4, yumusak: 3.4, kay: 2 };
  const KREM = lin2('#FFFBEA', '#F2DDA8');
  function lin2(a, b) { return (ctx) => lin(ctx, 0, -24, 0, 24, [[0, a], [1, b]]); }
  const yildizYolu = (ro, ri) => yol((q) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = (i * Math.PI) / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + 1.5); } q.closePath(); });
  const bayrak = (ctx, renk, yazi) => {
    kutle(ctx, kutu2(-25, -16, 50, 32, 8), { ...H, dolgu: lin(ctx, 0, -16, 0, 16, [[0, ton(renk, 0.3)], [1, ton(renk, -0.25)]]) });
    ctx.font = '21px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = saydam(INK, 0.55); ctx.strokeText(yazi, 0, 1.6); ctx.fillStyle = '#FFFFFF'; ctx.fillText(yazi, 0, 1);
  };
  const hoparlor = (ctx) => kutle(ctx, yol((q) => { q.moveTo(-22, -7); q.lineTo(-12, -7); q.lineTo(0, -18); q.lineTo(0, 18); q.lineTo(-12, 7); q.lineTo(-22, 7); q.closePath(); }), { ...H, dolgu: KREM(ctx) });

  const IKONLAR = [
    (ctx) => { ctx.lineJoin = 'round'; kutle(ctx, yildizYolu(26, 11.5), { ...H, dolgu: rad(ctx, -6, -8, 2, 0, 0, 27, [[0, '#FFFBD0'], [0.5, '#FFD93E'], [1, '#E9920E']]) }); parlak(ctx, -6, -6, 4.5, 2.2, -0.6, 0.8); },
    (ctx) => { ctx.lineJoin = 'round'; const y = yildizYolu(26, 11.5); kutle(ctx, y, { kontur: 3, golge: 0, isik: 0, dolgu: '#2A3858' }); CZ.icIsik(ctx, y, 'rgba(0,0,0,0.55)', 3, 1.6, 2.2); },
    (ctx) => { // can: denizci kasketi
      const tepe = yol((q) => { q.moveTo(-23, 5); q.bezierCurveTo(-28, -15, -12, -20, 0, -20); q.bezierCurveTo(12, -20, 28, -15, 23, 5); q.quadraticCurveTo(0, -2, -23, 5); q.closePath(); });
      kutle(ctx, tepe, { ...H, golge: 0.3, isik: 0, dolgu: lin(ctx, -14, -20, 12, 6, [[0, '#FFFFFF'], [1, '#C4D2E6']]) });
      kutle(ctx, yol((q) => { q.moveTo(-23.5, 3.5); q.quadraticCurveTo(0, -3.6, 23.5, 3.5); q.lineTo(22.5, 12.5); q.quadraticCurveTo(0, 5.4, -22.5, 12.5); q.closePath(); }), { ...H, kontur: 2.8, dolgu: lin(ctx, 0, -3, 0, 12, [[0, '#3C5494'], [1, '#111A36']]) });
      kutle(ctx, daire(0, 3.4, 5), { kontur: 2.2, golge: 0.3, isik: 0.3, yumusak: 1.4, kay: 0.9, dolgu: rad(ctx, -1.5, 2, 0.5, 0, 3.4, 5.2, [[0, '#FFF2B8'], [0.6, '#F2C14E'], [1, '#9A6A14']]) });
      parlak(ctx, -9, -13, 7, 2.6, -0.3, 0.9);
    },
    (ctx) => { // saat
      kutle(ctx, kutu2(-5, -27, 10, 7, 2), { ...H, kontur: 2.6, dolgu: '#F2C14E' });
      kutle(ctx, daire(0, 3, 22), { ...H, dolgu: lin(ctx, -20, -18, 20, 24, [[0, '#FFF2B8'], [0.5, '#F2C14E'], [1, '#9A6A14']]) });
      const ic = daire(0, 3, 16.5); kutle(ctx, ic, { kontur: 2.2, golge: 0, isik: 0, dolgu: '#FFFDF2' }); CZ.icIsik(ctx, ic, 'rgba(10,12,40,0.4)', 2.6, 1.4, 1.8);
      cizgi(ctx, INK, 3.4, () => { ctx.moveTo(0, 3); ctx.lineTo(0, -8.5); ctx.moveTo(0, 3); ctx.lineTo(8, 7); }); nokta(ctx, '#E23B2E', [[0, 3, 2.4]]);
    },
    (ctx) => { // düşman: minik yengeç
      [-1, 1].forEach((s) => { serit(ctx, [[s * 14, 2], [s * 23, -6]], 4, '#DD3423', { kontur: 2 }); kutle(ctx, daire(s * 24, -10, 6.5), { ...H, kontur: 2.6, yumusak: 2, kay: 1.2, dolgu: '#EF3E2B' }); [[s * 12, 12, s * 22, 19], [s * 8, 15, s * 14, 23]].forEach(([a, b, c, d]) => serit(ctx, [[a, b], [c, d]], 3.2, '#DD3423', { kontur: 1.8 })); });
      kutle(ctx, elips(0, 5, 20, 14.5), { ...H, dolgu: rad(ctx, -7, -2, 2, 0, 5, 22, [[0, '#FF9A78'], [0.5, '#EF3E2B'], [1, '#A3170F']]) });
      [-1, 1].forEach((s) => CZ.goz(ctx, s * 7.5, -9, 6.5, [-s * 0.2, 0.3], { kapak: { aci: s * -0.36, renk: '#EF3E2B' } }));
      cizgi(ctx, INK, 2.6, () => { ctx.moveTo(-6, 11); ctx.quadraticCurveTo(0, 6.5, 6, 11); });
    },
    (ctx) => { // bomba
      const f = yol((q) => { q.moveTo(8, -15); q.quadraticCurveTo(12, -25, 20, -22); }); serit(ctx, f, 3, '#D9B98A', { kontur: 1.6 });
      kutle(ctx, daire(0, 5, 19.5), { ...H, golge: 0.5, isik: 0.25, yumusak: 6, kay: 3.4, dolgu: rad(ctx, -7, -3, 1.5, 0, 5, 20.5, [[0, '#8794B5'], [0.28, '#3B4868'], [0.7, '#1B2540'], [1, '#090F1E']]) });
      ctx.save(); ctx.translate(7.5, -13.5); ctx.rotate(0.42); kutle(ctx, kutu2(-6.5, -4, 13, 7.5, 2.4), { ...H, kontur: 2.4, yumusak: 1.4, kay: 0.9, dolgu: lin(ctx, -6.5, 0, 6.5, 0, [[0, '#FFE9A0'], [0.45, '#F0B93E'], [1, '#9A6A14']]) }); ctx.restore();
      CZ.yildiz(ctx, 21, -23, 6, 6.5, 2.6, 0.2); CZ.dolgu(ctx, '#FFB02E', 1.8); nokta(ctx, '#FFFBE0', [[21, -23, 2]]);
      parlak(ctx, -8.5, -4, 5.6, 2.8, -0.7, 0.85);
    },
    (ctx) => { // ateş
      kutle(ctx, yol((q) => { q.moveTo(0, -27); q.bezierCurveTo(22, -6, 21, 24, 0, 24); q.bezierCurveTo(-22, 24, -19, 3, -9, -6); q.quadraticCurveTo(-5, -15, 0, -27); q.closePath(); }), { ...H, dolgu: lin(ctx, 0, -27, 0, 24, [[0, '#FFB02E'], [1, '#E0381A']]) });
      ctx.fillStyle = lin(ctx, 0, -6, 0, 20, [[0, '#FFF6C0'], [1, '#FFD23E']]); ctx.fill(yol((q) => { q.moveTo(1, -7); q.bezierCurveTo(12, 5, 10, 19.5, 0, 19.5); q.bezierCurveTo(-10, 19.5, -9, 6, 1, -7); q.closePath(); }));
    },
    (ctx) => { // bot
      kutle(ctx, yol((q) => { q.moveTo(-13, -24); q.lineTo(4, -24); q.lineTo(4, 2); q.quadraticCurveTo(23, 2, 23, 14); q.lineTo(23, 22); q.lineTo(-13, 22); q.closePath(); }), { ...H, dolgu: lin(ctx, -13, -24, 23, 22, [[0, '#5C8FE8'], [1, '#1E3F8A']]) });
      cizgi(ctx, INK, 2.4, () => { ctx.moveTo(-13, 15); ctx.lineTo(23, 15); }); cizgi(ctx, ak(0.75), 2.4, () => { ctx.moveTo(-8.5, -19); ctx.lineTo(-8.5, 6); });
    },
    (ctx) => { // kupa
      const kulp = () => { ctx.beginPath(); ctx.arc(-15.5, -8, 7.5, 1.2, 4.9); ctx.moveTo(23, -8); ctx.arc(15.5, -8, 7.5, 0, TAU); };
      ctx.strokeStyle = INK; ctx.lineWidth = 9; kulp(); ctx.stroke(); ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 3.6; kulp(); ctx.stroke();
      kutle(ctx, yol((q) => { q.moveTo(-15, -22); q.lineTo(15, -22); q.quadraticCurveTo(15, 3, 4, 7); q.lineTo(4, 14); q.lineTo(11, 14); q.lineTo(11, 22); q.lineTo(-11, 22); q.lineTo(-11, 14); q.lineTo(-4, 14); q.lineTo(-4, 7); q.quadraticCurveTo(-15, 3, -15, -22); q.closePath(); }), { ...H, dolgu: lin(ctx, -15, 0, 15, 0, [[0, '#FFF2B8'], [0.45, '#F2C14E'], [1, '#9A6A14']]) });
      CZ.yildiz(ctx, 0, -9, 5, 6.5, 2.8); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    },
    (ctx) => { // kilit
      cizgi(ctx, INK, 11, () => ctx.arc(0, -8, 10.5, Math.PI, 0)); cizgi(ctx, '#B9C6D6', 5, () => ctx.arc(0, -8, 10.5, Math.PI, 0));
      kutle(ctx, kutu2(-18, -7, 36, 29, 7), { ...H, dolgu: lin(ctx, -18, -7, 18, 22, [[0, '#C9D6E6'], [1, '#6C7E96']]) });
      nokta(ctx, INK, [[0, 5, 4.4]]); ctx.fillStyle = INK; ctx.fillRect(-1.8, 5, 3.6, 9);
    },
    (ctx) => { hoparlor(ctx); cizgi(ctx, INK, 7.5, () => { ctx.arc(2, 0, 11, -0.9, 0.9); ctx.moveTo(15.5, -15.5); ctx.arc(2, 0, 21, -0.85, 0.85); }); cizgi(ctx, '#FFF4D6', 3, () => { ctx.arc(2, 0, 11, -0.9, 0.9); ctx.moveTo(15.5, -15.5); ctx.arc(2, 0, 21, -0.85, 0.85); }); },
    (ctx) => { ctx.save(); ctx.globalAlpha = 0.75; hoparlor(ctx); ctx.restore(); const x = () => { ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(24, 9); ctx.moveTo(24, -9); ctx.lineTo(8, 9); }; ctx.strokeStyle = INK; ctx.lineWidth = 8.5; x(); ctx.stroke(); ctx.strokeStyle = '#FF5A4A'; ctx.lineWidth = 4; x(); ctx.stroke(); },
    (ctx) => { const k = () => { ctx.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { ctx.moveTo(sx * 22, sy * 9); ctx.lineTo(sx * 22, sy * 22); ctx.lineTo(sx * 9, sy * 22); }); }; ctx.strokeStyle = INK; ctx.lineWidth = 10; k(); ctx.stroke(); ctx.strokeStyle = '#FFF4D6'; ctx.lineWidth = 4.6; k(); ctx.stroke(); },
    (ctx) => { [-13.5, 4.5].forEach((x) => kutle(ctx, kutu2(x, -21, 9, 42, 3.5), { ...H, dolgu: KREM(ctx) })); },
    (ctx) => bayrak(ctx, '#2F5FC8', 'EN'),
    (ctx) => bayrak(ctx, '#E0303A', 'TR'),
  ];

  // ---------- dokunmatik tuşlar ----------
  const TUSLAR = {
    touch_bomb: { renk: '#F0682A', ciz: (ctx) => { ctx.scale(0.78, 0.78); ctx.translate(-2, 2); IKONLAR[5](ctx); } },
    touch_remote: { renk: '#B8324A', ciz(ctx) {
      serit(ctx, [[5, -6], [10, -17]], 2.4, '#DCE6F2', { kontur: 1.6 }); kutle(ctx, daire(10, -17, 3.2), { kontur: 2, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6, dolgu: '#FFE27A' });
      kutle(ctx, kutu2(-13, -4, 26, 19, 4), { ...H, kontur: 2.6, dolgu: lin(ctx, -13, -4, 13, 15, [[0, '#D9A05A'], [1, '#7A4A1A']]) });
      kutle(ctx, kutu2(-7.5, -11, 15, 9, 3), { ...H, kontur: 2.4, yumusak: 1.6, kay: 1, dolgu: lin(ctx, 0, -11, 0, -2, [[0, '#FF8A7A'], [1, '#C4261E']]) });
      nokta(ctx, '#FFE27A', [[-7, 8, 1.8], [0, 8, 1.8], [7, 8, 1.8]]);
    } },
    touch_pause: { renk: '#3E6FB8', ciz: (ctx) => { ctx.scale(0.62, 0.62); IKONLAR[13](ctx); } },
  };
  function tus(ctx, t) {
    const dis = daire(0, 0, 29.5), ic = daire(0, 0, 24.5);
    ctx.globalAlpha = 0.94;
    kutle(ctx, dis, { dolgu: lin(ctx, -22, -24, 22, 26, [[0, ton(t.renk, 0.55)], [0.5, t.renk], [1, ton(t.renk, -0.5)]]), kontur: 2.4, golge: 0.45, isik: 0.5, yumusak: 3, kay: 1.8 });
    kutle(ctx, ic, { dolgu: rad(ctx, -7, -9, 2, 0, 0, 26, [[0, ton(t.renk, 0.3)], [0.6, ton(t.renk, -0.12)], [1, ton(t.renk, -0.5)]]), kontur: 1.6, ink: saydam(INK, 0.7), golge: 0, isik: 0 });
    CZ.icIsik(ctx, ic, 'rgba(8,10,30,0.55)', 4, 1.6, 2.4);
    icinde(ctx, ic, () => { ctx.fillStyle = ak(0.2); ctx.beginPath(); ctx.ellipse(0, -18, 24, 13, 0, 0, TAU); ctx.fill(); });
    ctx.globalAlpha = 1;
    ctx.save(); t.ciz(ctx); ctx.restore();
    cizgi(ctx, ak(0.55), 1.6, () => ctx.arc(0, 0, 27, Math.PI * 1.1, Math.PI * 1.45));
  }

  /** Ses düğmesinin 3 durumu: hepsi açık, müzik kapalı (üstü çizili nota), hepsi kapalı */
  const SES = [
    IKONLAR[10],
    (ctx) => {
      ctx.save(); ctx.translate(-5, 0); hoparlor(ctx); ctx.restore();
      const nota = () => { ctx.beginPath(); ctx.moveTo(15, 9); ctx.lineTo(15, -12); ctx.lineTo(24, -15); ctx.lineTo(24, 5); };
      ctx.strokeStyle = INK; ctx.lineWidth = 7; nota(); ctx.stroke(); ctx.strokeStyle = '#FFF4D6'; ctx.lineWidth = 3; nota(); ctx.stroke();
      [[11.5, 10], [20.5, 6]].forEach(([x, y]) => kutle(ctx, elips(x, y, 4.6, 3.6, -0.4), { kontur: 2.2, golge: 0.3, isik: 0.3, yumusak: 1.2, kay: 0.8, dolgu: '#FFF4D6' }));
      const cizik = () => { ctx.beginPath(); ctx.moveTo(4, -19); ctx.lineTo(28, 17); };
      ctx.strokeStyle = INK; ctx.lineWidth = 8.5; cizik(); ctx.stroke(); ctx.strokeStyle = '#FF5A4A'; ctx.lineWidth = 4; cizik(); ctx.stroke();
    },
    IKONLAR[11],
  ];

  CZ.arayuzSayfalari = () => {
    const ses = CZ.sayfa('sound_states', SES.length, 1, 96);
    SES.forEach((fn, i) => CZ.hucre(ses, i, 0, (c) => { c.save(); fn(c); c.restore(); }, true));
    const ctx = CZ.sayfa('hud_icons', IKONLAR.length, 1, 96);
    IKONLAR.forEach((fn, i) => CZ.hucre(ctx, i, 0, (c) => { c.save(); fn(c); c.restore(); }, true));
    Object.entries(TUSLAR).forEach(([id, t]) => { const c = CZ.sayfa(id, 1, 1, 256); CZ.hucre(c, 0, 0, (x) => tus(x, t), true); });
  };
})();
