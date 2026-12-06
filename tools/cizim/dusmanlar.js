/* Düşmanlar. Her düşman tek bir çizicidir: ciz(ctx, { yon, kare, durum }, palet)
   yon: 'down' | 'up' | 'left' | 'right'   kare: 0..3   durum: 'yuru' | 'bekle' | 'vuruldu'
   Hücre merkezli çizilir: zemin y=+25, hücre sınırı ±32. Doğma ve yenilme efektleri ortaktır.
   Sayfa (8 sütun x 4 satır): 0: aşağı x4, yukarı x4 | 1: sola x4, sağa x4 | 2: bekleme x4, doğma x4 | 3: yenilme x8
   Yeni düşman = DUSMANLAR'a kayıt (+ gerekiyorsa CIZICILER'e çizici). */
(() => {
  const { INK, lin, rad, ton, saydam, kutle, icinde, kutu2, daire, elips, yol, egri, serit, goz, parlak, TAU } = CZ;
  const ak = (a) => `rgba(255,255,255,${a})`;
  const koyu = (a) => `rgba(10,14,38,${a})`;
  const cizgi = (ctx, renk, lw, fn) => { ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.beginPath(); fn(); ctx.stroke(); };
  const nokta = (ctx, renk, liste) => { ctx.fillStyle = renk; liste.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); };
  const olcek = (ctx, s) => { ctx.translate(0, 25); ctx.scale(s, s); ctx.translate(0, -25); }; // zemine basarak küçült
  const hal = (o) => ({ yurur: o.durum === 'yuru', vuruldu: o.durum === 'vuruldu', bekler: o.durum === 'bekle', yan: o.yon === 'left' ? -1 : o.yon === 'right' ? 1 : 0, arka: o.yon === 'up', kirp: o.durum === 'bekle' && o.kare === 1 });
  const govdeDolgu = (ctx, P, x, y, r) => rad(ctx, x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.15, [[0, P.acik], [0.5, P.govde], [1, P.koyu]]);
  /** Ağız: gülümseme / somurtma / şaşkın "o" */
  const agiz = (ctx, x, y, w, egim, vuruldu, renk = '#5A0A1E') => {
    if (vuruldu) { kutle(ctx, elips(x, y + 0.5, w * 0.5, w * 0.62), { dolgu: renk, kontur: 1.8, golge: 0, isik: 0 }); return; }
    cizgi(ctx, INK, 2, () => { ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + egim, x + w, y); });
  };

  const CIZICILER = {
    // ---------------- DENİZANASI: çanı büzülüp açılarak zıplar ----------------
    denizanasi(ctx, o, P) {
      const { yurur, vuruldu, bekler, yan, arka, kirp } = hal(o), k = o.kare;
      const nab = yurur ? [0.2, 1, -0.2, -1][k] : bekler ? [0, 0.35, 0, -0.35][k] : 0.7;
      olcek(ctx, 0.92);
      ctx.translate(0, yurur ? [0, -1.5, -4.5, -2.5][k] : 0);
      if (yan) ctx.rotate(yan * 0.1);
      const rx = 16.5 + nab * 2, ry = 23.5 - nab * 2.6, by = 6.5, ty = by - ry, boy = 3.7 - nab * 0.6;
      for (let i = 0; i < 5; i++) { // dokunaçlar
        const x0 = -rx * 0.7 + (i * rx * 1.4) / 4, kalin = i === 1 || i === 3, pts = [[x0, by - 2]];
        for (let j = 1; j <= 4; j++) pts.push([x0 + Math.sin(k * 1.57 + j * 1.25 + i * 0.9) * (1.4 + j * 0.55) - yan * j * 1.7, by + j * boy + (kalin ? 0 : j * 0.35)]);
        serit(ctx, egri(pts, false), kalin ? 3.4 : 2.1, kalin ? P.acik : P.dokunac, { kontur: 1.25, isik: kalin ? ak(0.7) : null });
      }
      const can = yol((q) => {
        q.moveTo(-rx, by - 1);
        q.bezierCurveTo(-rx * 1.04, ty + ry * 0.3, -rx * 0.66, ty, 0, ty);
        q.bezierCurveTo(rx * 0.66, ty, rx * 1.04, ty + ry * 0.3, rx, by - 1);
        const w = (rx * 2) / 5;
        for (let i = 0; i < 5; i++) q.quadraticCurveTo(rx - i * w - w / 2, by + 5.4, rx - (i + 1) * w, by - 1);
        q.closePath();
      });
      kutle(ctx, can, { dolgu: govdeDolgu(ctx, P, 0, by - 9, rx * 1.1), kontur: 2.6, golge: 0.5, isik: 0.5, yumusak: 5, kay: 3 });
      icinde(ctx, can, () => {
        ctx.fillStyle = rad(ctx, 0, by - 3, 1, 0, by - 3, rx * 0.85, [[0, ak(0.4)], [1, ak(0)]]); ctx.fillRect(-32, -32, 64, 64); // jöle ışıltısı
        cizgi(ctx, saydam(P.acik, 0.8), 2.6, () => { ctx.moveTo(-rx, by - 5.5); ctx.quadraticCurveTo(0, by - 2.5, rx, by - 5.5); });
        nokta(ctx, saydam(P.acik, 0.85), arka ? [[-8, ty + 9, 3], [7, ty + 7, 2.6], [0, ty + 15, 2.2], [11, ty + 15, 1.8], [-11, ty + 17, 1.6], [3, ty + 4, 1.4]] : [[10, ty + 7, 2.4], [13.5, ty + 12.5, 1.5], [5.5, ty + 4.2, 1.3]]);
        cizgi(ctx, ak(0.85), 2.6, () => ctx.ellipse(0, by - 3, rx - 4, ry - 7, 0, Math.PI * 1.1, Math.PI * 1.38));
        nokta(ctx, ak(0.9), [[-rx + 5.2, by - 6.5, 1.3]]);
      });
      if (arka) return;
      const fx = yan * 4.6, fy = by - 11 + nab * 0.6, ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : {};
      goz(ctx, fx - 6.4, fy, yan > 0 ? 4.5 : 5.2, yan ? [yan * 0.75, 0.15] : [0.2, 0.3], ek);
      goz(ctx, fx + 6.4, fy, yan < 0 ? 4.5 : 5.2, yan ? [yan * 0.75, 0.15] : [-0.2, 0.3], ek);
      ctx.fillStyle = saydam('#FF3D8E', 0.42); ctx.beginPath(); ctx.ellipse(fx - 11, fy + 5, 2.6, 1.6, 0, 0, TAU); ctx.ellipse(fx + 11, fy + 5, 2.6, 1.6, 0, 0, TAU); ctx.fill();
      agiz(ctx, fx, fy + 5.4, 3.2, 3.4, vuruldu, '#7A1648');
    },

    // ---------------- YENGEÇ (ve zırhlı türevi) ----------------
    yengec(ctx, o, P) {
      const { yurur, vuruldu, bekler, yan, arka, kirp } = hal(o), k = o.kare;
      const cy = 5 + (yurur ? [0, -1.7, 0, -1.7][k] : bekler ? [0, -0.6, 0, 0][k] : -1);
      const adim = (i) => (yurur ? ((k + i) % 2 === 0 ? 1 : -1) : 0);
      const snap = o.snap ?? (yurur ? [0.15, 0.9, 0.15, 0.55][k] : vuruldu ? 1 : [0.2, 0.2, 0.7, 0.2][k]); // o.snap: sahnede kıskaç açıklığı
      olcek(ctx, 0.86);
      const bacak = (a, b, c, uzak) => serit(ctx, [a, b, c], 3.2, uzak ? P.koyu : P.bacak, { kontur: 1.4, isik: uzak ? null : ak(0.45), golge: uzak ? null : saydam(P.koyu, 0.8) });
      const kiskac = (s, acik) => { // (0,0) bilek, +x'e bakar
        ctx.save(); ctx.scale(s, s);
        [[1, 0.05 + acik * 0.15], [-1, 0.1 + acik * 0.55]].forEach(([is, ac]) => {
          ctx.save(); ctx.rotate(is * ac);
          const c = yol((q) => { q.moveTo(1, is * 1.2); q.quadraticCurveTo(5, is * 9.5, 15.5, is * 4.2); q.quadraticCurveTo(9, is * 3.4, 6, is * 0.4); q.closePath(); });
          kutle(ctx, c, { dolgu: lin(ctx, 0, 0, 15, 0, [[0, P.govde], [0.55, P.govde], [0.56, P.uc], [1, ton(P.uc, 0.3)]]), kontur: 2.2, golge: 0.35, isik: 0.3, yumusak: 1.6, kay: 1 });
          ctx.restore();
        });
        kutle(ctx, elips(0, 0, 7.4, 6.6), { dolgu: govdeDolgu(ctx, P, 0, 0, 7.5), kontur: 2.3, golge: 0.5, isik: 0.45, yumusak: 2.6, kay: 1.6 });
        parlak(ctx, -2.2, -3, 2.6, 1.3, -0.5, 0.6);
        if (P.zirh) nokta(ctx, P.percin, [[2.5, 2, 1.1]]);
        ctx.restore();
      };
      const kol = (omuz, bilek, aci, s, acik) => { serit(ctx, [omuz, bilek], 3.6, P.bacak, { kontur: 1.4 }); ctx.save(); ctx.translate(bilek[0], bilek[1]); ctx.rotate(aci); kiskac(s, acik); ctx.restore(); };
      const kabuk = (w, yuzX) => {
        const y = yol((q) => { q.moveTo(-20.5 * w, cy + 1); q.bezierCurveTo(-19 * w, cy - 9, -11 * w, cy - 14.5, 0, cy - 14.5); q.bezierCurveTo(11 * w, cy - 14.5, 19 * w, cy - 9, 20.5 * w, cy + 1); q.bezierCurveTo(19 * w, cy + 9, 11 * w, cy + 13.5, 0, cy + 13.5); q.bezierCurveTo(-11 * w, cy + 13.5, -19 * w, cy + 9, -20.5 * w, cy + 1); q.closePath(); });
        kutle(ctx, y, { dolgu: govdeDolgu(ctx, P, 0, cy, 22), kontur: 2.6, golge: 0.55, isik: 0.5, yumusak: 5.5, kay: 3.2 });
        icinde(ctx, y, () => {
          if (arka) {
            cizgi(ctx, saydam(P.koyu, 0.7), 1.6, () => { ctx.moveTo(0, cy - 13); ctx.lineTo(0, cy + 12); ctx.moveTo(-13, cy - 8); ctx.quadraticCurveTo(-6, cy - 2, -13, cy + 7); ctx.moveTo(13, cy - 8); ctx.quadraticCurveTo(6, cy - 2, 13, cy + 7); });
            nokta(ctx, P.zirh ? P.percin : saydam(P.acik, 0.8), [[-8, cy - 7, 2], [8, cy - 7, 2], [-6, cy + 4, 1.6], [6, cy + 4, 1.6], [-15, cy, 1.3], [15, cy, 1.3]]);
          } else {
            kutle(ctx, elips(yuzX, cy + 14.5, 15, 8.2), { dolgu: lin(ctx, 0, cy + 6, 0, cy + 14, [[0, P.karin], [1, ton(P.karin, -0.22)]]), kontur: 1.3, ink: saydam(P.koyu, 0.8), golge: 0, isik: 0 });
            nokta(ctx, P.zirh ? P.percin : saydam(P.acik, 0.85), [[12 + yuzX * 0.3, cy - 7, 1.9], [15.5 + yuzX * 0.3, cy - 2.5, 1.3], [8.5 + yuzX * 0.3, cy - 10.5, 1.1]]);
            if (P.zirh) cizgi(ctx, saydam(P.koyu, 0.8), 1.4, () => { ctx.moveTo(-20, cy - 5); ctx.quadraticCurveTo(0, cy - 9.5, 20, cy - 5); });
          }
          parlak(ctx, -9, cy - 8.5, 6, 2.5, -0.45, 0.62); nokta(ctx, ak(0.6), [[-15.5, cy - 3.5, 1.3]]);
        });
      };
      const sap = (a, b) => serit(ctx, [a, b], 2.8, P.govde, { kontur: 1.3 });
      const gozEk = (aci) => (vuruldu ? { carpi: true } : kirp ? { kapali: true } : { kapak: { aci, renk: P.govde }, iris: P.iris, ak: P.gozAk });

      if (yan) {
        ctx.save(); if (yan > 0) ctx.scale(-1, 1); // sola bakan çizilir, sağ için aynalanır
        for (let i = 0; i < 3; i++) { const x = 2 + i * 6.5, s = adim(i + 1), l = Math.max(0, s) * 2.5; bacak([x, cy + 6], [x + 5 + s * 1.5, cy + 12 - l], [x + 8 + s * 3, cy + 19 - l], true); }
        kol([10, cy - 5], [17, cy - 12 - snap * 1.5], -1.15, 0.72, snap * 0.6);
        for (let i = 0; i < 3; i++) { const x = -11 + i * 8, s = adim(i), l = Math.max(0, s) * 3; bacak([x, cy + 8], [x - 4 + s * 2.2, cy + 14 - l], [x - 6.5 + s * 4.5, cy + 20.5 - l]); }
        kabuk(0.94, -5);
        sap([-11, cy - 11], [-13, cy - 18.5]); sap([-1, cy - 13], [-1.5, cy - 20]);
        goz(ctx, -1.5, cy - 21.5, 4.6, [-0.9, 0.1], gozEk(-0.3)); goz(ctx, -13.5, cy - 20.5, 5.4, [-0.9, 0.1], gozEk(0.34));
        cizgi(ctx, INK, 2, () => { ctx.moveTo(-15, cy + 3.4); ctx.quadraticCurveTo(-10.5, cy - 0.2, -5, cy + 2.6); });
        kutle(ctx, yol((q) => { q.moveTo(-12.2, cy + 1.3); q.lineTo(-11.2, cy + 4.2); q.lineTo(-9.6, cy + 1); q.closePath(); }), { dolgu: '#FFFFFF', kontur: 1.2, golge: 0, isik: 0 });
        const uz = o.uzat || 0; // sahnede: öndeki kıskacı ileri uzatır
        kol([-14, cy + 2], [-21 - uz * 10, cy - 3 - snap * 2 - uz * 3], Math.PI + 0.25 - snap * 0.2 - uz * 0.15, 0.98 + uz * 0.14, snap);
        ctx.restore();
        return;
      }
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        const s = adim(i + (sx > 0 ? 1 : 0)), l = Math.max(0, s);
        bacak([sx * (12 + i * 1.5), cy + 4 + i * 2.6], [sx * (20.5 + i * 0.8 + s * 1.2), cy + 6.5 + i * 3.4 - l * 2.6], [sx * (24 + i * 0.4 + s * 1.6), cy + 13.5 + i * 3.2 - l * 3]);
      }
      const kollar = () => [-1, 1].forEach((sx) => {
        const faz = sx > 0 ? snap : 1 - snap;
        ctx.save(); ctx.scale(sx, 1);
        if (arka) kol([13, cy - 8], [19.5, cy - 15 - faz * 1.5], -1.25, 0.78, faz * 0.7); else kol([15, cy - 2], [22.5, cy - 9 - faz * 2.2], -1.05 - faz * 0.12, 0.96, faz);
        ctx.restore();
      });
      if (arka) {
        kollar();
        [-1, 1].forEach((sx) => { sap([sx * 6.5, cy - 12], [sx * 7.5, cy - 19]); kutle(ctx, daire(sx * 7.8, cy - 21, 5), { dolgu: govdeDolgu(ctx, P, sx * 7.8, cy - 21, 5), kontur: 2, golge: 0.4, isik: 0.4, yumusak: 2, kay: 1.2 }); });
        kabuk(1, 0);
        return;
      }
      kabuk(1, 0);
      sap([-6.5, cy - 12], [-7.5, cy - 19]); sap([6.5, cy - 12], [7.5, cy - 19]);
      goz(ctx, -7.8, cy - 21, 5.3, [0.25, 0.35], gozEk(0.36)); goz(ctx, 7.8, cy - 21, 5.3, [-0.25, 0.35], gozEk(-0.36));
      if (P.zirh) { // ağız yerine pirinç ızgara
        const iz = kutu2(-6.5, cy - 1, 13, 7, 2);
        kutle(ctx, iz, { dolgu: lin(ctx, 0, cy - 1, 0, cy + 6, [[0, ton(P.percin, 0.3)], [1, ton(P.percin, -0.3)]]), kontur: 1.8, golge: 0.3, isik: 0.4, yumusak: 1.2, kay: 0.8 });
        cizgi(ctx, INK, 1.3, () => { [-3, 0, 3].forEach((x) => { ctx.moveTo(x, cy); ctx.lineTo(x, cy + 5); }); });
      } else {
        agiz(ctx, 0, cy + 3.6, 6.5, -5, vuruldu);
        if (!vuruldu) kutle(ctx, yol((q) => { q.moveTo(1.4, cy + 0.9); q.lineTo(2.9, cy + 4.3); q.lineTo(4.4, cy + 1.9); q.closePath(); }), { dolgu: '#FFFFFF', kontur: 1.2, golge: 0, isik: 0 });
        ctx.fillStyle = saydam('#FFB199', 0.55); ctx.beginPath(); ctx.ellipse(-12.5, cy - 0.5, 2.8, 1.7, 0, 0, TAU); ctx.ellipse(12.5, cy - 0.5, 2.8, 1.7, 0, 0, TAU); ctx.fill();
      }
      kollar();
    },

    // ---------------- FIÇI HAYDUT: fıçının içinden bakan bandanalı haydut ----------------
    fici(ctx, o, P) {
      const { yurur, vuruldu, yan, arka, kirp } = hal(o), k = o.kare;
      const bob = yurur ? [0, -1.5, 0, -1.5][k] : 0, sal = yurur ? [1, 0, -1, 0][k] : 0;
      olcek(ctx, 0.93);
      // botlar
      [-1, 1].forEach((sx) => {
        const s = sx * sal, kalk = Math.max(0, s) * 3;
        const bx = yan ? sx * 5 + s * 4 * 1 : sx * 7.5, by = 22.5 - kalk;
        kutle(ctx, elips(bx + (yan ? yan * 1.5 : 0), by, 6, 3.6), { dolgu: lin(ctx, 0, by - 4, 0, by + 4, [[0, '#6A4A32'], [1, '#2E1D12']]), kontur: 2, golge: 0.3, isik: 0.3, yumusak: 1.4, kay: 0.9 });
      });
      ctx.translate(0, bob);
      const eller = (on) => [-1, 1].forEach((sx) => {
        if (yan && (sx === yan) !== on) return; // yandan: uzak el arkada, yakın el önde
        const s = sx * sal, ex = yan ? yan * -2 + s * 5 : sx * 19.5, ey = (yan ? 8 : 6) - Math.abs(s) * 1.5;
        kutle(ctx, daire(ex, ey, 4.2), { dolgu: rad(ctx, ex - 1.5, ey - 1.5, 0.5, ex, ey, 4.4, [[0, '#FFE0B8'], [1, '#D99A62']]), kontur: 2, golge: 0.4, isik: 0.3, yumusak: 1.6, kay: 1 });
      });
      if (!yan) eller(true); else eller(false);
      // fıçı gövdesi
      const g = yol((q) => { q.moveTo(-13, -11); q.bezierCurveTo(-19.5, -2, -19.5, 10, -13.5, 19.5); q.lineTo(13.5, 19.5); q.bezierCurveTo(19.5, 10, 19.5, -2, 13, -11); q.closePath(); });
      kutle(ctx, g, { dolgu: lin(ctx, -18, 0, 18, 0, [[0, ton(P.govde, -0.25)], [0.32, P.acik], [0.62, P.govde], [1, P.koyu]]), kontur: 2.6, golge: 0.5, isik: 0.3, yumusak: 4.5, kay: 2.8 });
      icinde(ctx, g, () => {
        [-9, -3, 3, 9].forEach((x) => cizgi(ctx, saydam(P.koyu, 0.8), 1.1, () => { ctx.moveTo(x, -12); ctx.quadraticCurveTo(x * 1.35, 4, x, 20); }));
        [[-4, 0], [12.5, 1]].forEach(([y]) => { // çemberler
          const c = yol((q) => { q.moveTo(-20, y); q.quadraticCurveTo(0, y + 3.4, 20, y); q.lineTo(20, y + 4.6); q.quadraticCurveTo(0, y + 8, -20, y + 4.6); q.closePath(); });
          kutle(ctx, c, { dolgu: lin(ctx, -18, 0, 18, 0, [[0, ton(P.demir, -0.25)], [0.3, ton(P.demir, 0.5)], [1, ton(P.demir, -0.4)]]), kontur: 1.5, golge: 0.2, isik: 0, yumusak: 1.2, kay: 0.7 });
        });
        nokta(ctx, ton(P.demir, 0.8), [[-12, -1.2, 0.9], [0, 0, 0.9], [12, -1.2, 0.9]]);
        parlak(ctx, -10, 6, 2, 7, 0.1, 0.22);
      });
      if (!arka) { // bakış yarığı
        const yx = yan * 6, yw = yan ? 9 : 12.5;
        const yar = kutu2(yx - yw, 1.4, yw * 2, 9.4, 4.4);
        kutle(ctx, yar, { dolgu: '#0E1426', kontur: 2, golge: 0, isik: 0 });
        CZ.icIsik(ctx, yar, 'rgba(0,0,0,0.8)', 2, 0.6, 1.6);
        icinde(ctx, yar, () => {
          [-1, 1].forEach((sx) => {
            const ex = yx + sx * (yan ? 4 : 5.4) + yan * 1.5, ey = 6.2;
            if (vuruldu) { cizgi(ctx, '#FFE27A', 1.7, () => { ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); }); return; }
            if (kirp) { cizgi(ctx, '#FFE27A', 1.6, () => { ctx.moveTo(ex - 2.4, ey); ctx.lineTo(ex + 2.4, ey); }); return; }
            nokta(ctx, 'rgba(255,226,122,0.35)', [[ex, ey, 4.4]]); nokta(ctx, '#FFE27A', [[ex, ey, 2.7]]);
            nokta(ctx, INK, [[ex + (yan || sx * -0.4) * 0.9, ey + 0.4, 1.3]]); nokta(ctx, '#FFFFFF', [[ex - 0.8, ey - 1, 0.6]]);
            cizgi(ctx, '#0E1426', 2.4, () => { ctx.moveTo(ex - 3.4 * sx, ey - 4.2); ctx.lineTo(ex + 3.2 * sx, ey - 2.2); }); // çatık kaş gölgesi
          });
        });
      }
      // bandana
      const dugX = arka ? 0 : yan ? -yan * 13 : 13.5, kp = [0, 1, 0, -1][k];
      const kuyruk = (dx, aci) => { ctx.save(); ctx.translate(dugX, -12.5); ctx.rotate(aci + kp * 0.18); kutle(ctx, yol((q) => { q.moveTo(0, -1.5); q.quadraticCurveTo(dx * 0.5, -5, dx, -2.5 + kp); q.lineTo(dx * 0.95, 3 + kp); q.quadraticCurveTo(dx * 0.5, 1, 0, 2); q.closePath(); }), { dolgu: P.bandana, kontur: 1.8, golge: 0.35, isik: 0.25, yumusak: 1.4, kay: 0.9 }); ctx.restore(); };
      const yonK = arka ? 1 : yan ? -yan : 1;
      kuyruk(yonK * 10, yonK * 0.5); kuyruk(yonK * 9, yonK * 0.05);
      const ban = yol((q) => { q.moveTo(-14.5, -10); q.bezierCurveTo(-14, -24, 14, -24, 14.5, -10); q.quadraticCurveTo(0, -6.5, -14.5, -10); q.closePath(); });
      kutle(ctx, ban, { dolgu: rad(ctx, -5, -19, 1, 0, -13, 17, [[0, ton(P.bandana, 0.35)], [0.6, P.bandana], [1, ton(P.bandana, -0.35)]]), kontur: 2.4, golge: 0.45, isik: 0.4, yumusak: 3, kay: 1.8 });
      icinde(ctx, ban, () => {
        nokta(ctx, ak(0.85), [[-7, -17, 1.3], [1, -19.5, 1.3], [8, -15.5, 1.3], [-2, -13.5, 1.2], [-11, -12, 1.1], [11, -10.5, 1.1]]);
        cizgi(ctx, saydam(ton(P.bandana, -0.5), 0.8), 1.3, () => { ctx.moveTo(-15, -11.6); ctx.quadraticCurveTo(0, -8, 15, -11.6); });
      });
      kutle(ctx, daire(dugX, -12.5, 2.9), { dolgu: ton(P.bandana, 0.1), kontur: 1.8, golge: 0.4, isik: 0.3, yumusak: 1, kay: 0.6 });
      if (yan) eller(true);
    },

    // ---------------- KORSAN FARE ----------------
    fare(ctx, o, P) {
      const { yurur, vuruldu, yan, arka, kirp } = hal(o), k = o.kare;
      const bob = yurur ? [0, -1.4, 0, -1.4][k] : 0, sal = yurur ? [1, 0, -1, 0][k] : 0;
      olcek(ctx, 0.94);
      const kuyruk = () => { const kx = yan ? -yan : 1, w = [0, 1.6, 0, -1.6][k]; serit(ctx, egri([[kx * 6, 15], [kx * 15, 17], [kx * 21, 10 + w], [kx * 19, 1 + w], [kx * 24, -3 + w]], false), 2.6, P.pembe, { kontur: 1.4, isik: ak(0.5) }); };
      if (!arka) kuyruk();
      [-1, 1].forEach((sx) => { // ayaklar
        const s = sx * sal, fx = yan ? sx * 3.5 + s * 4 + yan * 2 : sx * 6;
        kutle(ctx, elips(fx, 23 - Math.max(0, s) * 2.6, 5.2, 3), { dolgu: P.pembe, kontur: 1.9, golge: 0.3, isik: 0.3, yumusak: 1.2, kay: 0.8 });
      });
      ctx.translate(0, bob);
      const kolCiz = (sx) => { const s = sx * sal, ax = yan ? yan * -1 + s * 4.5 : sx * 10.5, ay = 9; serit(ctx, [[ax, ay], [ax + (yan ? s * 2 : sx * 3.5), ay + 6.5 - Math.abs(s)]], 3.4, P.govde, { kontur: 1.4 }); kutle(ctx, daire(ax + (yan ? s * 2.4 : sx * 4), ay + 7.5 - Math.abs(s), 2.6), { dolgu: P.pembe, kontur: 1.6, golge: 0.3, isik: 0.3, yumusak: 1, kay: 0.6 }); };
      if (yan) kolCiz(-yan); else { kolCiz(-1); kolCiz(1); }
      // çizgili gömlek
      const gom = yol((q) => { q.moveTo(-9.5, 5); q.quadraticCurveTo(-12.5, 13, -10.5, 20.5); q.quadraticCurveTo(0, 23.5, 10.5, 20.5); q.quadraticCurveTo(12.5, 13, 9.5, 5); q.closePath(); });
      kutle(ctx, gom, { dolgu: '#F6F8FC', kontur: 2.3, golge: 0.45, isik: 0.2, yumusak: 3, kay: 1.8 });
      icinde(ctx, gom, () => { [8.5, 13.5, 18.5].forEach((y) => cizgi(ctx, P.cizgi, 2.6, () => { ctx.moveTo(-14, y); ctx.quadraticCurveTo(0, y + 2.2, 14, y); })); CZ.icIsik(ctx, gom, koyu(0.4), 3, -1.8, -2); });
      if (yan) kolCiz(yan);
      // kulaklar + kafa
      const hx = yan * 3, hy = -7;
      const kulak = (sx, s = 1) => { const ex = hx + sx * 12.5, ey = hy - 10.5; kutle(ctx, daire(ex, ey, 7 * s), { dolgu: govdeDolgu(ctx, P, ex, ey, 7), kontur: 2.3, golge: 0.4, isik: 0.3, yumusak: 2, kay: 1.2 }); if (!arka) kutle(ctx, daire(ex + sx * 0.4, ey + 0.6, 4.2 * s), { dolgu: P.pembe, kontur: 0, golge: 0.35, isik: 0, yumusak: 1.6, kay: 1 }); };
      if (yan) { kulak(-yan, 0.82); } else { kulak(-1); kulak(1); }
      const kafa = elips(hx, hy, 15.5, 13.2);
      kutle(ctx, kafa, { dolgu: govdeDolgu(ctx, P, hx, hy, 15), kontur: 2.6, golge: 0.5, isik: 0.45, yumusak: 5, kay: 3 });
      if (yan) kulak(yan);
      const bant = () => cizgi(ctx, '#161A26', 2.2, () => { ctx.moveTo(hx - 15, hy - 3.5); ctx.quadraticCurveTo(hx, hy - 15, hx + 15, hy - 5.5); });
      if (arka) { icinde(ctx, kafa, bant); kutle(ctx, daire(hx, hy - 9.5, 2.4), { dolgu: '#161A26', kontur: 1.4, golge: 0, isik: 0 }); parlak(ctx, hx - 6, hy - 6, 5, 2.2, -0.4, 0.3); kuyruk(); return; }
      icinde(ctx, kafa, bant);
      const fx = hx + yan * 5.5;
      // burun bölgesi
      const bur = elips(fx + yan * 4, hy + 5.2, yan ? 8.5 : 8, 5.8);
      kutle(ctx, bur, { dolgu: P.acik, kontur: 1.6, ink: saydam(P.koyu, 0.9), golge: 0.3, isik: 0.3, yumusak: 2, kay: 1.2 });
      const nx = fx + yan * 9.5, ny = hy + 2.4;
      kutle(ctx, elips(nx, ny, 3, 2.3), { dolgu: rad(ctx, nx - 1, ny - 1, 0.3, nx, ny, 3, [[0, '#FFC2D0'], [1, '#E0607E']]), kontur: 1.6, golge: 0.3, isik: 0, yumusak: 1, kay: 0.6 });
      if (vuruldu) kutle(ctx, elips(fx + yan * 4, hy + 8, 2.6, 3), { dolgu: '#5A0A1E', kontur: 1.6, golge: 0, isik: 0 });
      else {
        cizgi(ctx, INK, 1.7, () => { ctx.moveTo(nx, ny + 2.3); ctx.lineTo(nx, ny + 4.4); ctx.moveTo(nx - 3.6, ny + 5.6); ctx.quadraticCurveTo(nx - 1.4, ny + 6.6, nx, ny + 4.4); ctx.quadraticCurveTo(nx + 1.4, ny + 6.6, nx + 3.6, ny + 5.6); });
        kutle(ctx, kutu2(nx - 1.9, ny + 5.4, 3.8, 3.2, 0.8), { dolgu: '#FFFFFF', kontur: 1.2, golge: 0, isik: 0 }); cizgi(ctx, INK, 0.9, () => { ctx.moveTo(nx, ny + 5.6); ctx.lineTo(nx, ny + 8.4); });
      }
      [-1, 1].forEach((sx) => { if (yan && sx === -yan) return; cizgi(ctx, saydam(INK, 0.75), 0.9, () => { [[-1.5, -1], [0.5, 1.6]].forEach(([dy, e]) => { ctx.moveTo(fx + yan * 4 + sx * 6, hy + 5 + dy); ctx.lineTo(fx + yan * 4 + sx * 14.5, hy + 4 + dy + e); }); }); });
      // gözler: bir göz sağlam, biri bantlı (sola bakarken sağlam, sağa bakarken bantlı göz görünür)
      const ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : { kapak: { aci: 0.25, renk: P.govde } };
      const saglam = (x) => goz(ctx, x, hy - 3.4, 4.4, [yan * 0.7, 0.2], ek);
      const bantli = (x) => { kutle(ctx, elips(x, hy - 3.6, 4.6, 4.9, 0.12), { dolgu: lin(ctx, x - 4, hy - 8, x + 4, hy + 1, [[0, '#3A4152'], [1, '#0E1220']]), kontur: 1.8, golge: 0.3, isik: 0.3, yumusak: 1.2, kay: 0.8 }); nokta(ctx, ak(0.55), [[x - 1.6, hy - 5.4, 0.9]]); };
      if (yan < 0) saglam(fx + 2.5); else if (yan > 0) bantli(fx - 2.5); else { saglam(-6.3); bantli(6.3); }
      parlak(ctx, hx - 7, hy - 8, 4.6, 2, -0.5, 0.35);
    },

    // ---------------- AHTAPOT: bahriyeli şapkalı, sinsi bakışlı ----------------
    ahtapot(ctx, o, P) {
      const { yurur, vuruldu, yan, arka, kirp } = hal(o), k = o.kare;
      const bob = yurur ? [0, -1.2, 0.6, -1.2][k] : 0;
      olcek(ctx, 0.93);
      // kollar: parmak ucunda sinsi yürüyüş
      const dok = (x0, i, onde) => {
        const s = yurur ? ((k + i) % 2 === 0 ? 1 : -1) : 0, l = Math.max(0, s) * 3, ux = x0 * 1.45 + s * 2.4 - yan * 2, uy = 23 - l;
        serit(ctx, egri([[x0 * 0.7, 8 + bob], [x0 * 1.05 - yan, 15 + bob * 0.5], [ux, uy], [ux + Math.sign(x0 || 1) * 4.5, uy - 2.6]], false), onde ? 4.6 : 4, onde ? P.govde : P.koyu, { kontur: 1.5, isik: onde ? saydam(P.acik, 0.8) : null });
        if (onde) nokta(ctx, saydam(P.acik, 0.95), [[ux + Math.sign(x0 || 1) * 1.4, uy + 0.2, 1], [x0 * 1.18 + s * 1.2 - yan * 1.4, 19.5 - l * 0.6, 0.9]]);
      };
      [-9.5, 9.5].forEach((x, i) => dok(x * 0.75, i + 1, false));
      [-13, -4.5, 4.5, 13].forEach((x, i) => dok(x, i, true));
      ctx.translate(0, bob);
      const hy = -5;
      const kafa = yol((q) => { q.moveTo(-15, 5); q.bezierCurveTo(-21, -8, -15, -23.5, 0, -23.5); q.bezierCurveTo(15, -23.5, 21, -8, 15, 5); q.bezierCurveTo(10, 12.5, -10, 12.5, -15, 5); q.closePath(); });
      kutle(ctx, kafa, { dolgu: govdeDolgu(ctx, P, 0, hy - 2, 19), kontur: 2.6, golge: 0.55, isik: 0.5, yumusak: 6, kay: 3.4 });
      icinde(ctx, kafa, () => {
        nokta(ctx, saydam(P.acik, 0.7), arka ? [[-7, -8, 2.6], [6, -11, 2.2], [1, -1, 2], [-11, 0, 1.6], [11, -2, 1.7]] : [[12, -9, 2.2], [14.5, -3, 1.4], [-13.5, 2, 1.5]]);
        parlak(ctx, -8.5, -13, 6, 2.6, -0.6, 0.5);
      });
      // bahriyeli şapkası
      const sx = yan * 2;
      const tepe = yol((q) => { q.moveTo(sx - 10.5, -21); q.bezierCurveTo(sx - 11, -31.5, sx + 11, -31.5, sx + 10.5, -21); q.closePath(); });
      kutle(ctx, tepe, { dolgu: lin(ctx, 0, -30, 0, -20, [[0, '#FFFFFF'], [1, '#D6E0EE']]), kontur: 2.2, golge: 0.3, isik: 0, yumusak: 2.4, kay: 1.6 });
      const sip = yol((q) => { q.moveTo(sx - 13.5, -22.5); q.quadraticCurveTo(sx, -17.5, sx + 13.5, -22.5); q.lineTo(sx + 12, -17.8); q.quadraticCurveTo(sx, -13.6, sx - 12, -17.8); q.closePath(); });
      kutle(ctx, sip, { dolgu: lin(ctx, 0, -23, 0, -14, [[0, '#FFFFFF'], [1, '#C9D6E8']]), kontur: 2.2, golge: 0.3, isik: 0, yumusak: 1.6, kay: 1 });
      icinde(ctx, sip, () => cizgi(ctx, '#2F5FB8', 1.8, () => { ctx.moveTo(sx - 14, -19.6); ctx.quadraticCurveTo(sx, -14.8, sx + 14, -19.6); }));
      if (arka) return;
      const fx = yan * 5, ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : { kapak: { aci: 0, renk: P.govde, in: 0.42 }, ak: '#FFE66B', bebek: 0.4 };
      const bak = yan ? [yan * 0.8, 0.3] : [[0.5, 0.35], [-0.5, 0.35]][Math.floor(k / 2) % 2];
      goz(ctx, fx - 6.6, hy, yan > 0 ? 4.6 : 5.4, bak, ek); goz(ctx, fx + 6.6, hy, yan < 0 ? 4.6 : 5.4, bak, ek);
      const ax = fx + yan * 2, ay = hy + 9;
      kutle(ctx, elips(ax, ay, vuruldu ? 3 : 2.5, vuruldu ? 3.6 : 2.1), { dolgu: '#4A1466', kontur: 1.8, golge: 0, isik: 0 });
      if (!vuruldu) nokta(ctx, saydam(P.acik, 0.9), [[ax - 0.8, ay - 0.7, 0.7]]);
    },

    // ---------------- HAYALET (deniz hayaleti / hayalet kaptan) ----------------
    hayalet(ctx, o, P) {
      const { vuruldu, yan, arka, kirp } = hal(o), k = o.kare;
      olcek(ctx, 0.94);
      ctx.fillStyle = rad(ctx, 0, 0, 6, 0, 0, 30, [[0, saydam(P.isik, 0.5)], [1, saydam(P.isik, 0)]]); ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); // hâle
      ctx.translate(0, [0, -1.6, -2.6, -1][k]);
      if (yan) ctx.rotate(yan * 0.08);
      // gövde: dalgalı etek
      const pts = [[-15, 2], [-14, -11], [-8, -20], [0, -22.5], [8, -20], [14, -11], [15, 2]];
      const n = 7; for (let i = 0; i <= n; i++) { const x = 15.5 - (i * 31) / n; pts.push([x - yan * (i % 2 ? 1.5 : 0), 17 + (i % 2 ? 4.5 : 0) + Math.sin(k * 1.57 + i * 1.3) * 1.5]); }
      const g = egri(pts, true, 0.55);
      const kolCiz = (sx) => { const d = [0, -1.5, -2.5, -1.5][(k + (sx > 0 ? 2 : 0)) % 4], ex = sx * 17.5, ey = 1 + d; kutle(ctx, elips(ex, ey, 5, 4, sx * -0.5), { dolgu: govdeDolgu(ctx, P, ex, ey, 5), kontur: 2.2, golge: 0.4, isik: 0.4, yumusak: 2, kay: 1.2 }); };
      if (!yan) { kolCiz(-1); kolCiz(1); } else kolCiz(-yan);
      kutle(ctx, g, { dolgu: lin(ctx, 0, -22, 0, 22, [[0, P.acik], [0.45, P.govde], [1, P.koyu]]), kontur: 2.6, golge: 0.45, isik: 0.6, yumusak: 6, kay: 3.2 });
      icinde(ctx, g, () => {
        ctx.fillStyle = rad(ctx, -4, -10, 1, -4, -10, 16, [[0, ak(0.45)], [1, ak(0)]]); ctx.fillRect(-32, -32, 64, 64);
        if (P.kaptan) { // ceket yakası + düğmeler
          const yaka = yol((q) => { q.moveTo(-16, 3); q.lineTo(-3 + yan * 3, 4); q.lineTo(yan * 3, 12); q.lineTo(3 + yan * 3, 4); q.lineTo(16, 3); q.lineTo(16, 30); q.lineTo(-16, 30); q.closePath(); });
          ctx.fillStyle = saydam(P.ceket, 0.92); ctx.fill(yaka); ctx.strokeStyle = saydam(INK, 0.8); ctx.lineWidth = 1.4; ctx.stroke(yaka);
          if (!arka) nokta(ctx, P.altin, [[yan * 3, 15.5, 1.3], [yan * 3, 19.5, 1.3]]);
        }
        parlak(ctx, -9, -12, 2.4, 6, 0.35, 0.5);
      });
      if (yan) kolCiz(yan);
      if (P.kaptan) [-1, 1].forEach((sx) => { if (yan && sx === -yan) return; const e = kutu2(sx * 13.5 - 4.5, 0.5, 9, 4.6, 2); kutle(ctx, e, { dolgu: lin(ctx, 0, 0, 0, 5, [[0, ton(P.altin, 0.4)], [1, ton(P.altin, -0.25)]]), kontur: 1.7, golge: 0.3, isik: 0.4, yumusak: 1, kay: 0.6 }); cizgi(ctx, INK, 0.9, () => { [-2, 0, 2].forEach((d) => { ctx.moveTo(sx * 13.5 + d, 5); ctx.lineTo(sx * 13.5 + d, 7.4); }); }); });
      // şapka
      const sx = yan * 1.5;
      if (P.kaptan) {
        const sap = yol((q) => { q.moveTo(sx - 19, -15.5); q.quadraticCurveTo(sx - 10, -19, sx - 7, -27); q.quadraticCurveTo(sx, -31.5, sx + 7, -27); q.quadraticCurveTo(sx + 10, -19, sx + 19, -15.5); q.quadraticCurveTo(sx, -9.5, sx - 19, -15.5); q.closePath(); });
        if (!arka) { ctx.save(); ctx.translate(sx + 9, -24); ctx.rotate(0.5 + [0, 0.08, 0, -0.08][k]); kutle(ctx, yol((q) => { q.moveTo(0, 2); q.quadraticCurveTo(-4, -6, 2, -11); q.quadraticCurveTo(7, -5, 2.5, 2); q.closePath(); }), { dolgu: lin(ctx, 0, -11, 0, 2, [[0, '#FF8A7A'], [1, '#C4261E']]), kontur: 1.7, golge: 0.3, isik: 0.3, yumusak: 1.2, kay: 0.8 }); ctx.restore(); }
        kutle(ctx, sap, { dolgu: lin(ctx, 0, -30, 0, -10, [[0, ton(P.sapka, 0.3)], [1, ton(P.sapka, -0.2)]]), kontur: 2.4, golge: 0.45, isik: 0.35, yumusak: 3, kay: 1.8 });
        icinde(ctx, sap, () => cizgi(ctx, P.altin, 2.2, () => { ctx.moveTo(sx - 19, -14.8); ctx.quadraticCurveTo(sx, -8.6, sx + 19, -14.8); }));
        if (!arka) { kutle(ctx, daire(sx, -20.5, 3.6), { dolgu: '#F4EEDD', kontur: 1.5, golge: 0.3, isik: 0, yumusak: 1, kay: 0.6 }); nokta(ctx, INK, [[sx - 1.3, -21, 0.9], [sx + 1.3, -21, 0.9]]); }
      } else {
        const bere = yol((q) => { q.moveTo(sx - 12.5, -17); q.bezierCurveTo(sx - 17, -27, sx + 6, -30.5, sx + 13.5, -21.5); q.quadraticCurveTo(sx + 14, -17.5, sx + 11, -16); q.quadraticCurveTo(sx, -13.5, sx - 12.5, -17); q.closePath(); });
        kutle(ctx, bere, { dolgu: rad(ctx, sx - 3, -25, 1, sx, -21, 15, [[0, ton(P.sapka, 0.4)], [1, ton(P.sapka, -0.25)]]), kontur: 2.3, golge: 0.45, isik: 0.35, yumusak: 3, kay: 1.8 });
        kutle(ctx, daire(sx - 1, -28.2, 2.4), { dolgu: '#FF6A5A', kontur: 1.6, golge: 0.3, isik: 0.3, yumusak: 0.8, kay: 0.5 });
      }
      if (arka) return;
      const fx = yan * 5, fy = -6;
      if (P.kaptan) {
        const ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : { kapak: { aci: 0, renk: P.govde, in: 0.15 }, ak: '#FFF2A8', bebek: 0.36 };
        goz(ctx, fx - 6, fy, 4.6, [yan * 0.7 + 0.15, 0.2], { ...ek, kapak: ek.kapak && { ...ek.kapak, aci: 0.4 } }); goz(ctx, fx + 6, fy, 4.6, [yan * 0.7 - 0.15, 0.2], { ...ek, kapak: ek.kapak && { ...ek.kapak, aci: -0.4 } });
        // bıyık + sakal
        const sak = yol((q) => { q.moveTo(fx - 9, fy + 6); q.quadraticCurveTo(fx - 4, fy + 4.4, fx, fy + 6.6); q.quadraticCurveTo(fx + 4, fy + 4.4, fx + 9, fy + 6); q.quadraticCurveTo(fx + 6.5, fy + 12, fx + 2.6, fy + 12.6); q.lineTo(fx, fy + 16.5); q.lineTo(fx - 2.6, fy + 12.6); q.quadraticCurveTo(fx - 6.5, fy + 12, fx - 9, fy + 6); q.closePath(); });
        kutle(ctx, sak, { dolgu: P.sakal, kontur: 1.8, golge: 0.35, isik: 0.3, yumusak: 1.6, kay: 1 });
        if (vuruldu) kutle(ctx, elips(fx, fy + 9.6, 2, 2.4), { dolgu: '#0E2A22', kontur: 1.2, golge: 0, isik: 0 }); else cizgi(ctx, INK, 1.4, () => { ctx.moveTo(fx - 2.6, fy + 9.4); ctx.quadraticCurveTo(fx, fy + 8.2, fx + 2.6, fy + 9.4); });
      } else {
        const ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : { bebek: 0.62 };
        goz(ctx, fx - 6, fy, yan > 0 ? 4.6 : 5.4, [yan * 0.6, 0.15], ek); goz(ctx, fx + 6, fy, yan < 0 ? 4.6 : 5.4, [yan * 0.6, 0.15], ek);
        nokta(ctx, saydam('#FFFFFF', 0.35), [[fx - 11.5, fy + 5.5, 2.4], [fx + 11.5, fy + 5.5, 2.4]]);
        if (vuruldu || k === 2) kutle(ctx, elips(fx, fy + 8.6, 3.2, vuruldu ? 4 : 3), { dolgu: '#0E4A52', kontur: 1.8, golge: 0, isik: 0 }); else agiz(ctx, fx, fy + 7, 3.6, 3.6, false);
      }
    },
  };

  CZ.DUSMANLAR = {
    jelly_jumper: { ciz: 'denizanasi', renk: '#FF7EB6', palet: { govde: '#FF6DAE', acik: '#FFC6E2', koyu: '#B92C74', dokunac: '#E2529C' } },
    crabby: { ciz: 'yengec', renk: '#F2442E', palet: { govde: '#EF3E2B', acik: '#FF9A78', koyu: '#A3170F', bacak: '#DD3423', uc: '#FFD86B', karin: '#FFD9B8' } },
    barrel_bandit: { ciz: 'fici', renk: '#D99B58', palet: { govde: '#C98A45', acik: '#F0C080', koyu: '#7A4A1E', demir: '#5E6E86', bandana: '#E23B2E' } },
    sea_ghost: { ciz: 'hayalet', renk: '#7CEEE0', palet: { govde: '#7FE9DC', acik: '#E4FFFA', koyu: '#2FA7A8', isik: '#7CEEE0', sapka: '#3A5BA8' } },
    pirate_rat: { ciz: 'fare', renk: '#C7A68C', palet: { govde: '#9A7052', acik: '#E8CDB0', koyu: '#5C3D28', pembe: '#FFA8B8', cizgi: '#2F5FB8' } },
    octo_sneaker: { ciz: 'ahtapot', renk: '#B46CF0', palet: { govde: '#A45AE8', acik: '#DDB4FF', koyu: '#5E2A9A' } },
    iron_crab: { ciz: 'yengec', renk: '#7E90A6', palet: { govde: '#7F92AA', acik: '#D6E2F0', koyu: '#39465A', bacak: '#66788F', uc: '#F2B93B', karin: '#566579', zirh: true, percin: '#F2B93B', iris: '#FF8A2A', gozAk: '#FFF2B0' } },
    phantom_captain: { ciz: 'hayalet', renk: '#56E5AE', palet: { govde: '#63E0AE', acik: '#D6FFEC', koyu: '#1E8A68', isik: '#56E5AE', kaptan: true, sapka: '#1D2A4A', ceket: '#14533F', altin: '#F2C14E', sakal: '#E8FFF4' } },
  };

  // ---------- ORTAK DOĞMA / YENİLME EFEKTLERİ ----------
  function dogmaHalkasi(ctx, faz, renk) {
    const r = 8 + faz * 6;
    ctx.save(); ctx.globalAlpha = faz === 3 ? 0.5 : 0.95;
    cizgi(ctx, saydam('#BFF4FF', 0.9), 2.4, () => ctx.ellipse(0, 4, r, r * 0.92, 0, 0, TAU));
    for (let i = 0; i < 7; i++) {
      const a = faz * 0.9 + (i * TAU) / 7, x = Math.cos(a) * r, y = 4 + Math.sin(a) * r * 0.92, br = 2 + (i % 2);
      kutle(ctx, daire(x, y, br), { dolgu: rad(ctx, x - 0.7, y - 0.7, 0.2, x, y, br + 1, [[0, '#FFFFFF'], [1, i % 2 ? '#8FE9FF' : ton(renk, 0.45)]]), kontur: 1, ink: saydam(INK, 0.5), golge: 0.2, isik: 0, yumusak: 0.8, kay: 0.5 });
    }
    ctx.restore();
  }

  function yenilme(ctx, ciz, k, renk) {
    const beden = () => CZ.katman((x) => ciz(x, { yon: 'down', kare: 0, durum: 'vuruldu' }));
    if (k <= 3) CZ.golge(ctx, 0, 25, 15 - k * 1.5, 4.6, 0.26 - k * 0.03);
    if (k === 0) { // vurulma anı: beyaz parlama + çarpma yıldızı
      ctx.save(); ctx.scale(1.06, 0.95); CZ.katmanBas(ctx, CZ.boya(beden(), '#FFFFFF', 0.82)); ctx.restore();
      CZ.yildiz(ctx, 17, -15, 7, 10, 4.2, 0.3); CZ.dolgu(ctx, '#FFE27A', 1.8);
      CZ.yildiz(ctx, 17, -15, 7, 5, 2, 0.6); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      return;
    }
    if (k <= 4) { // havaya fırlayıp takla atar
      const p = [null, { y: -6, rot: -0.15, s: 1.06 }, { y: -9, rot: 0.9, s: 0.98 }, { y: -7, rot: 2.5, s: 0.88 }, { y: -3, rot: 3.9, s: 0.64, a: 0.85 }][k];
      ctx.save(); ctx.translate(0, p.y); ctx.rotate(p.rot); ctx.scale(p.s, p.s); CZ.katmanBas(ctx, beden(), p.a || 1); ctx.restore();
      if (k === 4) [[-13, 8, 7], [12, 10, 8], [0, 15, 6]].forEach(([x, y, r]) => CZ.duman(ctx, x, y, r, '#F4EEDD', 0.9));
      if (k >= 2) { CZ.isilti(ctx, -19, -17 + k * 2, 3.4, '#FFE27A'); CZ.isilti(ctx, 20, -6 - k, 2.6, '#FFFFFF'); }
      return;
    }
    const d = k - 5, al = [1, 0.75, 0.4][d], yay = [0, 7, 13][d], boy = [1, 0.8, 0.5][d]; // duman dağılır, yıldızlar saçılır
    [[-9, 2, 10], [9, 0, 11], [0, -9, 9], [-2, 10, 9], [13, 10, 6], [-14, -6, 6]].forEach(([x, y, r], i) => { const a = Math.atan2(y, x); CZ.duman(ctx, x + Math.cos(a) * yay, y + Math.sin(a) * yay, r * boy, i % 3 === 0 ? ton(renk, 0.7) : '#F4EEDD', al); });
    ctx.save(); ctx.globalAlpha = al;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.75, dist = 16 + d * 6; CZ.yildiz(ctx, Math.cos(a) * dist, Math.sin(a) * dist + 2, 5, 4.2 - d, 1.8 - d * 0.4, i); CZ.dolgu(ctx, i % 2 ? '#FFE27A' : ton(renk, 0.3), 1.4); }
    ctx.restore();
  }

  /** Sahne çizimleri için: tek bir düşmanı verilen pozla çizer */
  CZ.dusmanCiz = (ctx, id, o) => { const t = CZ.DUSMANLAR[id]; ctx.save(); CIZICILER[t.ciz](ctx, o, t.palet); ctx.restore(); };

  CZ.dusmanSayfasi = (id) => {
    const t = CZ.DUSMANLAR[id];
    const ciz = (c, o) => { c.save(); CIZICILER[t.ciz](c, o, t.palet); c.restore(); };
    const ctx = CZ.sayfa(`enemy_${id}`, 8, 4);
    const golgeli = (c, fn) => { CZ.golge(c, 0, 25, 16, 4.8, 0.28); fn(); };
    [['down', 0, 0], ['up', 0, 4], ['left', 1, 0], ['right', 1, 4]].forEach(([yon, row, c0]) => {
      for (let k = 0; k < 4; k++) CZ.hucre(ctx, c0 + k, row, (c) => golgeli(c, () => ciz(c, { yon, kare: k, durum: 'yuru' })), true);
    });
    for (let k = 0; k < 4; k++) CZ.hucre(ctx, k, 2, (c) => golgeli(c, () => ciz(c, { yon: 'down', kare: k, durum: 'bekle' })), true);
    for (let k = 0; k < 4; k++) CZ.hucre(ctx, 4 + k, 2, (c) => { // doğma: baloncuk halkasından büyüyerek çıkar
      const s = [0.3, 0.62, 0.95, 1.06][k];
      CZ.golge(c, 0, 25, 16 * s, 4.8 * s, 0.24);
      c.save(); c.translate(0, 24 * (1 - s) * 0.5); c.scale(s, s);
      CZ.katmanBas(c, CZ.katman((x) => ciz(x, { yon: 'down', kare: 0, durum: 'bekle' })), [0.45, 0.7, 0.92, 1][k]);
      c.restore();
      dogmaHalkasi(c, k, t.renk);
    }, true);
    for (let k = 0; k < 8; k++) CZ.hucre(ctx, k, 3, (c) => yenilme(c, ciz, k, t.renk), true);
  };
})();
