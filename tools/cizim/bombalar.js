/* Bombalar. Sayfa: 8 sütun x 2 satır.
   Satır 0: fitilli bomba — 4 nabız karesi + 2 kızgın (patlamak üzere) kare
   Satır 1: uzaktan kumandalı bomba — aynı düzen */
(() => {
  const { INK, rr, lin, rad, ton, saydam, dolgu } = CZ;

  const NABIZ = [[1, 1], [1.05, 0.96], [1.1, 0.92], [1.04, 0.97]]; // [en, boy] esneme
  const KIZGIN = [[1.1, 1.08], [1.17, 1.14]];

  function kivilcim(ctx, x, y, r, k) {
    ctx.fillStyle = rad(ctx, x, y, 0, x, y, r * 2.3, [[0, 'rgba(255,236,150,0.95)'], [0.45, 'rgba(255,150,40,0.5)'], [1, 'rgba(255,120,20,0)']]);
    ctx.beginPath(); ctx.arc(x, y, r * 2.3, 0, Math.PI * 2); ctx.fill();
    CZ.yildiz(ctx, x, y, 6, r * 1.25, r * 0.5, k * 0.5);
    dolgu(ctx, '#FF8A1E', 1.5);
    CZ.yildiz(ctx, x, y, 6, r * 0.75, r * 0.3, k * 0.5 + 0.5);
    ctx.fillStyle = '#FFFBE0'; ctx.fill();
    // sıçrayan kıvılcımlar
    ctx.fillStyle = '#FFE27A';
    for (let i = 0; i < 4; i++) {
      const a = k * 1.3 + i * 1.7, d = r * (1.7 + ((i + k) % 3) * 0.45);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d - 1, 0.9, 0, Math.PI * 2); ctx.fill();
    }
  }

  /** o: { kare, kizgin, uzaktan } — hücre merkezli çizer */
  function bomba(ctx, o) {
    const [sx, sy] = o.kizgin ? KIZGIN[o.kare] : NABIZ[o.kare];
    const R = 18.5;
    const cy = 5;
    ctx.translate(0, 25.5); ctx.scale(0.92, 0.92); ctx.translate(0, -25.5); // hücreye pay bırak
    CZ.golge(ctx, 0, 25.5, 17 * sx, 5, 0.3);
    if (o.kizgin) {
      ctx.fillStyle = rad(ctx, 0, cy, R * 0.6, 0, cy, R * 1.75, [[0, 'rgba(255,90,40,0.6)'], [1, 'rgba(255,90,40,0)']]);
      ctx.beginPath(); ctx.arc(0, cy, R * 1.75, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save();
    ctx.translate(0, 24.5); ctx.scale(sx, sy); ctx.translate(0, -24.5); // yere basarak esner

    // fitil ya da anten (gövdenin arkasında başlar)
    if (!o.uzaktan) {
      ctx.strokeStyle = INK; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(8, -15); ctx.quadraticCurveTo(12, -25, 20, -23); ctx.stroke();
      ctx.strokeStyle = '#D9B98A'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.strokeStyle = '#8A6A3A'; ctx.lineWidth = 2.8; ctx.setLineDash([1.6, 2.6]); ctx.stroke(); ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(7, -15); ctx.lineTo(12.5, -25); ctx.stroke();
      ctx.strokeStyle = '#C9D4E3'; ctx.lineWidth = 2.2; ctx.stroke();
    }

    // gövde
    const g = o.kizgin
      ? [[0, '#FFD9B0'], [0.3, '#FF6A3A'], [0.72, '#D0221C'], [1, '#6E0B12']]
      : [[0, '#8794B5'], [0.28, '#3B4868'], [0.7, '#1B2540'], [1, '#090F1E']];
    ctx.beginPath(); ctx.arc(0, cy, R, 0, Math.PI * 2);
    dolgu(ctx, rad(ctx, -7, cy - 8, 1.5, 0, cy, R * 1.05, g), 2.6);
    // alt kenar yansıması
    ctx.save();
    ctx.beginPath(); ctx.arc(0, cy, R - 1.3, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = o.kizgin ? 'rgba(255,200,120,0.55)' : 'rgba(120,170,255,0.4)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, cy, R - 2.8, Math.PI * 0.12, Math.PI * 0.62); ctx.stroke();
    ctx.restore();

    // pirinç amblem
    ctx.save(); ctx.translate(1.5, cy + 3.5);
    if (!o.uzaktan) {
      const capa = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, -6.6, 2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -4.6); ctx.lineTo(0, 7); ctx.moveTo(-4, -2); ctx.lineTo(4, -2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0.4, 6.8, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      };
      capa(o.kizgin ? '#5A0A0E' : '#0A1020', 4.2); capa(o.kizgin ? '#FFE58A' : '#F2B93B', 2.1);
    } else {
      // sinyal halkaları
      const dalga = (renk, lw) => {
        ctx.strokeStyle = renk; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, 4, 1.4, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 4, 5.4, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 4, 9.6, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
      };
      dalga(o.kizgin ? '#5A0A0E' : '#0A1020', 4.2); dalga(o.kizgin ? '#FFE58A' : '#6FE0FF', 2.1);
    }
    ctx.restore();

    // parlamalar
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.save(); ctx.translate(-8.5, cy - 9); ctx.rotate(-0.7);
    ctx.beginPath(); ctx.ellipse(0, 0, 5.6, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(-12.6, cy - 2.4, 1.4, 0, Math.PI * 2); ctx.fill();

    // ağız bileziği
    ctx.save(); ctx.translate(7.5, -13.5); ctx.rotate(0.42);
    rr(ctx, -6.5, -4, 13, 7.5, 2.4);
    dolgu(ctx, lin(ctx, -6.5, 0, 6.5, 0, [[0, '#FFE9A0'], [0.45, '#F0B93E'], [1, '#9A6A14']]), 2.2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-4, -2.6, 2.2, 4.6);
    ctx.restore();

    if (o.uzaktan) {
      // anten ucu lambası
      const yanik = o.kizgin || o.kare % 2 === 1;
      if (yanik) {
        ctx.fillStyle = rad(ctx, 12.5, -26, 0, 12.5, -26, 9, [[0, 'rgba(255,80,60,0.85)'], [1, 'rgba(255,80,60,0)']]);
        ctx.beginPath(); ctx.arc(12.5, -26, 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(12.5, -26, 3.6, 0, Math.PI * 2);
      dolgu(ctx, rad(ctx, 11.5, -27.2, 0.3, 12.5, -26, 3.8, yanik ? [[0, '#FFFFFF'], [0.4, '#FF6A52'], [1, '#B01212']] : [[0, '#B46A6A'], [1, '#5A1A1E']]), 1.8);
    }
    ctx.restore();

    if (!o.uzaktan) {
      // kıvılcım esnemeyle birlikte yukarı-aşağı oynar
      const ky = 24.5 + (-23 - 24.5) * sy;
      kivilcim(ctx, 20 * sx, ky, o.kizgin ? 5.6 : 4.4, o.kare + (o.kizgin ? 3 : 0));
    }
  }

  CZ.bombaSayfasi = () => {
    const ctx = CZ.sayfa('bomb_sheet', 8, 2);
    [false, true].forEach((uzaktan, row) => {
      for (let i = 0; i < 4; i++) CZ.hucre(ctx, i, row, (c) => bomba(c, { kare: i, kizgin: false, uzaktan }), true);
      for (let i = 0; i < 2; i++) CZ.hucre(ctx, 4 + i, row, (c) => bomba(c, { kare: i, kizgin: true, uzaktan }), true);
    });
  };
})();
