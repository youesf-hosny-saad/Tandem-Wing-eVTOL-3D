/**
 * @fileoverview Animation loop powered by THREE.Timer (with Clock fallback); updates registered modules and renders frames.
 */

import * as THREE from 'three';

export class Loop {
  constructor() {
    this.timer = typeof THREE.Timer === 'function' ? new THREE.Timer() : null;
    this.clock = this.timer ? null : new THREE.Clock();
    this.modules = [];
    this.running = false;
    this._frameId = 0;
    this._context = null;
    this._tick = this._tick.bind(this);
  }

  init(context) {
    this._context = context;
    context.loop = this;
    return this;
  }

  register(mod) {
    if (mod && typeof mod.update === 'function' && !this.modules.includes(mod)) {
      this.modules.push(mod);
    }
  }

  unregister(mod) {
    this.modules = this.modules.filter((m) => m !== mod);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock?.start();
    this._frameId = window.requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    window.cancelAnimationFrame(this._frameId);
  }

  _tick(timestamp) {
    if (!this.running || !this._context) return;

    let rawDt = 0.016;
    let elapsed = 0;

    if (this.timer) {
      this.timer.update(timestamp);
      rawDt = this.timer.getDelta();
      elapsed = this.timer.getElapsed();
    } else if (this.clock) {
      rawDt = this.clock.getDelta();
      elapsed = this.clock.elapsedTime;
    }

    const dt = Math.min(rawDt, 0.1);

    for (let i = 0; i < this.modules.length; i++) {
      this.modules[i].update(dt, elapsed);
    }

    if (typeof this._context.renderFrame === 'function') {
      this._context.renderFrame();
    } else if (this._context.renderer && this._context.scene && this._context.camera) {
      this._context.renderer.render(this._context.scene, this._context.camera);
    }

    if (this._context.isSoftwareGl && this._context.rendererModule) {
      this._context.rendererModule.afterDraw(() => {
        if (this.running) {
          this._frameId = window.requestAnimationFrame(this._tick);
        }
      });
    } else {
      this._frameId = window.requestAnimationFrame(this._tick);
    }
  }

  dispose() {
    this.stop();
    this.timer?.dispose?.();
    this.modules = [];
    this._context = null;
  }
}
