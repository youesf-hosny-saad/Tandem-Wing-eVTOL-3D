/**
 * @fileoverview Brushed bronze/gold accent, structural alloy, and landing-gear tire materials.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export function createBronzeMaterial() {
  return new THREE.MeshPhysicalMaterial({
    name: 'mat_bronze',
    color: COLORS.aircraft.bronzeAccent,
    metalness: 0.86,
    roughness: 0.22,
    anisotropy: 0.65,
    clearcoat: 0.4,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.25,
  });
}

export function createMetalMaterial() {
  return new THREE.MeshStandardMaterial({
    name: 'mat_metal',
    color: COLORS.aircraft.strutMetal,
    metalness: 0.85,
    roughness: 0.28,
    envMapIntensity: 1.1,
  });
}

export function createTireMaterial() {
  return new THREE.MeshStandardMaterial({
    name: 'mat_tire',
    color: COLORS.aircraft.tireRubber,
    metalness: 0.05,
    roughness: 0.85,
    envMapIntensity: 0.5,
  });
}
