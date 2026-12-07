/**
 * @fileoverview Toggles wireframe rendering across all aircraft materials and safely restores originals.
 */

export class WireframeMode {
  constructor() {
    this.active = false;
    this._saved = new Map();
    this._aircraft = null;
  }

  init(context) {
    this._aircraft = context.aircraft || null;

    context.bus?.on('wireframe:toggle', (val) => {
      const next = typeof val === 'boolean' ? val : !this.active;
      this.setEnabled(next);
    });

    context.bus?.on('visualmode:set', (mode) => {
      this.setEnabled(mode === 'Wireframe');
    });

    return this;
  }

  setEnabled(enabled) {
    if (this.active === enabled || !this._aircraft) return;
    this.active = enabled;

    this._aircraft.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (enabled) {
          if (!this._saved.has(m)) {
            this._saved.set(m, Boolean(m.wireframe));
          }
          m.wireframe = true;
        } else if (this._saved.has(m)) {
          m.wireframe = this._saved.get(m);
        }
      }
    });

    if (!enabled) {
      this._saved.clear();
    }
  }

  dispose() {
    this.setEnabled(false);
    this._saved.clear();
    this._aircraft = null;
  }
}
