/**
 * @fileoverview Captures and downloads a crisp PNG screenshot at the current viewport resolution.
 */

export class Screenshot {
  constructor() {
    this._context = null;
  }

  init(context) {
    this._context = context;
    context.bus?.on('render:screenshot', () => {
      this.capture();
    });
    return this;
  }

  capture() {
    const ctx = this._context;
    if (!ctx?.renderer || !ctx.scene || !ctx.camera) return;

    if (typeof ctx.renderFrame === 'function') {
      ctx.renderFrame();
    } else {
      ctx.renderer.render(ctx.scene, ctx.camera);
    }

    const dataUrl = ctx.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `evtol-view-${Date.now()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  dispose() {
    this._context = null;
  }
}
