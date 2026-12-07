/**
 * @fileoverview Translucent X-Ray structural inspection mode preserving interior seats, avionics, and nav lights.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export class XRayMode {
  constructor() {
    this.active = false;
    this._savedMaterials = new Map();
    this._xrayMat = null;
    this._aircraft = null;
    this._bus = null;
  }

  init(context) {
    this._aircraft = context.aircraft || null;
    this._bus = context.bus || null;

    this._xrayMat = new THREE.MeshPhysicalMaterial({
      name: 'mat_xray',
      color: COLORS.wireframe.xrayTint,
      emissive: 0x0a3d5f,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    context.bus?.on('xray:toggle', (val) => {
      const next = typeof val === 'boolean' ? val : !this.active;
      this.setEnabled(next);
    });

    context.bus?.on('visualmode:set', (mode) => {
      this.setEnabled(mode === 'XRay');
    });

    return this;
  }

  setEnabled(enabled) {
    if (this.active === enabled || !this._aircraft) return;
    this.active = enabled;

    if (enabled) {
      this._aircraft.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        // Keep interior, rotor blades, and nav light bulbs solid for structural clarity
        if (
          obj.name.startsWith('interior_') ||
          obj.name.includes('light_') ||
          obj.name.includes('_blade_')
        ) {
          return;
        }
        this._savedMaterials.set(obj, obj.material);
        obj.material = this._xrayMat;
      });
    } else {
      for (const [obj, origMat] of this._savedMaterials.entries()) {
        obj.material = origMat;
      }
      this._savedMaterials.clear();
    }

    this._bus?.emit('edges:xraySync', enabled);
  }

  dispose() {
    this.setEnabled(false);
    this._xrayMat?.dispose();
    this._savedMaterials.clear();
    this._aircraft = null;
  }
}
