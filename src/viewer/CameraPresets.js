/**
 * @fileoverview Animated camera preset transitions (3/4, Top, Side, Front, Bottom, Cockpit).
 */

import * as THREE from 'three';

export const CAMERA_PRESETS = {
  ThreeQuarter: {
    pos: new THREE.Vector3(11.6, 4.7, -12.0),
    target: new THREE.Vector3(0.4, 0.1, 0.2),
  },
  Top: {
    pos: new THREE.Vector3(0, 22.8, 0.02),
    target: new THREE.Vector3(0, 0, -0.15),
  },
  Side: {
    pos: new THREE.Vector3(16.5, 1.5, 0),
    target: new THREE.Vector3(0, 0.1, 0),
  },
  Front: {
    pos: new THREE.Vector3(0, 1.5, -14.8),
    target: new THREE.Vector3(0, 0.1, 0),
  },
  Bottom: {
    pos: new THREE.Vector3(4.0, -12.0, -5.6),
    target: new THREE.Vector3(0, 0, -0.2),
  },
  Cockpit: {
    pos: new THREE.Vector3(2.2, 1.85, -4.6),
    target: new THREE.Vector3(0, 0.28, -1.35),
  },
};

export class CameraPresets {
  constructor() {
    this._camera = null;
    this._controls = null;
    this._transitioning = false;
    this._goalPos = new THREE.Vector3();
    this._goalTarget = new THREE.Vector3();
  }

  init(context) {
    this._camera = context.camera;
    this._controls = context.controls;

    context.bus?.on('camera:preset', (presetName) => {
      this.goTo(presetName);
    });

    context.bus?.on('camera:userInteraction', () => {
      this._transitioning = false;
    });

    return this;
  }

  goTo(presetName) {
    const preset = CAMERA_PRESETS[presetName];
    if (!preset || !this._camera) return;
    this._goalPos.copy(preset.pos);
    this._goalTarget.copy(preset.target);
    this._transitioning = true;
    document.body.dataset.cameraPreset = presetName;
  }

  update(dt) {
    if (!this._transitioning || !this._camera) return;
    const alpha = 1 - Math.exp(-5.5 * dt);
    this._camera.position.lerp(this._goalPos, alpha);
    if (this._controls) {
      this._controls.target.lerp(this._goalTarget, alpha);
      this._controls.update();
    } else {
      this._camera.lookAt(this._goalTarget);
    }

    const posDist = this._camera.position.distanceTo(this._goalPos);
    const tgtDist = this._controls ? this._controls.target.distanceTo(this._goalTarget) : 0;
    if (posDist < 0.03 && tgtDist < 0.03) {
      this._camera.position.copy(this._goalPos);
      if (this._controls) {
        this._controls.target.copy(this._goalTarget);
        this._controls.update();
      }
      this._transitioning = false;
    }
  }

  dispose() {
    this._transitioning = false;
    this._camera = null;
    this._controls = null;
  }
}
