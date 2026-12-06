/* Düşmanlar. Her düşman tek bir çizici fonksiyondur: ciz(ctx, { yon, kare, durum })
   yon: 'down' | 'up' | 'left' | 'right'   kare: 0..3   durum: 'yuru' | 'bekle' | 'vuruldu'
   Doğma ve yenilme efektleri tüm düşmanlar için ortaktır (dusmanSayfasi).
   Sayfa (8 sütun x 4 satır):
     0: aşağı yürüme x4, yukarı yürüme x4      1: sola x4, sağa x4
     2: bekleme x4, doğma x4                    3: yenilme x8 */
(() => {
  const { INK, lin, rad, ton, saydam, dolgu } = CZ;

  /** Saplı göz. bak: [-1..1, -1..1]; kizgin kapak açısı; x: çarpı göz */
  function goz(ctx, x, y, r, bak, o = {}) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    dolgu(ctx, rad(ctx, x - r * 0.3, y - r * 0.3, 0.3, x, y, r, [[0, '#FFFFFF'], [0.75, '#FFFFFF'], [1, '#C9D6E6']]), 2);
    if (o.carpi) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      const k = r * 0.52;
      ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke();
      return;
    }
    if (o.kapali) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(x - r * 0.65, y + 0.4); ctx.quadraticCurveTo(x, y + r * 0.55, x + r * 0.65, y + 0.4); ctx.stroke();
      return;
    }
    const px = x + bak[0] * r * 0.38, py = y + bak[1] * r * 0.38 + 0.3;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, r * (o.kucukBebek ? 0.3 : 0.48), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px - r * 0.16, py - r * 0.2, r * 0.17, 0, Math.PI * 2); ctx.fill();
    if (o.kapak) {
      // öfkeli göz kapağı (kabuk renginde, içe doğru eğik)
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      ctx.translate(x, y); ctx.rotate(o.kapak.aci);
      ctx.beginPath(); ctx.rect(-r * 1.6, -r * 2.2, r * 3.2, r * 2.2 - r * 0.28);
      ctx.fillStyle = o.kapak.renk; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(-r * 1.6, -r * 0.28); ctx.lineTo(r * 1.6, -r * 0.28); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }

  /** İki boğumlu bacak: kalça → diz → ayak ucu */
  function bacak(ctx, a, b, c, renk, koyu) {
    const yol = () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); };
    ctx.strokeStyle = INK; ctx.lineWidth = 6; yol(); ctx.stroke();
    ctx.strokeStyle = renk; ctx.lineWidth = 3.2; yol(); ctx.stroke();
    ctx.strokeStyle = koyu; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); ctx.lineTo(c[0], c[1]); ctx.stroke();
    ctx.strokeStyle = saydam('#FFFFFF', 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 0.9); ctx.lineTo(b[0], b[1] - 0.9); ctx.stroke();
  }

  /** Kıskaç: (0,0) bilek, +x yönüne bakar. acik: 0..1 */
  function kiskac(ctx, P, olcek, acik) {
    ctx.save(); ctx.scale(olcek, olcek);
    const cene = (isaret, ac) => {
      ctx.save(); ctx.rotate(isaret * ac);
      ctx.beginPath();
      ctx.moveTo(1, isaret * 1.2);
      ctx.quadraticCurveTo(5, isaret * 9.5, 15.5, isaret * 4.2);
      ctx.quadraticCurveTo(9, isaret * 3.4, 6, isaret * 0.4);
      ctx.closePath();
      dolgu(ctx, lin(ctx, 0, 0, 15, 0, [[0, P.kabuk], [0.55, P.kabuk], [0.56, P.uc], [1, ton(P.uc, 0.3)]]), 2.2);
      ctx.restore();
    };
    cene(1, 0.05 + acik * 0.15);
    cene(-1, 0.1 + acik * 0.55);
    ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 6.6, 0, 0, Math.PI * 2);
    dolgu(ctx, rad(ctx, -2.5, -2.8, 0.6, 0, 0, 7.6, [[0, P.acik], [0.55, P.kabuk], [1, P.koyu]]), 2.3);
    ctx.fillStyle = saydam('#FFFFFF', 0.55);
    ctx.beginPath(); ctx.ellipse(-2.2, -3, 2.6, 1.3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /** Kol + kıskaç. omuz→bilek, sonra bilekten 'aci' yönüne kıskaç */
  function kol(ctx, P, omuz, bilek, aci, olcek, acik) {
    ctx.strokeStyle = INK; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.moveTo(omuz[0], omuz[1]); ctx.lineTo(bilek[0], bilek[1]); ctx.stroke();
    ctx.strokeStyle = P.bacak; ctx.lineWidth = 3.6; ctx.stroke();
    ctx.save(); ctx.translate(bilek[0], bilek[1]); ctx.rotate(aci);
    kiskac(ctx, P, olcek, acik);
    ctx.restore();
  }

  const yuruBob = [0, -1.7, 0, -1.7];

  /** Kabuk gövdesi yolu (merkez 0,cy) */
  function kabukYolu(ctx, cy, w = 1) {
    ctx.beginPath();
    ctx.moveTo(-20.5 * w, cy + 1);
    ctx.bezierCurveTo(-19 * w, cy - 9, -11 * w, cy - 14.5, 0, cy - 14.5);
    ctx.bezierCurveTo(11 * w, cy - 14.5, 19 * w, cy - 9, 20.5 * w, cy + 1);
    ctx.bezierCurveTo(19 * w, cy + 9, 11 * w, cy + 13.5, 0, cy + 13.5);
    ctx.bezierCurveTo(-11 * w, cy + 13.5, -19 * w, cy + 9, -20.5 * w, cy + 1);
    ctx.closePath();
  }

  function kabuk(ctx, P, cy, o) {
    kabukYolu(ctx, cy, o.w);
    dolgu(ctx, rad(ctx, -7, cy - 8, 2, 0, cy, 24, [[0, P.acik], [0.42, P.kabuk], [1, P.koyu]]), 2.6);
    ctx.save();
    kabukYolu(ctx, cy, o.w); ctx.clip();
    if (o.arka) {
      // sırt deseni: orta sırt çizgisi ve boğumlar
      ctx.strokeStyle = saydam('#5A0A08', 0.45); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, cy - 13); ctx.lineTo(0, cy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, cy - 8); ctx.quadraticCurveTo(-6, cy - 2, -13, cy + 7); ctx.moveTo(13, cy - 8); ctx.quadraticCurveTo(6, cy - 2, 13, cy + 7); ctx.stroke();
      ctx.fillStyle = saydam(P.acik, 0.75);
      [[-8, cy - 7, 2.2], [8, cy - 7, 2.2], [-6, cy + 4, 1.7], [6, cy + 4, 1.7], [-15, cy, 1.4], [15, cy, 1.4]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
    } else {
      // karın: açık renkli alt plaka
      ctx.beginPath(); ctx.ellipse(o.yuzX || 0, cy + 14.5, 15, 8.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = lin(ctx, 0, cy + 6, 0, cy + 14, [[0, P.karin], [1, ton(P.karin, -0.22)]]); ctx.fill();
      ctx.strokeStyle = saydam('#5A0A08', 0.5); ctx.lineWidth = 1.3; ctx.stroke();
      // benekler
      ctx.fillStyle = saydam(P.acik, 0.8);
      [[12, cy - 7, 1.9], [15.5, cy - 2.5, 1.3], [8.5, cy - 10.5, 1.1]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x + (o.yuzX || 0) * 0.3, y, r, 0, Math.PI * 2); ctx.fill(); });
    }
    // alt kenar gölgesi + parlaklık
    ctx.strokeStyle = saydam('#3A0606', 0.35); ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(0, cy - 1.5, 21, 15.5, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.fillStyle = saydam('#FFFFFF', 0.6);
    ctx.save(); ctx.translate(-9, cy - 8.5); ctx.rotate(-0.45);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(-15.5, cy - 3.5, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function gozSapi(ctx, P, a, b) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = P.kabuk; ctx.lineWidth = 2.8; ctx.stroke();
  }

  const CIZICILER = {
    /** Yengeç gövde çizicisi — palet verisiyle crabby ve türevleri için ortak */
    yengec(ctx, o, P) {
      const { yon, kare, durum } = o;
      const yurur = durum === 'yuru';
      const vuruldu = durum === 'vuruldu';
      const bob = yurur ? yuruBob[kare] : durum === 'bekle' ? [0, -0.6, 0, 0][kare] : -1;
      const cy = 5 + bob;
      const adim = (i) => (yurur ? ((kare + i) % 2 === 0 ? 1 : -1) : 0); // sırayla basan bacaklar
      const snap = yurur ? [0.15, 0.9, 0.15, 0.55][kare] : vuruldu ? 1 : [0.2, 0.2, 0.7, 0.2][kare];
      const kapakRenk = P.kabuk;
      ctx.translate(0, 25); ctx.scale(0.86, 0.86); ctx.translate(0, -25); // hücreye pay bırak

      if (yon === 'left' || yon === 'right') {
        ctx.save();
        if (yon === 'right') ctx.scale(-1, 1);
        // --- yandan (sola bakar) ---
        // uzak taraf bacakları
        for (let i = 0; i < 3; i++) {
          const x = 2 + i * 6.5, s = adim(i + 1);
          bacak(ctx, [x, cy + 6], [x + 5 + s * 1.5, cy + 12 - Math.max(0, s) * 2.5], [x + 8 + s * 3, cy + 19 - Math.max(0, s) * 2.5], P.koyu, ton(P.koyu, -0.25));
        }
        // arka kıskaç
        kol(ctx, P, [10, cy - 5], [17, cy - 12 - snap * 1.5], -1.15, 0.72, snap * 0.6);
        // yakın taraf bacakları
        for (let i = 0; i < 3; i++) {
          const x = -11 + i * 8, s = adim(i);
          bacak(ctx, [x, cy + 8], [x - 4 + s * 2.2, cy + 14 - Math.max(0, s) * 3], [x - 6.5 + s * 4.5, cy + 20.5 - Math.max(0, s) * 3], P.bacak, P.koyu);
        }
        kabuk(ctx, P, cy, { w: 0.94, yuzX: -5 });
        // gözler (sola kaymış)
        gozSapi(ctx, P, [-11, cy - 11], [-13, cy - 18.5]); gozSapi(ctx, P, [-1, cy - 13], [-1.5, cy - 20]);
        goz(ctx, -1.5, cy - 21.5, 4.6, [-0.9, 0.1], vuruldu ? { carpi: true } : { kapak: { aci: -0.3, renk: kapakRenk } });
        goz(ctx, -13.5, cy - 20.5, 5.4, [-0.9, 0.1], vuruldu ? { carpi: true } : { kapak: { aci: 0.34, renk: kapakRenk } });
        // ağız
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-15, cy + 3.4); ctx.quadraticCurveTo(-10.5, cy - 0.2, -5, cy + 2.6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-12.2, cy + 1.3); ctx.lineTo(-11.2, cy + 4.2); ctx.lineTo(-9.6, cy + 1); ctx.closePath(); dolgu(ctx, '#FFFFFF', 1.2);
        // öndeki büyük kıskaç
        kol(ctx, P, [-14, cy + 2], [-21, cy - 3 - snap * 2], Math.PI + 0.25 - snap * 0.2, 0.98, snap);
        ctx.restore();
        return;
      }

      const arka = yon === 'up';
      // bacaklar
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const s = adim(i + (sx > 0 ? 1 : 0));
          const kalca = [sx * (12 + i * 1.5), cy + 4 + i * 2.6];
          const diz = [sx * (20.5 + i * 0.8 + s * 1.2), cy + 6.5 + i * 3.4 - Math.max(0, s) * 2.6];
          const ayak = [sx * (24 + i * 0.4 + s * 1.6), cy + 13.5 + i * 3.2 - Math.max(0, s) * 3];
          bacak(ctx, kalca, diz, ayak, P.bacak, P.koyu);
        }
      }
      const kollar = () => {
        for (const sx of [-1, 1]) {
          const faz = sx > 0 ? snap : 1 - snap;
          ctx.save(); ctx.scale(sx, 1);
          if (arka) kol(ctx, P, [13, cy - 8], [19.5, cy - 15 - faz * 1.5], -1.25, 0.78, faz * 0.7);
          else kol(ctx, P, [15, cy - 2], [22.5, cy - 9 - faz * 2.2], -1.05 - faz * 0.12, 0.96, faz);
          ctx.restore();
        }
      };
      if (arka) kollar();
      if (arka) { gozSapi(ctx, P, [-6.5, cy - 12], [-7.5, cy - 19]); gozSapi(ctx, P, [6.5, cy - 12], [7.5, cy - 19]); }
      if (arka) {
        // arkadan gözler: kabuk rengi küre, üstte ince beyaz
        for (const sx of [-1, 1]) {
          ctx.beginPath(); ctx.arc(sx * 7.8, cy - 21, 5, 0, Math.PI * 2);
          dolgu(ctx, rad(ctx, sx * 7.8 - 1.5, cy - 22.5, 0.5, sx * 7.8, cy - 21, 5, [[0, P.acik], [1, P.kabuk]]), 2);
        }
      }
      kabuk(ctx, P, cy, { arka });
      if (!arka) {
        gozSapi(ctx, P, [-6.5, cy - 12], [-7.5, cy - 19]); gozSapi(ctx, P, [6.5, cy - 12], [7.5, cy - 19]);
        const kirp = durum === 'bekle' && kare === 1;
        const ek = (aci) => (vuruldu ? { carpi: true } : kirp ? { kapali: true } : { kapak: { aci, renk: kapakRenk } });
        goz(ctx, -7.8, cy - 21, 5.3, [0.25, 0.35], ek(0.36));
        goz(ctx, 7.8, cy - 21, 5.3, [-0.25, 0.35], ek(-0.36));
        // huysuz ağız + tek diş
        ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
        if (vuruldu) {
          ctx.beginPath(); ctx.ellipse(0, cy + 2, 3.6, 4.4, 0, 0, Math.PI * 2); dolgu(ctx, '#5A0A0E', 2);
        } else {
          ctx.beginPath(); ctx.moveTo(-6.5, cy + 3.6); ctx.quadraticCurveTo(0, cy - 1.4, 6.5, cy + 3.6); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(1.4, cy + 0.9); ctx.lineTo(2.9, cy + 4.3); ctx.lineTo(4.4, cy + 1.9); ctx.closePath(); dolgu(ctx, '#FFFFFF', 1.2);
        }
        // yanak
        ctx.fillStyle = saydam('#FFB199', 0.55);
        ctx.beginPath(); ctx.ellipse(-12.5, cy - 0.5, 2.8, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(12.5, cy - 0.5, 2.8, 1.7, 0, 0, Math.PI * 2); ctx.fill();
        kollar();
      }
    },

    /** Denizanası: zıplayarak (çan büzülüp açılarak) ilerler */
    denizanasi(ctx, o, P) {
      const { yon, kare, durum } = o;
      const yurur = durum === 'yuru';
      const vuruldu = durum === 'vuruldu';
      const nab = yurur ? [0.2, 1, -0.2, -1][kare] : durum === 'bekle' ? [0, 0.35, 0, -0.35][kare] : 0.7; // + basık, - uzun
      const zip = yurur ? [0, -1.5, -4.5, -2.5][kare] : 0;
      const yan = yon === 'left' ? -1 : yon === 'right' ? 1 : 0;
      const arka = yon === 'up';
      ctx.translate(0, 25); ctx.scale(0.92, 0.92); ctx.translate(0, -25); // hücreye pay bırak
      ctx.translate(0, zip);
      if (yan) ctx.rotate(yan * 0.1);
      const rx = 16.5 + nab * 2, ry = 23.5 - nab * 2.6, by = 6.5, ty = by - ry;

      // dokunaçlar (çanın arkasından sarkar, geride kalır)
      const boy = 3.7 - nab * 0.6;
      for (let i = 0; i < 5; i++) {
        const x0 = -rx * 0.7 + (i * rx * 1.4) / 4;
        const kalin = i === 1 || i === 3;
        const yol = () => {
          ctx.beginPath(); ctx.moveTo(x0, by);
          for (let j = 1; j <= 4; j++) {
            const x = x0 + Math.sin(kare * 1.57 + j * 1.25 + i * 0.9) * (1.4 + j * 0.55) - yan * j * 1.7;
            ctx.lineTo(x, by + j * boy + (kalin ? 0 : j * 0.35));
          }
        };
        ctx.lineJoin = 'round';
        ctx.strokeStyle = INK; ctx.lineWidth = kalin ? 5.8 : 4.4; yol(); ctx.stroke();
        ctx.strokeStyle = kalin ? P.acik : P.dokunac; ctx.lineWidth = kalin ? 3.2 : 2; yol(); ctx.stroke();
      }

      // çan
      const canYolu = () => {
        ctx.beginPath();
        ctx.moveTo(-rx, by - 1);
        ctx.bezierCurveTo(-rx * 1.04, ty + ry * 0.3, -rx * 0.66, ty, 0, ty);
        ctx.bezierCurveTo(rx * 0.66, ty, rx * 1.04, ty + ry * 0.3, rx, by - 1);
        const n = 5, w = (rx * 2) / n;
        for (let i = 0; i < n; i++) { const x1 = rx - i * w; ctx.quadraticCurveTo(x1 - w / 2, by + 5.4, x1 - w, by - 1); }
        ctx.closePath();
      };
      canYolu();
      dolgu(ctx, rad(ctx, -6, ty + 7, 2, 0, by - 6, rx * 1.25, [[0, P.acik], [0.5, P.govde], [1, P.koyu]]), 2.6);
      ctx.save();
      canYolu(); ctx.clip();
      // iç ışıltı (yarı saydam jöle hissi)
      ctx.fillStyle = rad(ctx, 0, by - 3, 1, 0, by - 3, rx * 0.85, [[0, saydam('#FFFFFF', 0.42)], [1, saydam('#FFFFFF', 0)]]);
      ctx.fillRect(-32, -32, 64, 64);
      // etek bandı
      ctx.strokeStyle = saydam(P.acik, 0.75); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-rx, by - 5.5); ctx.quadraticCurveTo(0, by - 2.5, rx, by - 5.5); ctx.stroke();
      ctx.strokeStyle = saydam(P.koyu, 0.4); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-rx, by - 7.6); ctx.quadraticCurveTo(0, by - 4.6, rx, by - 7.6); ctx.stroke();
      // benekler
      ctx.fillStyle = saydam(P.acik, 0.85);
      const benek = arka
        ? [[-8, ty + 9, 3], [7, ty + 7, 2.6], [0, ty + 15, 2.2], [11, ty + 15, 1.8], [-11, ty + 17, 1.6], [3, ty + 4, 1.4]]
        : [[10, ty + 7, 2.4], [13.5, ty + 12.5, 1.5], [5.5, ty + 4.2, 1.3]];
      benek.forEach(([x, y, r]) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); });
      // alt kenar gölgesi + parlama
      ctx.strokeStyle = saydam(P.koyu, 0.45); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, by - ry * 0.5, rx + 0.5, ry * 0.6, 0, Math.PI * 0.05, Math.PI * 0.42); ctx.stroke();
      ctx.strokeStyle = saydam('#FFFFFF', 0.8); ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, by - 3, rx - 4, ry - 7, 0, Math.PI * 1.1, Math.PI * 1.38); ctx.stroke();
      ctx.fillStyle = saydam('#FFFFFF', 0.85);
      ctx.beginPath(); ctx.arc(-rx + 5.2, by - 6.5, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (arka) return;
      // yüz
      const fx = yan * 4.6, fy = by - 10.5 + nab * 0.6;
      const kirp = durum === 'bekle' && kare === 1;
      const ek = vuruldu ? { carpi: true } : kirp ? { kapali: true } : {};
      const bak = yan ? [yan * 0.75, 0.15] : [0, 0.3];
      goz(ctx, fx - 6.4, fy, yan > 0 ? 4.5 : 5.2, yan ? bak : [0.2, 0.3], ek);
      goz(ctx, fx + 6.4, fy, yan < 0 ? 4.5 : 5.2, yan ? bak : [-0.2, 0.3], ek);
      ctx.fillStyle = saydam('#FF3D8E', 0.42);
      ctx.beginPath(); ctx.ellipse(fx - 11, fy + 5, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.ellipse(fx + 11, fy + 5, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      if (vuruldu) { ctx.beginPath(); ctx.ellipse(fx, fy + 6.2, 2.4, 3, 0, 0, Math.PI * 2); dolgu(ctx, '#7A1648', 1.8); }
      else { ctx.beginPath(); ctx.moveTo(fx - 3.2, fy + 5); ctx.quadraticCurveTo(fx, fy + 8.4, fx + 3.2, fy + 5); ctx.stroke(); }
    },
  };

  CZ.DUSMANLAR = {
    jelly_jumper: {
      ciz: 'denizanasi', renk: '#FF7EB6',
      palet: { govde: '#FF6DAE', acik: '#FFC6E2', koyu: '#B92C74', dokunac: '#E2529C' },
    },
    crabby: {
      ciz: 'yengec', renk: '#F2442E',
      palet: { kabuk: '#EF3E2B', acik: '#FF9A78', koyu: '#A3170F', bacak: '#DD3423', uc: '#FFD86B', karin: '#FFD9B8' },
    },
  };

  // ---------- ORTAK DOĞMA / YENİLME EFEKTLERİ ----------
  function dogmaHalkasi(ctx, faz, renk) {
    const r = 8 + faz * 6;
    ctx.save();
    ctx.globalAlpha = faz === 3 ? 0.5 : 0.95;
    ctx.strokeStyle = saydam('#BFF4FF', 0.9); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 4, r, r * 0.92, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = faz * 0.9 + (i * Math.PI * 2) / 7;
      const x = Math.cos(a) * r, y = 4 + Math.sin(a) * r * 0.92;
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fillStyle = rad(ctx, x - 0.7, y - 0.7, 0.2, x, y, 3, [[0, '#FFFFFF'], [1, i % 2 ? '#8FE9FF' : ton(renk, 0.45)]]);
      ctx.fill();
      ctx.strokeStyle = saydam(INK, 0.5); ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
  }

  function yenilme(ctx, ciz, k, renk) {
    const beden = (durum) => CZ.katman((x) => ciz(x, { yon: 'down', kare: 0, durum }));
    const poz = [
      null,
      { y: -6, rot: -0.15, s: 1.06 },
      { y: -9, rot: 0.9, s: 0.98 },
      { y: -7, rot: 2.5, s: 0.88 },
      { y: -3, rot: 3.9, s: 0.64, a: 0.85 },
    ];
    if (k <= 3) CZ.golge(ctx, 0, 25, 15 - k * 1.5, 4.6, 0.26 - k * 0.03);
    if (k === 0) {
      // vurulma anı: beyaz parlama + çarpma yıldızı
      ctx.save(); ctx.translate(0, 0); ctx.scale(1.06, 0.95);
      CZ.katmanBas(ctx, CZ.boya(beden('vuruldu'), '#FFFFFF', 0.82));
      ctx.restore();
      CZ.yildiz(ctx, 17, -15, 7, 10, 4.2, 0.3); dolgu(ctx, '#FFE27A', 1.8);
      CZ.yildiz(ctx, 17, -15, 7, 5, 2, 0.6); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      return;
    }
    if (k <= 4) {
      const p = poz[k];
      ctx.save(); ctx.translate(0, p.y); ctx.rotate(p.rot); ctx.scale(p.s, p.s);
      CZ.katmanBas(ctx, beden('vuruldu'), p.a || 1);
      ctx.restore();
      if (k === 4) [[-13, 8, 7], [12, 10, 8], [0, 15, 6]].forEach(([x, y, r]) => CZ.duman(ctx, x, y, r, '#F4EEDD', 0.9));
      if (k >= 2) { CZ.isilti(ctx, -19, -17 + k * 2, 3.4, '#FFE27A'); CZ.isilti(ctx, 20, -6 - k, 2.6, '#FFFFFF'); }
      return;
    }
    // 5-6-7: duman bulutu dağılır, yıldızlar saçılır
    const d = k - 5; // 0..2
    const al = [1, 0.75, 0.4][d];
    const yay = [0, 7, 13][d];
    const boy = [1, 0.8, 0.5][d];
    [[-9, 2, 10], [9, 0, 11], [0, -9, 9], [-2, 10, 9], [13, 10, 6], [-14, -6, 6]].forEach(([x, y, r], i) => {
      const a = Math.atan2(y, x);
      CZ.duman(ctx, x + Math.cos(a) * yay, y + Math.sin(a) * yay, r * boy, i % 3 === 0 ? ton(renk, 0.7) : '#F4EEDD', al);
    });
    ctx.save(); ctx.globalAlpha = al;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.75, dist = 16 + d * 6;
      CZ.yildiz(ctx, Math.cos(a) * dist, Math.sin(a) * dist + 2, 5, 4.2 - d, 1.8 - d * 0.4, i);
      dolgu(ctx, i % 2 ? '#FFE27A' : ton(renk, 0.3), 1.4);
    }
    ctx.restore();
  }

  CZ.dusmanSayfasi = (id) => {
    const t = CZ.DUSMANLAR[id];
    const ciz = (c, o) => CIZICILER[t.ciz](c, o, t.palet);
    const ctx = CZ.sayfa(`enemy_${id}`, 8, 4);
    const golgeli = (c, fn, g = 1) => { CZ.golge(c, 0, 25, 16 * g, 4.8, 0.26); fn(); };
    // yürüme
    [['down', 0, 0], ['up', 0, 4], ['left', 1, 0], ['right', 1, 4]].forEach(([yon, row, c0]) => {
      for (let k = 0; k < 4; k++) CZ.hucre(ctx, c0 + k, row, (c) => golgeli(c, () => ciz(c, { yon, kare: k, durum: 'yuru' })), true);
    });
    // bekleme
    for (let k = 0; k < 4; k++) CZ.hucre(ctx, k, 2, (c) => golgeli(c, () => ciz(c, { yon: 'down', kare: k, durum: 'bekle' })), true);
    // doğma: baloncuk halkasının içinden büyüyerek çıkar
    for (let k = 0; k < 4; k++) {
      CZ.hucre(ctx, 4 + k, 2, (c) => {
        const s = [0.3, 0.62, 0.95, 1.06][k];
        CZ.golge(c, 0, 25, 16 * s, 4.8 * s, 0.24);
        c.save(); c.translate(0, 24 * (1 - s) * 0.5); c.scale(s, s);
        CZ.katmanBas(c, CZ.katman((x) => ciz(x, { yon: 'down', kare: 0, durum: 'bekle' })), [0.45, 0.7, 0.92, 1][k]);
        c.restore();
        dogmaHalkasi(c, k, t.renk);
      }, true);
    }
    // yenilme
    for (let k = 0; k < 8; k++) CZ.hucre(ctx, k, 3, (c) => yenilme(c, ciz, k, t.renk), true);
  };
})();
