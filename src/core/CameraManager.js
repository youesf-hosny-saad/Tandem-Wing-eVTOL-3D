/**
 * @fileoverview PerspectiveCamera manager configured for scale-accurate eVTOL inspection.
 */

import * as THREE from 'three';

export class CameraManager {
  constructor() {
    this.camera = null;
  }

  init(context) {
    const container = context.container || document.getElementById('viewport');
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 1200);
    camera.position.set(11.6, 4.7, -12.0);
    camera.lookAt(0.4, 0.1, 0.2);

    this.camera = camera;
    context.camera = camera;
    context.cameraManager = this;
    return this;
  }

  setAspect(width, height) {
    if (!this.camera) return;
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.camera = null;
  }
}
