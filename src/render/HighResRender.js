/**
 * @fileoverview Exports a 4K (3840x2160) high-resolution PNG render with optional transparent background.
 */

import * as THREE from 'three';

export class HighResRender {
  constructor() {
    this._context = null;
  }

  init(context) {
    this._context = context;
    context.bus?.on('render:export4k', (opts = {}) => {
      const transparent = Boolean(opts?.transparent ?? context.settings?.transparent4K);
      this.export4K(transparent);
    });
    return this;
  }

  export4K(transparent = false) {
    const ctx = this._context;
    const { renderer, scene, camera } = ctx || {};
    if (!renderer || !scene || !camera) return;

    const targetWidth = 3840;
    const targetHeight = 2160;

    const prevSize = new THREE.Vector2();
    renderer.getSize(prevSize);
    const prevPixelRatio = renderer.getPixelRatio();
    const prevAspect = camera.aspect;
    const prevBg = scene.background;
    const prevFog = scene.fog;
    const prevClearAlpha = renderer.getClearAlpha();
    const envLayer = ctx.sceneManager?.getLayer('environment');
    const prevEnvVisible = envLayer ? envLayer.visible : true;

    try {
      renderer.setPixelRatio(1);
      renderer.setSize(targetWidth, targetHeight, false);
      camera.aspect = targetWidth / targetHeight;
      camera.updateProjectionMatrix();

      if (transparent) {
        scene.background = null;
        scene.fog = null;
        if (envLayer) envLayer.visible = false;
        renderer.setClearAlpha(0);
      }

      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');

      const link = document.createElement('a');
      link.download = `evtol-4k-${transparent ? 'alpha-' : ''}${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      scene.background = prevBg;
      scene.fog = prevFog;
      if (envLayer) envLayer.visible = prevEnvVisible;
      renderer.setClearAlpha(prevClearAlpha);
      renderer.setPixelRatio(prevPixelRatio);
      renderer.setSize(prevSize.x, prevSize.y, false);
      camera.aspect = prevAspect;
      camera.updateProjectionMatrix();
      if (typeof ctx.renderFrame === 'function') {
        ctx.renderFrame();
      }
    }
  }

  dispose() {
    this._context = null;
  }
}
