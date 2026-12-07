/**
 * @fileoverview Primary directional sunlight with tightly fitted orthographic shadow frustum.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export class SunLight {
  constructor() {
    this.light = null;
  }

  init(context) {
    const sun = new THREE.DirectionalLight(COLORS.lighting.sunNoon, 2.2);
    sun.name = 'sun_light';
    sun.position.set(16, 24, -14);
    sun.castShadow = !context.isSoftwareGl;

    sun.shadow.mapSize.width = context.isSoftwareGl ? 512 : 2048;
    sun.shadow.mapSize.height = context.isSoftwareGl ? 512 : 2048;
    const d = 12;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 75;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;

    this.light = sun;
    return sun;
  }

  applyTimeState(state) {
    if (!this.light || !state) return;
    this.light.position.copy(state.sunPos);
    this.light.color.copy(state.sunColor);
    this.light.intensity = state.sunIntensity;
  }

  dispose() {
    this.light?.dispose?.();
    this.light = null;
  }
}
