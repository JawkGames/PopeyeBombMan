// Unified Desktop Keyboard (with custom key remapping & input buffering) + Multi-Touch Mobile Controls.

export class InputManager {
  constructor(settings, callbacks = {}) {
    this.settings = settings;
    this.callbacks = callbacks;

    this.keysDown = new Set();
    this.dirStack = [];        // Maintains most-recent directional priority for crisp 4-way feel
    this.touchPointers = new Map(); // pointerId -> action name
    this.touchDirCounts = { up: 0, down: 0, left: 0, right: 0 };
    this.joyDir = null; // kayan joystick yönü
    this.joyDir2 = null; // çapraz tutuşta ikinci yön (köşe dönüşü için)

    // Input buffers (seconds remaining)
    this.bombBuffer = 0;
    this.remoteBuffer = 0;

    this.isListeningForRemap = null; // callback(code) when remapping in Settings

    this._bindKeyboard();
  }

  updateSettings(settings) {
    this.settings = settings;
  }

  _matchAction(code) {
    const custom = this.settings.keys || {};
    // Primary custom bindings + classic secondary defaults (WASD + Arrows + E + P)
    const map = {
      up: [custom.up || 'ArrowUp', 'ArrowUp', 'KeyW'],
      down: [custom.down || 'ArrowDown', 'ArrowDown', 'KeyS'],
      left: [custom.left || 'ArrowLeft', 'ArrowLeft', 'KeyA'],
      right: [custom.right || 'ArrowRight', 'ArrowRight', 'KeyD'],
      bomb: [custom.bomb || 'Space'],
      remote: [custom.remote || 'KeyX', 'KeyE'],
      pause: [custom.pause || 'Escape', 'KeyP'],
      fullscreen: [custom.fullscreen || 'KeyF'],
      mute: [custom.mute || 'KeyM'],
      boost: ['KeyB'],
    };

    // Prioritize exact custom bindings first so remaps never clash with secondary defaults
    for (const [action, keyCode] of Object.entries(custom)) {
      if (keyCode === code) return action;
    }
    for (const [action, codes] of Object.entries(map)) {
      if (codes.includes(code)) return action;
    }
    return null;
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();

      if (this.isListeningForRemap) {
        e.preventDefault();
        const fn = this.isListeningForRemap;
        this.isListeningForRemap = null;
        fn(e.code);
        return;
      }

      const action = this._matchAction(e.code);
      if (!action) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      const wasDown = this.keysDown.has(e.code);
      this.keysDown.add(e.code);

      if (['up', 'down', 'left', 'right'].includes(action)) {
        if (!this.dirStack.includes(action)) this.dirStack.push(action);
      } else if (!wasDown) {
        if (action === 'bomb') this.bombBuffer = 0.14;
        else if (action === 'remote') this.remoteBuffer = 0.14;
        else if (action === 'pause' && this.callbacks.onPause) this.callbacks.onPause();
        else if (action === 'fullscreen' && this.callbacks.onFullscreen) this.callbacks.onFullscreen();
        else if (action === 'mute' && this.callbacks.onMute) this.callbacks.onMute();
        else if (action === 'boost' && this.callbacks.onBoost) this.callbacks.onBoost();
      }
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
      const action = this._matchAction(e.code);
      if (['up', 'down', 'left', 'right'].includes(action)) {
        // Keep direction if another key mapped to same dir is still held
        const stillHeld = [...this.keysDown].some((c) => this._matchAction(c) === action);
        if (!stillHeld && this.touchDirCounts[action] <= 0) {
          this.dirStack = this.dirStack.filter((d) => d !== action);
        }
      }
    });

    window.addEventListener('blur', () => this.clearAll());
  }

  bindTouchControls(container) {
    if (!container) return;
    const buttons = container.querySelectorAll('[data-touch-action]');

    const releasePointer = (pid) => {
      const info = this.touchPointers.get(pid);
      if (!info) return;
      this.touchPointers.delete(pid);
      info.el.classList.remove('pressed');
      if (['up', 'down', 'left', 'right'].includes(info.action)) {
        this.touchDirCounts[info.action] = Math.max(0, this.touchDirCounts[info.action] - 1);
        if (this.touchDirCounts[info.action] === 0) {
          const kbHeld = [...this.keysDown].some((c) => this._matchAction(c) === info.action);
          if (!kbHeld) this.dirStack = this.dirStack.filter((d) => d !== info.action);
        }
      }
    };

    buttons.forEach((btn) => {
      const action = btn.dataset.touchAction;

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        btn.classList.add('pressed');
        this.touchPointers.set(e.pointerId, { action, el: btn });

        if (['up', 'down', 'left', 'right'].includes(action)) {
          this.touchDirCounts[action]++;
          this.dirStack = this.dirStack.filter((d) => d !== action);
          this.dirStack.push(action);
        } else if (action === 'bomb') {
          this.bombBuffer = 0.15;
          this.vibrate(14);
        } else if (action === 'remote') {
          this.remoteBuffer = 0.15;
          this.vibrate(18);
        } else if (action === 'pause' && this.callbacks.onPause) {
          this.callbacks.onPause();
        } else if (action === 'boost' && this.callbacks.onBoost) {
          this.callbacks.onBoost();
        }
      }, { passive: false });

      btn.addEventListener('pointerup', (e) => { e.preventDefault(); releasePointer(e.pointerId); }, { passive: false });
      btn.addEventListener('pointercancel', (e) => { releasePointer(e.pointerId); });
      btn.addEventListener('lostpointercapture', (e) => { releasePointer(e.pointerId); });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  vibrate(ms) {
    if (this.settings.vibration && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (_) {}
    }
  }

  update(dt) {
    if (this.bombBuffer > 0) this.bombBuffer = Math.max(0, this.bombBuffer - dt);
    if (this.remoteBuffer > 0) this.remoteBuffer = Math.max(0, this.remoteBuffer - dt);
  }

  /**
   * Kayan joystick (PUBG tarzı): bölgede nereye basılırsa taban orada belirir,
   * parmak çekildiği yöne (baskın eksen) yürünür. Taban parmak çok uzaklaşırsa onu takip eder.
   */
  bindJoystick(zone) {
    if (!zone) return;
    const base = zone.querySelector('.joy-base');
    const knob = zone.querySelector('.joy-knob');
    let pid = null;
    let ox = 0;
    let oy = 0;
    const radius = () => base.offsetWidth * 0.42;
    const dead = () => base.offsetWidth * 0.12;

    const place = (x, y) => {
      const r = zone.getBoundingClientRect();
      base.style.left = `${x - r.left}px`;
      base.style.top = `${y - r.top}px`;
    };
    const reset = () => {
      pid = null;
      this.joyDir = null;
      this.joyDir2 = null;
      zone.classList.remove('active');
      knob.style.transform = 'translate(-50%, -50%)';
      base.style.left = '';
      base.style.top = '';
    };

    zone.addEventListener('pointerdown', (e) => {
      if (pid !== null) return;
      e.preventDefault();
      if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();
      pid = e.pointerId;
      try { zone.setPointerCapture(pid); } catch (_) {}
      ox = e.clientX;
      oy = e.clientY;
      place(ox, oy);
      zone.classList.add('active');
    }, { passive: false });

    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid) return;
      e.preventDefault();
      // Taban ilk basılan yerde sabit; sadece içteki top parmakla kayar (halkanın dışına çıkmaz)
      const dx = e.clientX - ox;
      const dy = e.clientY - oy;
      const R = radius();
      const dist = Math.hypot(dx, dy);
      const k = dist > R ? R / dist : 1;
      knob.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
      const prev = this.joyDir;
      this.joyDir2 = null;
      if (dist < dead()) {
        this.joyDir = null;
      } else {
        const hx = dx > 0 ? 'right' : 'left';
        const vy = dy > 0 ? 'down' : 'up';
        const horiz = Math.abs(dx) > Math.abs(dy);
        this.joyDir = horiz ? hx : vy;
        // Küçük eksen ana eksenin %35'inden büyükse çapraz niyet var sayılır
        const minor = horiz ? Math.abs(dy) : Math.abs(dx);
        const major = horiz ? Math.abs(dx) : Math.abs(dy);
        if (minor > major * 0.35) this.joyDir2 = horiz ? vy : hx;
      }
      if (this.joyDir && this.joyDir !== prev) this.vibrate(6);
    }, { passive: false });

    const end = (e) => { if (e.pointerId === pid) reset(); };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    zone.addEventListener('lostpointercapture', end);
    zone.addEventListener('contextmenu', (e) => e.preventDefault());
    this._joyReset = reset;
  }

  /** Çapraz tutuluyorsa ana yöne dik ikinci yön (joystick veya iki tuş birden) */
  getSecondaryDirection() {
    if (this.joyDir) return this.joyDir2;
    const main = this.getDirection();
    if (!main) return null;
    const vert = main === 'up' || main === 'down';
    for (let i = this.dirStack.length - 2; i >= 0; i--) {
      const d = this.dirStack[i];
      if ((d === 'up' || d === 'down') !== vert) return d;
    }
    return null;
  }

  getDirection() {
    if (this.joyDir) return this.joyDir;
    if (this.dirStack.length === 0) return null;
    return this.dirStack[this.dirStack.length - 1];
  }

  consumeBomb() {
    if (this.bombBuffer > 0) {
      this.bombBuffer = 0;
      return true;
    }
    return false;
  }

  consumeRemote() {
    if (this.remoteBuffer > 0) {
      this.remoteBuffer = 0;
      return true;
    }
    return false;
  }

  clearAll() {
    this.keysDown.clear();
    this.dirStack = [];
    for (const info of this.touchPointers.values()) info.el.classList.remove('pressed');
    this.touchPointers.clear();
    this.touchDirCounts = { up: 0, down: 0, left: 0, right: 0 };
    this.bombBuffer = 0;
    this.remoteBuffer = 0;
    if (this._joyReset) this._joyReset();
  }
}
