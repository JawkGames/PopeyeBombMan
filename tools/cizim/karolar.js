/* Zemin, duvar, kırılır blok, çıkış kapısı ve süsler.
   Her dünya TEMALAR içinde veriyle tanımlanır; çizimi "tur" seçer.
   Sayfa düzeni (8 sütun x 2 satır):
     Satır 0: zemin A, zemin B, kenar duvarı, iç sütun, kırılır blok, kırılma 1-2-3
     Satır 1: çıkış kapalı, çıkış açık 1-2, duvar süsü 1-2-3, zemin süsü 1-2 */
(() => {
  const { INK, rr, lin, rad, ton, saydam, dolgu, rng } = CZ;

  CZ.TEMALAR = {
    world_1: {
      zemin: { tur: 'tas', a: '#EFDCAE', b: '#E6CF9A', derz: '#B99A62' },
      duvar: { tur: 'blok', ust: '#AFC2D2', on: '#6B8198', yosun: '#7DB45F' },
      sutun: { tur: 'celik', ust: '#8AA3C0', on: '#4C6480', percin: '#F6C552' },
      kirilir: { tur: 'sandik', ust: '#CC8B3A', on: '#8A531F', demir: '#5E7189' },
      cikis: { isik: '#3EE6A8', metal: '#7F93AB', pirinc: '#F0B93E' },
      susler: { duvar: ['capa', 'fener', 'simit'], zemin: ['kabuk', 'catlak'] },
    },
  };

  // ---------- ZEMİN ----------
  const ZEMIN = {
    /** Güneşte ağarmış taş döşeme */
    tas(ctx, p, v) {
      const renk = v ? p.b : p.a;
      const r = rng(v ? 91 : 17);
      ctx.fillStyle = p.derz; ctx.fillRect(0, 0, 64, 64);
      rr(ctx, 1, 1, 62, 62, 5);
      ctx.fillStyle = lin(ctx, 0, 0, 64, 64, [[0, ton(renk, 0.1)], [0.55, renk], [1, ton(renk, -0.07)]]);
      ctx.fill();
      // pah: üst-sol ışık, alt-sağ gölge
      ctx.save();
      rr(ctx, 1, 1, 62, 62, 5); ctx.clip();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = saydam('#FFFFFF', 0.5);
      ctx.beginPath(); ctx.moveTo(2, 61); ctx.lineTo(2, 6); ctx.quadraticCurveTo(2, 2, 6, 2); ctx.lineTo(61, 2); ctx.stroke();
      ctx.strokeStyle = saydam('#6E5326', 0.28);
      ctx.beginPath(); ctx.moveTo(62, 3); ctx.lineTo(62, 58); ctx.quadraticCurveTo(62, 62, 58, 62); ctx.lineTo(3, 62); ctx.stroke();
      // taş dokusu: benekler
      for (let i = 0; i < 26; i++) {
        const x = 5 + r() * 54, y = 5 + r() * 54, s = 0.5 + r() * 1.1;
        ctx.fillStyle = r() < 0.5 ? saydam('#8A6A32', 0.14 + r() * 0.1) : saydam('#FFFFFF', 0.22 + r() * 0.15);
        ctx.beginPath(); ctx.ellipse(x, y, s * 1.3, s, r() * 3, 0, Math.PI * 2); ctx.fill();
      }
      // ince kılcal çatlak
      ctx.strokeStyle = saydam('#8A6A32', 0.3); ctx.lineWidth = 0.9;
      ctx.beginPath();
      if (v) { ctx.moveTo(44, 8); ctx.lineTo(48, 15); ctx.lineTo(46, 21); ctx.lineTo(51, 26); }
      else { ctx.moveTo(10, 46); ctx.lineTo(16, 49); ctx.lineTo(19, 55); }
      ctx.stroke();
      ctx.restore();
    },
  };

  // ---------- BLOK GÖVDESİ (2.5B: üst yüz + ön yüz) ----------
  /** Ortak kutu: üst yüz y0..yOn, ön yüz yOn..y1. Çizim içerikleri geri çağırmalarla eklenir. */
  function kutu(ctx, o) {
    const { x = 0, y = 0, w = 64, h = 64, on = 18, r = 6, ust, onRenk, ustCiz, onCiz } = o;
    const yOn = y + h - on;
    // ön yüz
    rr(ctx, x, y + 8, w, h - 8, r);
    ctx.fillStyle = lin(ctx, 0, yOn, 0, y + h, [[0, ton(onRenk, 0.06)], [1, ton(onRenk, -0.32)]]);
    ctx.fill();
    if (onCiz) { ctx.save(); ctx.beginPath(); ctx.rect(x, yOn, w, on); ctx.clip(); onCiz(yOn); ctx.restore(); }
    // üst yüz
    rr(ctx, x, y, w, h - on, r);
    ctx.fillStyle = lin(ctx, x, y, x + w, yOn, [[0, ton(ust, 0.2)], [0.5, ust], [1, ton(ust, -0.12)]]);
    ctx.fill();
    if (ustCiz) { ctx.save(); rr(ctx, x, y, w, h - on, r); ctx.clip(); ustCiz(yOn); ctx.restore(); }
    // üst yüz kenar ışığı
    ctx.save();
    rr(ctx, x, y, w, h - on, r); ctx.clip();
    ctx.strokeStyle = saydam('#FFFFFF', 0.55); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x + 2.2, yOn - 5); ctx.lineTo(x + 2.2, y + 6); ctx.quadraticCurveTo(x + 2.2, y + 2.2, x + 6, y + 2.2); ctx.lineTo(x + w - 5, y + 2.2); ctx.stroke();
    ctx.strokeStyle = saydam('#0B1426', 0.22); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x + w - 2, y + 5); ctx.lineTo(x + w - 2, yOn - 2); ctx.lineTo(x + 4, yOn - 2); ctx.stroke();
    ctx.restore();
    // konturlar
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    rr(ctx, x + 1.2, y + 1.2, w - 2.4, h - 2.4, r); ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 2, yOn); ctx.lineTo(x + w - 2, yOn); ctx.stroke();
  }

  function percin(ctx, x, y, renk, r = 2.6) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = rad(ctx, x - r * 0.4, y - r * 0.4, 0.2, x, y, r, [[0, ton(renk, 0.6)], [0.6, renk], [1, ton(renk, -0.35)]]);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  }

  const DUVAR = {
    /** Liman taş bloğu (kenar duvarı) */
    blok(ctx, p) {
      const r = rng(5);
      kutu(ctx, {
        ust: p.ust, onRenk: p.on, on: 19, r: 5,
        ustCiz() {
          // yontma izleri ve benekler
          for (let i = 0; i < 18; i++) {
            const x = 6 + r() * 52, y = 5 + r() * 34;
            ctx.fillStyle = r() < 0.5 ? saydam('#2B3D55', 0.13) : saydam('#FFFFFF', 0.3);
            ctx.beginPath(); ctx.ellipse(x, y, 1 + r() * 1.6, 0.7 + r(), r() * 3, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = saydam('#2B3D55', 0.4); ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(40, 4); ctx.lineTo(44, 12); ctx.lineTo(41, 17); ctx.lineTo(47, 24); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(15, 33); ctx.lineTo(18, 40); ctx.stroke();
          // köşede yosun
          ctx.fillStyle = saydam(p.yosun, 0.9);
          [[7, 8, 5], [12, 6, 3.6], [6, 14, 3.2], [15, 11, 2.4]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); });
          ctx.fillStyle = saydam(ton(p.yosun, 0.35), 0.9);
          [[6, 7, 2], [12, 5.5, 1.4], [9, 12, 1.2]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); });
        },
        onCiz(yOn) {
          ctx.strokeStyle = saydam('#0B1426', 0.45); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(22, yOn); ctx.lineTo(22, 64); ctx.moveTo(45, yOn); ctx.lineTo(45, 64); ctx.stroke();
          ctx.strokeStyle = saydam('#FFFFFF', 0.16); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(3, yOn + 2.4); ctx.lineTo(61, yOn + 2.4); ctx.stroke();
        },
      });
    },
    /** Perçinli çelik sütun (iç sabit blok) */
    celik(ctx, p) {
      kutu(ctx, {
        ust: p.ust, onRenk: p.on, on: 19, r: 7,
        ustCiz(yOn) {
          // içe gömük panel
          rr(ctx, 9, 8, 46, yOn - 17, 5);
          ctx.fillStyle = lin(ctx, 9, 8, 55, yOn - 9, [[0, ton(p.ust, -0.16)], [1, ton(p.ust, 0.08)]]);
          ctx.fill();
          ctx.strokeStyle = saydam('#0B1426', 0.55); ctx.lineWidth = 1.5; ctx.stroke();
          // çapa kabartması
          ctx.save();
          ctx.translate(32, 22.5);
          const ciz = (renk, lw, dy) => {
            ctx.strokeStyle = renk; ctx.lineWidth = lw;
            ctx.beginPath(); ctx.arc(0, -7.5 + dy, 2.6, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -5 + dy); ctx.lineTo(0, 8 + dy); ctx.moveTo(-5, -1.5 + dy); ctx.lineTo(5, -1.5 + dy); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0.5 + dy, 8, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
          };
          ciz(saydam('#FFFFFF', 0.5), 2.6, 0.9);
          ciz(ton(p.on, -0.25), 2.6, 0);
          ctx.restore();
          // parlama şeridi
          ctx.fillStyle = saydam('#FFFFFF', 0.2);
          ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(50, 0); ctx.lineTo(30, yOn); ctx.lineTo(20, yOn); ctx.closePath(); ctx.fill();
          [[6, 6], [58, 6], [6, yOn - 6], [58, yOn - 6]].forEach(([x, y]) => percin(ctx, x, y, p.percin));
        },
        onCiz(yOn) {
          ctx.fillStyle = saydam('#0B1426', 0.28); ctx.fillRect(0, yOn + 7, 64, 4);
          ctx.fillStyle = saydam('#FFFFFF', 0.14); ctx.fillRect(0, yOn + 5.6, 64, 1.4);
          percin(ctx, 8, yOn + 13.5, p.percin, 2.1); percin(ctx, 56, yOn + 13.5, p.percin, 2.1);
        },
      });
    },
  };

  // ---------- KIRILIR BLOK ----------
  /** Tahta doku çizgileri */
  function damar(ctx, x, y, w, h, yatay, seed) {
    const r = rng(seed);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = saydam('#3A1E08', 0.22); ctx.lineWidth = 0.9;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      if (yatay) { const yy = y + (h * (i + 0.5)) / 4 + r() * 2 - 1; ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + w / 2, yy + r() * 3 - 1.5, x + w, yy); }
      else { const xx = x + (w * (i + 0.5)) / 4 + r() * 2 - 1; ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + r() * 3 - 1.5, y + h / 2, xx, y + h); }
      ctx.stroke();
    }
    ctx.restore();
  }

  function sandikGovde(ctx, p) {
    const koyu = ton(p.ust, -0.3), acik = ton(p.ust, 0.22);
    kutu(ctx, {
      x: 2, y: 1, w: 60, h: 61, on: 17, r: 4, ust: p.ust, onRenk: p.on,
      ustCiz(yOn) {
        // iç tahtalar
        for (let i = 0; i < 3; i++) {
          const x = 10 + i * 14.7;
          ctx.fillStyle = lin(ctx, x, 0, x + 14.7, 0, [[0, ton(p.ust, 0.08)], [1, ton(p.ust, -0.1)]]);
          ctx.fillRect(x, 9, 14.7, yOn - 17);
          damar(ctx, x, 9, 14.7, yOn - 17, false, 30 + i);
          ctx.strokeStyle = saydam('#2A1404', 0.55); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x, 9); ctx.lineTo(x, yOn - 8); ctx.stroke();
        }
        // çapraz kuşak
        ctx.save();
        ctx.beginPath(); ctx.rect(10, 9, 44, yOn - 17); ctx.clip();
        ctx.lineCap = 'butt';
        ctx.strokeStyle = INK; ctx.lineWidth = 10.4;
        ctx.beginPath(); ctx.moveTo(8, yOn - 6); ctx.lineTo(56, 7); ctx.stroke();
        ctx.strokeStyle = lin(ctx, 10, yOn, 54, 9, [[0, ton(p.ust, 0.02)], [1, acik]]); ctx.lineWidth = 7.4;
        ctx.beginPath(); ctx.moveTo(8, yOn - 6); ctx.lineTo(56, 7); ctx.stroke();
        ctx.strokeStyle = saydam('#FFFFFF', 0.3); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(8, yOn - 8.6); ctx.lineTo(56, 4.4); ctx.stroke();
        ctx.restore();
        // çerçeve tahtaları
        ctx.fillStyle = lin(ctx, 0, 0, 64, yOn, [[0, acik], [1, ton(p.ust, -0.05)]]);
        ctx.beginPath(); ctx.rect(2, 1, 60, yOn); ctx.rect(10, 9, 44, yOn - 17); ctx.fill('evenodd');
        damar(ctx, 2, 1, 60, 8, true, 41); damar(ctx, 2, yOn - 8, 60, 8, true, 42);
        damar(ctx, 2, 9, 8, yOn - 17, false, 43); damar(ctx, 54, 9, 8, yOn - 17, false, 44);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.strokeRect(10, 9, 44, yOn - 17);
        ctx.strokeStyle = saydam('#2A1404', 0.5); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(2, 9); ctx.lineTo(10, 9); ctx.moveTo(54, 9); ctx.lineTo(62, 9);
        ctx.moveTo(2, yOn - 8); ctx.lineTo(10, yOn - 8); ctx.moveTo(54, yOn - 8); ctx.lineTo(62, yOn - 8); ctx.stroke();
        // köşe demirleri
        [[2, 1, 1, 1], [62, 1, -1, 1], [2, yOn, 1, -1], [62, yOn, -1, -1]].forEach(([x, y, sx, sy]) => {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sx * 12, y); ctx.lineTo(x + sx * 12, y + sy * 4.5); ctx.lineTo(x + sx * 4.5, y + sy * 4.5); ctx.lineTo(x + sx * 4.5, y + sy * 12); ctx.lineTo(x, y + sy * 12); ctx.closePath();
          ctx.fillStyle = lin(ctx, x, y, x + sx * 12, y + sy * 12, [[0, ton(p.demir, 0.3)], [1, ton(p.demir, -0.2)]]); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.fillStyle = ton(p.demir, 0.65);
          ctx.beginPath(); ctx.arc(x + sx * 8.6, y + sy * 2.4, 0.9, 0, Math.PI * 2); ctx.arc(x + sx * 2.4, y + sy * 8.6, 0.9, 0, Math.PI * 2); ctx.fill();
        });
      },
      onCiz(yOn) {
        ctx.strokeStyle = saydam('#1F0E02', 0.6); ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(10, yOn); ctx.lineTo(10, 62); ctx.moveTo(54, yOn); ctx.lineTo(54, 62); ctx.moveTo(25, yOn + 5); ctx.lineTo(25, 62); ctx.moveTo(40, yOn + 5); ctx.lineTo(40, 62); ctx.stroke();
        ctx.fillStyle = saydam('#1F0E02', 0.25); ctx.fillRect(10, yOn, 44, 5);
        ctx.fillStyle = saydam('#FFFFFF', 0.14); ctx.fillRect(2, yOn + 1.4, 60, 1.3);
        ctx.fillStyle = ton(p.demir, 0.5);
        ctx.beginPath(); ctx.arc(6, yOn + 10.5, 1.1, 0, Math.PI * 2); ctx.arc(58, yOn + 10.5, 1.1, 0, Math.PI * 2); ctx.fill();
      },
    });
  }

  /** Uçuşan tahta parçası */
  function tahta(ctx, x, y, rot, w, h, renk, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2 - 2, -h / 2); ctx.lineTo(w / 2, -h / 6); ctx.lineTo(w / 2 - 2.5, h / 2); ctx.lineTo(-w / 2 + 1.5, h / 2); ctx.lineTo(-w / 2 - 1, 0); ctx.closePath();
    dolgu(ctx, lin(ctx, 0, -h / 2, 0, h / 2, [[0, ton(renk, 0.2)], [1, ton(renk, -0.18)]]), 1.9);
    ctx.strokeStyle = saydam('#3A1E08', 0.35); ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 2, 0); ctx.lineTo(w / 2 - 3, 0.6); ctx.stroke();
    ctx.restore();
  }

  const KIRILIR = {
    sandik: {
      govde: sandikGovde,
      /** 3 kırılma karesi: parlayıp çatlar → parçalar saçılır → toz ve kıymık */
      kirilma(ctx, p, k) {
        if (k === 0) {
          ctx.save();
          ctx.translate(32, 33); ctx.scale(1.05, 1.05); ctx.translate(-32, -33);
          sandikGovde(ctx, p);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = 'rgba(255,240,180,0.45)'; ctx.fillRect(0, 0, 64, 64);
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(31, 22); ctx.lineTo(24, 12); ctx.lineTo(27, 5); ctx.moveTo(31, 22); ctx.lineTo(44, 27); ctx.lineTo(54, 24); ctx.moveTo(31, 22); ctx.lineTo(26, 34); ctx.lineTo(14, 39); ctx.stroke();
          ctx.strokeStyle = '#FFF6C9'; ctx.lineWidth = 0.9; ctx.stroke();
          return;
        }
        const g = k === 1 ? 1 : 1.42; // saçılma
        const a = k === 1 ? 1 : 0.72;
        // toz bulutları
        const toz = k === 1 ? [[32, 34, 13, 0.75]] : [[18, 22, 9, 0.5], [46, 26, 10, 0.5], [30, 46, 11, 0.45], [50, 48, 7, 0.4]];
        toz.forEach(([x, y, r, al]) => CZ.duman(ctx, x, y, r, '#EAD9B8', al));
        if (k === 1) {
          CZ.yildiz(ctx, 32, 32, 8, 17, 8, 0.2);
          dolgu(ctx, rad(ctx, 32, 32, 2, 32, 32, 17, [[0, '#FFFFFF'], [0.5, '#FFE27A'], [1, '#FF9A2E']]), 2);
        }
        const parcalar = [[-16, -15, -0.6, 19, 7], [15, -17, 0.5, 17, 6.5], [-19, 6, 1.2, 16, 6], [18, 8, -0.9, 18, 7], [-4, 19, 0.2, 15, 6], [4, -4, 2.1, 12, 5.5]];
        parcalar.forEach(([dx, dy, rot, w, h], i) => tahta(ctx, 32 + dx * g, 32 + dy * g, rot + (k - 1) * 0.7, w * (k === 1 ? 1 : 0.78), h * (k === 1 ? 1 : 0.85), i % 2 ? p.ust : ton(p.ust, 0.14), a));
        // kıymıklar ve çiviler
        const r = rng(60 + k);
        for (let i = 0; i < 9; i++) {
          const an = r() * Math.PI * 2, d = (12 + r() * 14) * g;
          ctx.fillStyle = i % 3 === 0 ? ton(p.demir, 0.35) : ton(p.ust, 0.3);
          ctx.strokeStyle = INK; ctx.lineWidth = 1;
          ctx.save(); ctx.globalAlpha = a; ctx.translate(32 + Math.cos(an) * d, 32 + Math.sin(an) * d); ctx.rotate(r() * 3);
          ctx.beginPath(); ctx.rect(-2, -1, 4, 2); ctx.fill(); ctx.stroke(); ctx.restore();
        }
      },
    },
  };

  // ---------- ÇIKIŞ KAPISI ----------
  function cikis(ctx, p, durum) {
    // gömme metal çerçeve
    rr(ctx, 4, 4, 56, 56, 11);
    dolgu(ctx, lin(ctx, 4, 4, 60, 60, [[0, ton(p.metal, 0.3)], [1, ton(p.metal, -0.3)]]), 2.4);
    rr(ctx, 7.5, 7.5, 49, 49, 8.5);
    ctx.strokeStyle = saydam('#FFFFFF', 0.35); ctx.lineWidth = 1.2; ctx.stroke();
    [[10.5, 10.5], [53.5, 10.5], [10.5, 53.5], [53.5, 53.5]].forEach(([x, y]) => percin(ctx, x, y, p.pirinc, 2.2));
    // pirinç halka
    ctx.beginPath(); ctx.arc(32, 32, 21.5, 0, Math.PI * 2);
    dolgu(ctx, lin(ctx, 12, 12, 52, 52, [[0, ton(p.pirinc, 0.45)], [0.5, p.pirinc], [1, ton(p.pirinc, -0.35)]]), 2.2);
    if (durum === 0) {
      // kapalı kapak + dümen
      ctx.beginPath(); ctx.arc(32, 32, 16.5, 0, Math.PI * 2);
      dolgu(ctx, rad(ctx, 27, 26, 2, 32, 32, 17, [[0, ton(p.metal, 0.25)], [1, ton(p.metal, -0.38)]]), 2);
      ctx.save(); ctx.translate(32, 32);
      const dumen = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 2.5, Math.sin(a) * 2.5); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke(); }
      };
      dumen(INK, 5); dumen(p.pirinc, 2.6);
      ctx.strokeStyle = ton(p.pirinc, 0.55); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); dolgu(ctx, ton(p.pirinc, 0.3), 1.6);
      ctx.restore();
    } else {
      // açık: parlayan geçit
      const g = durum === 1 ? 0 : 1;
      ctx.beginPath(); ctx.arc(32, 32, 16.5, 0, Math.PI * 2);
      dolgu(ctx, rad(ctx, 32, 32, 1, 32, 32, 17, [[0, '#FFFFFF'], [0.25 + g * 0.1, ton(p.isik, 0.55)], [0.7, p.isik], [1, ton(p.isik, -0.55)]]), 2);
      ctx.save();
      ctx.beginPath(); ctx.arc(32, 32, 15.5, 0, Math.PI * 2); ctx.clip();
      ctx.translate(32, 32); ctx.rotate(g * 0.8);
      ctx.strokeStyle = saydam('#FFFFFF', 0.55); ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.arc(3, 0, 10.5, 0.2, 1.9); ctx.stroke(); }
      ctx.restore();
      // yukarı ok
      ctx.save(); ctx.translate(32, 32 - g * 1.6);
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(9, 0.5); ctx.lineTo(3.6, 0.5); ctx.lineTo(3.6, 9); ctx.lineTo(-3.6, 9); ctx.lineTo(-3.6, 0.5); ctx.lineTo(-9, 0.5); ctx.closePath();
      dolgu(ctx, lin(ctx, 0, -10, 0, 9, [[0, '#FFFFFF'], [1, ton(p.isik, 0.7)]]), 2);
      ctx.restore();
      CZ.isilti(ctx, g ? 47 : 17, g ? 17 : 15, 4.2); CZ.isilti(ctx, g ? 15 : 49, g ? 46 : 45, 3);
    }
  }

  // ---------- SÜSLER ----------
  const SUS = {
    capa(ctx) {
      ctx.translate(32, 33);
      const ciz = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, -18, 5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 19); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 1, 18, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(18.5, -3); ctx.lineTo(17.5, 4.5); ctx.lineTo(11.5, 2); ctx.moveTo(-18.5, -3); ctx.lineTo(-17.5, 4.5); ctx.lineTo(-11.5, 2); ctx.stroke();
      };
      ciz(INK, 8.6); ciz('#E9B13A', 4.6);
      ctx.strokeStyle = '#FFE9A6'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-1.3, -12); ctx.lineTo(-1.3, 15); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -18, 5, Math.PI, Math.PI * 1.6); ctx.stroke();
    },
    fener(ctx) {
      ctx.fillStyle = rad(ctx, 32, 34, 3, 32, 34, 30, [[0, 'rgba(255,226,120,0.75)'], [1, 'rgba(255,226,120,0)']]);
      ctx.fillRect(0, 0, 64, 64);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(32, 9.5, 5, Math.PI, 0); ctx.stroke();
      rr(ctx, 21, 13, 22, 7, 2.5); dolgu(ctx, lin(ctx, 21, 13, 43, 20, [[0, '#8FA3BC'], [1, '#3F5470']]), 2.2);
      rr(ctx, 23, 20, 18, 26, 3);
      dolgu(ctx, rad(ctx, 32, 33, 1, 32, 33, 15, [[0, '#FFFFFF'], [0.35, '#FFEF9A'], [1, '#F5A623']]), 2.2);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(29, 20); ctx.lineTo(29, 46); ctx.moveTo(35, 20); ctx.lineTo(35, 46); ctx.stroke();
      // alev
      ctx.beginPath(); ctx.moveTo(32, 26); ctx.quadraticCurveTo(37, 33, 32, 39); ctx.quadraticCurveTo(27, 33, 32, 26);
      ctx.fillStyle = '#FF7A1A'; ctx.fill();
      rr(ctx, 20, 46, 24, 8, 2.5); dolgu(ctx, lin(ctx, 20, 46, 44, 54, [[0, '#8FA3BC'], [1, '#3F5470']]), 2.2);
    },
    simit(ctx) {
      ctx.translate(32, 32);
      ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.arc(0, 0, 10.5, 0, Math.PI * 2, true);
      dolgu(ctx, rad(ctx, -7, -8, 3, 0, 0, 24, [[0, '#FFFFFF'], [0.7, '#F1EBDD'], [1, '#B9B19C']]), 2.4);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        ctx.beginPath(); ctx.arc(0, 0, 23, a - 0.36, a + 0.36); ctx.arc(0, 0, 10.5, a + 0.36, a - 0.36, true); ctx.closePath();
        dolgu(ctx, lin(ctx, -20, -20, 20, 20, [[0, '#FF6A52'], [1, '#B81F1A']]), 2);
      }
      ctx.strokeStyle = saydam('#FFFFFF', 0.6); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 18.5, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    },
    /** Zemin süsü: deniz kabuğu + deniz yıldızı (zeminin üstüne basılır) */
    kabuk(ctx) {
      ctx.save(); ctx.translate(44, 43); ctx.rotate(0.3);
      CZ.golge(ctx, 0.6, 2.4, 9, 4, 0.2);
      ctx.beginPath(); ctx.moveTo(0, 5.5); ctx.bezierCurveTo(-11, 3, -9, -8.5, 0, -8); ctx.bezierCurveTo(9, -8.5, 11, 3, 0, 5.5); ctx.closePath();
      dolgu(ctx, lin(ctx, -8, -8, 8, 6, [[0, '#FFF1E0'], [1, '#F2A38B']]), 1.6);
      ctx.strokeStyle = saydam('#B8543E', 0.55); ctx.lineWidth = 0.9;
      [-5.5, -2.8, 0, 2.8, 5.5].forEach((x) => { ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(x, -6.6 + Math.abs(x) * 0.35); ctx.stroke(); });
      ctx.restore();
      ctx.save(); ctx.translate(17, 16); ctx.rotate(-0.4);
      CZ.golge(ctx, 0.5, 1.6, 8.5, 5, 0.18);
      CZ.yildiz(ctx, 0, 0, 5, 8, 3.4); ctx.lineJoin = 'round';
      dolgu(ctx, rad(ctx, -1.5, -1.5, 0.5, 0, 0, 8, [[0, '#FFD08A'], [1, '#F2823A']]), 1.6);
      ctx.fillStyle = saydam('#FFFFFF', 0.7);
      [[0, -3.6], [3.3, -1.1], [-3.3, -1.1], [2, 2.9], [-2, 2.9], [0, 0]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.65, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    },
    /** Zemin süsü: çatlak ve çakıllar */
    catlak(ctx) {
      const yol = () => { ctx.beginPath(); ctx.moveTo(12, 14); ctx.lineTo(21, 20); ctx.lineTo(24, 30); ctx.lineTo(35, 35); ctx.lineTo(39, 46); ctx.lineTo(50, 51); ctx.moveTo(24, 30); ctx.lineTo(16, 37); ctx.moveTo(35, 35); ctx.lineTo(45, 30); };
      ctx.strokeStyle = saydam('#FFFFFF', 0.4); ctx.lineWidth = 1; ctx.save(); ctx.translate(0.9, 1); yol(); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = saydam('#6E5326', 0.6); ctx.lineWidth = 1.4; yol(); ctx.stroke();
      [[47, 16, 3.2], [52, 20, 2], [14, 49, 2.6]].forEach(([x, y, r]) => {
        CZ.golge(ctx, x + 0.5, y + r * 0.7, r * 1.2, r * 0.5, 0.2);
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.78, 0.3, 0, Math.PI * 2);
        dolgu(ctx, lin(ctx, x - r, y - r, x + r, y + r, [[0, '#D9DEE6'], [1, '#8794A6']]), 1.2);
      });
    },
  };

  /** Bir dünyanın karo sayfasını üretir */
  CZ.karoSayfasi = (id) => {
    const t = CZ.TEMALAR[id];
    const ctx = CZ.sayfa(`tile_${id}`, 8, 2);
    CZ.hucre(ctx, 0, 0, (c) => ZEMIN[t.zemin.tur](c, t.zemin, 0));
    CZ.hucre(ctx, 1, 0, (c) => ZEMIN[t.zemin.tur](c, t.zemin, 1));
    CZ.hucre(ctx, 2, 0, (c) => DUVAR[t.duvar.tur](c, t.duvar));
    CZ.hucre(ctx, 3, 0, (c) => DUVAR[t.sutun.tur](c, t.sutun));
    const k = KIRILIR[t.kirilir.tur];
    CZ.hucre(ctx, 4, 0, (c) => k.govde(c, t.kirilir));
    for (let i = 0; i < 3; i++) CZ.hucre(ctx, 5 + i, 0, (c) => k.kirilma(c, t.kirilir, i));
    for (let i = 0; i < 3; i++) CZ.hucre(ctx, i, 1, (c) => cikis(c, t.cikis, i));
    t.susler.duvar.forEach((s, i) => CZ.hucre(ctx, 3 + i, 1, (c) => SUS[s](c)));
    t.susler.zemin.forEach((s, i) => CZ.hucre(ctx, 6 + i, 1, (c) => SUS[s](c)));
  };
})();
