// Yatay kaydırmalı kamera. Görüş genişliği ekranın en-boy oranına göre değişir (game.js ayarlar).
// Dokunmatik tuşlar oyunun üstünde durduğu için kamera, arenanın kenarlarından "pad" kadar taşabilir:
// böylece Popeye en soldayken/sağdayken tuşların altında kalmaz.

import { CANVAS_W, TILE_SIZE } from './config.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.viewW = CANVAS_W;
    this.worldW = CANVAS_W;
    this.padL = 0;
    this.padR = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  configure(mapCols) {
    this.worldW = mapCols * TILE_SIZE;
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  setView(viewW, padL = 0, padR = 0) {
    this.viewW = viewW;
    this.padL = padL;
    this.padR = padR;
  }

  _clampX(x) {
    const lo = -this.padL;
    const hi = this.worldW - this.viewW + this.padR;
    if (hi <= lo) return (this.worldW - this.viewW) / 2 + (this.padR - this.padL) / 2; // arena ekrana sığıyor: ortala
    return Math.max(lo, Math.min(hi, x));
  }

  triggerShake(intensity = 5, duration = 0.22, settings = {}) {
    if (!settings.screenShake || settings.reducedMotion) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  update(targetX, targetY, dt, snap = false) {
    const desiredX = this._clampX(targetX - this.viewW / 2);
    if (snap) {
      this.x = desiredX;
    } else {
      const smooth = 1 - Math.exp(-10 * dt);
      this.x = this._clampX(this.x + (desiredX - this.x) * smooth);
    }
    this.y = 0;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const mag = this.shakeIntensity * (this.shakeTime / 0.22);
      this.shakeX = (Math.random() * 2 - 1) * mag;
      this.shakeY = (Math.random() * 2 - 1) * mag;
      if (this.shakeTime <= 0) {
        this.shakeIntensity = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }
    }
  }

  getRenderOffset() {
    return {
      x: Math.round(this.x + this.shakeX),
      y: Math.round(this.y + this.shakeY),
    };
  }
}
