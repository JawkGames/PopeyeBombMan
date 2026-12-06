// Smooth horizontal scrolling camera with strict arena boundaries and optional screen shake.

import { CANVAS_W, CANVAS_H, TILE_SIZE } from './config.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.maxX = 0;
    this.maxY = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  configure(mapCols, mapRows) {
    const worldW = mapCols * TILE_SIZE;
    const worldH = mapRows * TILE_SIZE;
    this.maxX = Math.max(0, worldW - CANVAS_W);
    this.maxY = Math.max(0, worldH - CANVAS_H);
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  triggerShake(intensity = 5, duration = 0.22, settings = {}) {
    if (!settings.screenShake || settings.reducedMotion) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  update(targetX, targetY, dt, snap = false) {
    const desiredX = Math.max(0, Math.min(this.maxX, targetX - CANVAS_W / 2));
    const desiredY = Math.max(0, Math.min(this.maxY, targetY - CANVAS_H / 2));

    if (snap) {
      this.x = desiredX;
      this.y = desiredY;
    } else {
      const smooth = 1 - Math.exp(-10 * dt);
      this.x += (desiredX - this.x) * smooth;
      this.y += (desiredY - this.y) * smooth;
    }

    // Clamp cleanly to integer boundaries
    this.x = Math.max(0, Math.min(this.maxX, this.x));
    this.y = Math.max(0, Math.min(this.maxY, this.y));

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
