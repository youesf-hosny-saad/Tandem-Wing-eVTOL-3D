/**
 * @fileoverview Ducted lift fan materials: signature electric-blue inner duct/underside and dark grey blades/top rings.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';

export function createFanMaterials() {
  const fanBlue = new THREE.MeshStandardMaterial({
    name: 'mat_fan_blue',
    color: COLORS.aircraft.fanUndersideBlue,
    metalness: 0.28,
    roughness: 0.34,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });

  const fanTop = new THREE.MeshStandardMaterial({
    name: 'mat_fan_top',
    color: COLORS.aircraft.fanTopGrey,
    metalness: 0.45,
    roughness: 0.38,
    envMapIntensity: 1.0,
    side: THREE.DoubleSide,
  });

  const fanBlade = new THREE.MeshStandardMaterial({
    name: 'mat_fan_blade',
    color: COLORS.aircraft.fanTopGrey,
    metalness: 0.52,
    roughness: 0.3,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });

  const fanHub = new THREE.MeshStandardMaterial({
    name: 'mat_fan_hub',
    color: COLORS.aircraft.fanHubMetal,
    metalness: 0.72,
    roughness: 0.28,
    envMapIntensity: 1.15,
  });

  return { fanBlue, fanTop, fanBlade, fanHub };
}
