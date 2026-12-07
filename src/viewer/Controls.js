/**
 * @fileoverview OrbitControls wrapper with damping, polar/distance limits, auto-rotate, and preset interruption.
 */

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class Controls {
  constructor() {
    this.controls = null;
    this._bus = null;
    this._onStart = () => {
      this._bus?.emit('camera:userInteraction');
    };
  }

  init(context) {
    this._bus = context.bus || null;
    const camera = context.camera;
    const dom = context.renderer?.domElement;
    if (!camera || !dom) return this;

    const controls = new OrbitControls(camera, dom);
    controls.enableDamping = !context.isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 48;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.target.set(0.4, 0.1, 0.2);
    controls.autoRotate = Boolean(context.settings?.autoRotate);
    controls.autoRotateSpeed = 0.9;
    controls.update();

    controls.addEventListener('start', this._onStart);

    context.bus?.on('controls:autoRotate', (val) => {
      controls.autoRotate = Boolean(val);
    });

    this.controls = controls;
    context.controls = controls;
    return this;
  }

  update() {
    this.controls?.update();
  }

  dispose() {
    if (this.controls) {
      this.controls.removeEventListener('start', this._onStart);
      this.controls.dispose();
      this.controls = null;
    }
  }
}
