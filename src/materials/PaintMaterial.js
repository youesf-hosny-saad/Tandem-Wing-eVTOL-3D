/**
 * @fileoverview Physical aerospace paint material with clearcoat for the pearl white-cream eVTOL airframe.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export function createPaintMaterial() {
  return new THREE.MeshPhysicalMaterial({
    name: 'mat_paint',
    color: COLORS.aircraft.pearlWhite,
    metalness: 0.12,
    roughness: 0.24,
    clearcoat: 0.92,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });
}

export function createDarkStripeMaterial() {
  return new THREE.MeshPhysicalMaterial({
    name: 'mat_dark_stripe',
    color: COLORS.aircraft.darkStripe,
    metalness: 0.25,
    roughness: 0.36,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.0,
    side: THREE.DoubleSide,
  });
}

export function createWingtipCapMaterial() {
  return new THREE.MeshStandardMaterial({
    name: 'mat_wingtip_cap',
    color: COLORS.aircraft.wingtipCap,
    metalness: 0.35,
    roughness: 0.42,
    envMapIntensity: 1.0,
  });
}
