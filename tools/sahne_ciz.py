#!/usr/bin/env python3
"""Bölüm sonu / oyun bitti / kampanya bitiş sahnelerini çizer (Canvas + Playwright) ve webp olarak kaydeder.
Kullanım: python3 tools/sahne_ciz.py   (repo kökünden)"""
import base64, io, os
from playwright.sync_api import sync_playwright
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROZET = "data:image/png;base64," + base64.b64encode(open(os.path.join(KOK, "tools/kaynak/popeye_rozet.png"), "rb").read()).decode()

JS = r"""
async (rozetUrl) => {
  const W = 1200, H = 400;
  const img = new Image(); img.src = rozetUrl; await img.decode();
  const out = {};
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const INK = '#16243D';

  function rays(ctx, cx, cy, c1, c2, n = 28) {
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 1400, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2); ctx.closePath(); ctx.fill();
    }
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 700);
    g.addColorStop(0, 'rgba(255,255,230,0.75)'); g.addColorStop(0.45, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(8,20,45,0.45)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function star(ctx, x, y, r, fill = '#FFD84D', rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(2, r * 0.14); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.25, r * 0.16, r * 0.1, -0.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function confetti(ctx, n) {
    const cols = ['#FF4E6A', '#FFD84D', '#46E39A', '#4FC3FF', '#B58CFF', '#FFFFFF', '#FF9A3D'];
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.translate(rnd() * W, rnd() * H); ctx.rotate(rnd() * 6.28);
      ctx.fillStyle = cols[(rnd() * cols.length) | 0];
      const w = 8 + rnd() * 12, h = 5 + rnd() * 6;
      if (rnd() < 0.3) { ctx.beginPath(); ctx.arc(0, 0, h * 0.7, 0, 7); ctx.fill(); } else ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
  function badge(ctx, cx, cy, size, rot, ring = '#FFD84D') {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    const r = size * 0.19, s = size / 2 + 9;
    ctx.beginPath(); ctx.roundRect(-s, -s, s * 2, s * 2, r + 9); ctx.fillStyle = ring; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  function bomb(ctx, x, y, r, lit = true) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x + r * 0.35, y - r * 0.95); ctx.quadraticCurveTo(x + r * 0.9, y - r * 1.7, x + r * 1.35, y - r * 1.35);
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = r * 0.09; ctx.strokeStyle = '#C9A06B'; ctx.stroke();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, '#7A859C'); g.addColorStop(0.5, '#2F3646'); g.addColorStop(1, '#141824');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = r * 0.1; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#4A5468'; ctx.beginPath(); ctx.roundRect(x + r * 0.08, y - r * 1.12, r * 0.55, r * 0.3, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.42, r * 0.2, r * 0.12, -0.7, 0, 7); ctx.fill();
    if (lit) { star(ctx, x + r * 1.38, y - r * 1.38, r * 0.42, '#FFE14D', 0.3); star(ctx, x + r * 1.38, y - r * 1.38, r * 0.2, '#FFFFFF', 0.9); }
    ctx.restore();
  }
  function spinach(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#2FA85A'; ctx.beginPath(); ctx.roundRect(-s * 0.5, -s * 0.7, s, s * 1.4, 8); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#C9D2DC'; ctx.fillRect(-s * 0.5, -s * 0.7, s, s * 0.16); ctx.strokeRect(-s * 0.5, -s * 0.7, s, s * 0.16);
    ctx.fillRect(-s * 0.5, s * 0.54, s, s * 0.16); ctx.strokeRect(-s * 0.5, s * 0.54, s, s * 0.16);
    ctx.fillStyle = '#F4F7E8'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.36, s * 0.3, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#1E7A3E'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.2, s * 0.12, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function trophy(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
    const g = ctx.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#E39A12'); g.addColorStop(0.45, '#FFF08A'); g.addColorStop(1, '#D98A0C'); ctx.fillStyle = g;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * s * 0.62, -s * 0.35, s * 0.3, 0, 7); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#F2B62A'; ctx.stroke(); }
    ctx.lineWidth = 5; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.8); ctx.lineTo(s * 0.6, -s * 0.8); ctx.quadraticCurveTo(s * 0.55, s * 0.1, 0, s * 0.2); ctx.quadraticCurveTo(-s * 0.55, s * 0.1, -s * 0.6, -s * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(-s * 0.1, s * 0.2, s * 0.2, s * 0.3); ctx.strokeRect(-s * 0.1, s * 0.2, s * 0.2, s * 0.3);
    ctx.beginPath(); ctx.roundRect(-s * 0.42, s * 0.5, s * 0.84, s * 0.24, 5); ctx.fill(); ctx.stroke();
    star(ctx, 0, -s * 0.38, s * 0.24, '#FFFFFF');
    ctx.restore();
  }
  function firework(ctx, x, y, r, col) {
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283; ctx.strokeStyle = col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 3, 0, 7); ctx.fill();
    }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.5); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function waves(ctx, y0, cols, amp = 9) {
    cols.forEach((c, k) => {
      const y = y0 + k * 26; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) ctx.lineTo(x, y + Math.sin(x / 46 + k * 1.7) * amp + Math.sin(x / 17 + k) * amp * 0.3);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x <= W; x += 10) ctx.lineTo(x, y + Math.sin(x / 46 + k * 1.7) * amp + Math.sin(x / 17 + k) * amp * 0.3);
      ctx.stroke();
    });
  }

  // ---------- 1) BÖLÜM TAMAM ----------
  { const [c, ctx] = mk(); seed = 11;
    rays(ctx, W / 2, H / 2 + 10, '#1E8FE0', '#FF9A2E');
    confetti(ctx, 90);
    spinach(ctx, 250, 235, 92, -0.22); bomb(ctx, 930, 250, 62);
    for (const [x, y, r, ro] of [[120, 90, 30, 0.2], [400, 80, 22, -0.3], [800, 70, 26, 0.4], [1085, 110, 34, -0.2], [1060, 320, 20, 0.5], [130, 330, 22, -0.4]]) star(ctx, x, y, r, '#FFD84D', ro);
    badge(ctx, W / 2, H / 2 + 4, 330, -0.05);
    out.victory_illustration = c.toDataURL('image/png'); }

  // ---------- 2) OYUN BİTTİ ----------
  { const [c, ctx] = mk(); seed = 23;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1230'); g.addColorStop(0.55, '#2B2A5C'); g.addColorStop(1, '#5A3A6E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * 200, 0.8 + rnd() * 1.6, 0, 7); ctx.fill(); }
    // ay
    const mg = ctx.createRadialGradient(930, 105, 20, 930, 105, 170); mg.addColorStop(0, 'rgba(255,244,200,0.55)'); mg.addColorStop(1, 'rgba(255,244,200,0)'); ctx.fillStyle = mg; ctx.fillRect(700, 0, 500, 300);
    ctx.fillStyle = '#FFF2C2'; ctx.beginPath(); ctx.arc(930, 105, 56, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(210,190,140,0.5)'; for (const [x, y, r] of [[912, 92, 10], [948, 120, 14], [940, 80, 6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    // bulutlar
    for (const [x, y, s] of [[180, 80, 1.2], [560, 55, 0.9], [1090, 60, 0.8]]) { ctx.fillStyle = 'rgba(30,32,70,0.85)'; for (const [dx, dy, r] of [[0, 0, 34], [38, -10, 42], [84, 0, 34], [44, 14, 40]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); } }
    waves(ctx, 250, ['#2A4F8C', '#1E3D73', '#152C57', '#0E1F40']);
    // ay yansıması
    ctx.fillStyle = 'rgba(255,242,194,0.28)'; for (let i = 0; i < 9; i++) ctx.fillRect(900 - i * 6 + rnd() * 30, 262 + i * 15, 60 + i * 12 - rnd() * 30, 4);
    // sönmüş bomba (yarı batık) + duman
    ctx.save(); ctx.translate(690, 268); ctx.rotate(0.25); bomb(ctx, 0, 0, 52, false); ctx.restore();
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = `rgba(220,225,240,${0.6 - i * 0.1})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(770 + i * 14, 175 - i * 32, 12 + i * 5, 7 + i * 3, -0.3, 0, 7); ctx.stroke(); }
    // denizci şapkası
    ctx.save(); ctx.translate(440, 262); ctx.rotate(-0.16); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-70, 10); ctx.quadraticCurveTo(-60, -66, 0, -66); ctx.quadraticCurveTo(62, -66, 70, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E6ECF5'; ctx.beginPath(); ctx.roundRect(-82, 4, 164, 26, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F2B62A'; ctx.beginPath(); ctx.arc(0, 17, 8, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    // öndeki dalga (nesneleri suya gömer)
    waves(ctx, 302, ['#152C57', '#0E1F40', '#0A1730'], 7);
    for (const [x, y, r, ro] of [[340, 150, 20, 0.3], [395, 110, 14, -0.2], [520, 140, 17, 0.5]]) star(ctx, x, y, r, '#FFD84D', ro);
    out.gameover_illustration = c.toDataURL('image/png'); }

  // ---------- 3) KAMPANYA TAMAM ----------
  { const [c, ctx] = mk(); seed = 37;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1A1147'); g.addColorStop(0.6, '#7A2E7E'); g.addColorStop(1, '#FF8A3D'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * 220, 0.8 + rnd() * 1.6, 0, 7); ctx.fill(); }
    ctx.save(); ctx.globalAlpha = 0.22; ctx.globalCompositeOperation = 'lighter'; rays(ctx, W / 2, H / 2 + 20, '#FFD84D', 'rgba(0,0,0,0)', 24); ctx.restore();
    for (const [x, y, r, col] of [[150, 110, 70, '#FFE14D'], [330, 70, 48, '#FF6B9A'], [900, 80, 58, '#6BFFB0'], [1070, 130, 74, '#6BD3FF'], [760, 50, 36, '#FFB36B']]) firework(ctx, x, y, r, col);
    waves(ctx, 330, ['#3A2A7A', '#241A57']);
    confetti(ctx, 70);
    trophy(ctx, 270, 250, 96); trophy(ctx, 930, 250, 96);
    for (const [x, y, r, ro] of [[420, 90, 24, 0.2], [790, 320, 22, -0.3], [410, 330, 20, 0.5], [800, 150, 18, -0.4]]) star(ctx, x, y, r, '#FFD84D', ro);
    badge(ctx, W / 2, H / 2 + 4, 330, 0.04, '#FFF08A');
    out.campaign_complete = c.toDataURL('image/png'); }
  return out;
}
"""

def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        res = pg.evaluate(JS, ROZET)
        for ad, url in res.items():
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGB")
            yol = os.path.join(KOK, "assets/backgrounds", ad + ".webp")
            im.save(yol, "WEBP", quality=90, method=6)
            print(ad, os.path.getsize(yol) // 1024, "KB")
        b.close()

if __name__ == "__main__":
    main()
