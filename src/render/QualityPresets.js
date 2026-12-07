/**
 * @fileoverview Applies quality presets (low | medium | high | ultra) across pixel ratio, shadows, and post-processing.
 */

import { QUALITY_PRESETS } from '../config/settings.js';

export class QualityPresets {
  constructor() {
    this.current = 'high';
    this._context = null;
  }

  init(context) {
    this._context = context;
    const initial = context.isSoftwareGl ? 'low' : (context.settings?.quality || 'high');
    this.apply(initial);

    context.bus?.on('quality:set', (name) => {
      this.apply(name);
    });

    return this;
  }

  apply(name) {
    const preset = QUALITY_PRESETS[name] || QUALITY_PRESETS.high;
    this.current = name;
    const ctx = this._context;
    if (!ctx) return;

    if (ctx.renderer) {
      const targetRatio = ctx.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, preset.pixelRatioCap);
      ctx.renderer.setPixelRatio(targetRatio);
    }

    if (ctx.sunLight && ctx.sunLight.shadow) {
      const sz = ctx.isSoftwareGl ? 512 : preset.shadowMapSize;
      if (ctx.sunLight.shadow.mapSize.width !== sz) {
        ctx.sunLight.shadow.mapSize.set(sz, sz);
        ctx.sunLight.shadow.map?.dispose();
        ctx.sunLight.shadow.map = null;
      }
    }

    ctx.bus?.emit('quality:change', preset);
  }

  dispose() {
    this._context = null;
  }
}
