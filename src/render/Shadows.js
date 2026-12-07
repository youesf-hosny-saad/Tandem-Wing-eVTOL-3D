/**
 * @fileoverview Manages directional shadow map toggling and soft shadow configuration.
 */

export class Shadows {
  constructor() {
    this._renderer = null;
    this._sunLight = null;
    this.enabled = true;
  }

  init(context) {
    this._renderer = context.renderer;
    this._sunLight = context.sunLight;
    this.enabled = !context.isSoftwareGl && (context.settings?.shadowsEnabled ?? true);
    this.setEnabled(this.enabled);

    context.bus?.on('shadows:toggle', (val) => {
      this.setEnabled(Boolean(val));
    });

    return this;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this._renderer) {
      this._renderer.shadowMap.enabled = enabled;
      this._renderer.shadowMap.needsUpdate = true;
    }
    if (this._sunLight) {
      this._sunLight.castShadow = enabled;
    }
  }

  dispose() {
    this._renderer = null;
    this._sunLight = null;
  }
}
