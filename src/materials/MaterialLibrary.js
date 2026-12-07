/**
 * @fileoverview Single central registry for all aircraft PBR and emissive materials.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { createPaintMaterial, createDarkStripeMaterial, createWingtipCapMaterial } from './PaintMaterial.js';
import { createGlassMaterial } from './GlassMaterial.js';
import { createBronzeMaterial, createMetalMaterial, createTireMaterial } from './MetalMaterial.js';
import { createFanMaterials } from './FanMaterial.js';

export class MaterialLibrary {
  constructor() {
    this._materials = new Map();
    this._bus = null;
  }

  init(context) {
    const isSoftwareGl = Boolean(context.isSoftwareGl);
    this._bus = context.bus || null;

    this._materials.set('paint', createPaintMaterial());
    this._materials.set('darkStripe', createDarkStripeMaterial());
    this._materials.set('wingtipCap', createWingtipCapMaterial());
    this._materials.set('glass', createGlassMaterial(isSoftwareGl));
    this._materials.set('bronze', createBronzeMaterial());
    this._materials.set('metal', createMetalMaterial());
    this._materials.set('tire', createTireMaterial());

    const fanMats = createFanMaterials();
    this._materials.set('fanBlue', fanMats.fanBlue);
    this._materials.set('fanTop', fanMats.fanTop);
    this._materials.set('fanBlade', fanMats.fanBlade);
    this._materials.set('fanHub', fanMats.fanHub);

    this._materials.set(
      'interiorSeat',
      new THREE.MeshStandardMaterial({
        name: 'mat_interior_seat',
        color: COLORS.aircraft.interiorSeat,
        metalness: 0.08,
        roughness: 0.72,
      })
    );

    this._materials.set(
      'interiorDash',
      new THREE.MeshStandardMaterial({
        name: 'mat_interior_dash',
        color: COLORS.aircraft.interiorDash,
        metalness: 0.2,
        roughness: 0.55,
      })
    );

    this._materials.set(
      'interiorScreen',
      new THREE.MeshStandardMaterial({
        name: 'mat_interior_screen',
        color: 0x0b1622,
        emissive: COLORS.aircraft.interiorScreen,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );

    this._materials.set(
      'lightLeft',
      new THREE.MeshStandardMaterial({
        name: 'mat_nav_left',
        color: COLORS.navLights.portRed,
        emissive: COLORS.navLights.portRed,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      })
    );

    this._materials.set(
      'lightRight',
      new THREE.MeshStandardMaterial({
        name: 'mat_nav_right',
        color: COLORS.navLights.starboardGreen,
        emissive: COLORS.navLights.starboardGreen,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      })
    );

    this._materials.set(
      'lightTail',
      new THREE.MeshStandardMaterial({
        name: 'mat_nav_tail',
        color: COLORS.navLights.tailStrobe,
        emissive: COLORS.navLights.tailStrobe,
        emissiveIntensity: 1.8,
        roughness: 0.15,
      })
    );

    if (this._bus) {
      this._bus.on('quality:change', (preset) => {
        if (!preset) return;
        for (const mat of this._materials.values()) {
          if ('envMapIntensity' in mat) {
            mat.envMapIntensity = preset.envMapIntensity;
          }
        }
      });
    }

    context.materials = this;
    return this;
  }

  get(name) {
    return this._materials.get(name);
  }

  all() {
    return Array.from(this._materials.values());
  }

  dispose() {
    for (const mat of this._materials.values()) {
      mat.dispose();
    }
    this._materials.clear();
  }
}
