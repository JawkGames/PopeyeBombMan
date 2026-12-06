// Arcade visual particles, cartoon debris, spinach auras, confetti, and floating score popups.
import { SHEET_COLS, cellOf } from './config.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.texts = [];
  }

  clear() {
    this.particles = [];
    this.texts = [];
  }

  spawnDebris(x, y, type = 1, count = 6, reducedMotion = false) {
    const n = reducedMotion ? Math.ceil(count / 2) : count;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
      const spd = 60 + Math.random() * 110;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        gravity: 260,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        size: 16 + Math.random() * 10,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        spriteIdx: type, // 0=smoke, 1=wood, 2=barrel, 3=rock, 4=star, 5=spinach, 6=bubble, 7=confetti
      });
    }
  }

  spawnSmoke(x, y, count = 4, reducedMotion = false) {
    const n = reducedMotion ? 2 : count;
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 28,
        vy: -25 - Math.random() * 35,
        gravity: -15,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2,
        size: 20 + Math.random() * 14,
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65,
        spriteIdx: 0,
      });
    }
  }

  spawnSparkles(x, y, count = 8, spriteIdx = 4, reducedMotion = false) {
    const n = reducedMotion ? 3 : count;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n;
      const spd = 45 + Math.random() * 85;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        gravity: 40,
        rot: 0,
        vrot: 4,
        size: 18 + Math.random() * 8,
        life: 0.5 + Math.random() * 0.2,
        maxLife: 0.7,
        spriteIdx,
      });
    }
  }

  spawnConfetti(viewX, viewW, reducedMotion = false, viewY = 0) {
    if (reducedMotion) return;
    for (let i = 0; i < 24; i++) {
      this.particles.push({
        x: viewX + Math.random() * viewW,
        y: viewY - 15 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 60,
        vy: 80 + Math.random() * 90,
        gravity: 35,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        size: 16 + Math.random() * 8,
        life: 2.2 + Math.random() * 1.2,
        maxLife: 3.4,
        spriteIdx: 7,
      });
    }
  }

  spawnFloatingText(x, y, text, color = '#FFF370', scale = 1.0) {
    this.texts.push({
      x, y, text, color, scale,
      life: 1.05,
      maxLife: 1.05,
      vy: -42,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= 0.96;
    }
  }

  draw(ctx, particlesImg) {
    if (particlesImg) {
      const PC = cellOf(particlesImg, SHEET_COLS.particles);
      for (const p of this.particles) {
        const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(
          particlesImg,
          p.spriteIdx * PC, 0, PC, PC,
          -p.size / 2, -p.size / 2, p.size, p.size
        );
        ctx.restore();
      }
    }

    // Crisp cartoon floating score & event callouts
    for (const t of this.texts) {
      const alpha = Math.max(0, Math.min(1, t.life / 0.35));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(18 * t.scale)}px "Trebuchet MS", "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#101E36';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}
