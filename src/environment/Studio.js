/**
 * @fileoverview Clean architectural studio cyclorama floor with subtle apron rings and radial contact shadow.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { DIMENSIONS } from '../config/dimensions.js';

export class Studio {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'env_studio';
    this._shadowDisc = null;
  }

  init(context) {
    const radius = DIMENSIONS.environment.studioFloorRadius;
    const floorY = -1.16;

    const floorGeo = new THREE.CircleGeometry(radius, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      name: 'mat_studio_floor',
      color: COLORS.environments.studioFloor,
      roughness: 0.78,
      metalness: 0.05,
      envMapIntensity: 0.55,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.name = 'studio_floor';
    floorMesh.position.y = floorY;
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);

    // Subtle concentric architectural helipad/apron rings
    for (const r of [4.8, 8.6, 13.5]) {
      const ringGeo = new THREE.RingGeometry(r - 0.035, r + 0.035, 72);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xb9c2ce,
        transparent: true,
        opacity: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.y = floorY + 0.02;
      this.group.add(ringMesh);
    }

    // Soft radial contact shadow beneath aircraft
    const shadowTex = context.textures?.get('contactShadow');
    const shadowGeo = new THREE.PlaneGeometry(14.5, 11.5);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex || null,
      color: 0x0f1622,
      transparent: true,
      opacity: shadowTex ? 0.55 : 0.2,
      depthWrite: false,
    });
    this._shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    this._shadowDisc.name = 'studio_contact_shadow';
    this._shadowDisc.position.set(0, floorY + 0.035, -0.2);
    this.group.add(this._shadowDisc);

    return this.group;
  }

  update(_dt, _elapsed, aircraftY = 0) {
    if (this._shadowDisc) {
      const scale = THREE.MathUtils.clamp(1 + aircraftY * 0.08, 0.85, 1.3);
      this._shadowDisc.scale.setScalar(scale);
      this._shadowDisc.material.opacity = THREE.MathUtils.clamp(0.52 - aircraftY * 0.12, 0.18, 0.6);
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
