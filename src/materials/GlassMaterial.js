/**
 * @fileoverview Tinted optical canopy glass material with software-WebGL transmission fallback.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export function createGlassMaterial(isSoftwareGl = false) {
  return new THREE.MeshPhysicalMaterial({
    name: 'mat_glass',
    color: COLORS.aircraft.canopyTint,
    metalness: 0.18,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 1.54,
    transmission: isSoftwareGl ? 0 : 0.18,
    thickness: 0.18,
    transparent: true,
    opacity: isSoftwareGl ? 0.86 : 0.88,
    envMapIntensity: 1.55,
    depthWrite: true,
  });
}
