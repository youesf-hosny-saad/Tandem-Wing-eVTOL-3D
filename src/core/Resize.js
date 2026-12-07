/**
 * @fileoverview Handles viewport resize events and notifies camera, renderer, and post-processing via EventBus.
 */

export class Resize {
  constructor() {
    this._context = null;
    this._onResize = this._onResize.bind(this);
  }

  init(context) {
    this._context = context;
    window.addEventListener('resize', this._onResize);
    return this;
  }

  _onResize() {
    if (!this._context) return;
    const container = this._context.container || document.getElementById('viewport');
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;

    this._context.cameraManager?.setAspect(width, height);
    this._context.renderer?.setSize(width, height);
    this._context.bus?.emit('viewport:resize', { width, height });
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this._context = null;
  }
}
