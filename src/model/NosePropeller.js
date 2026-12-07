/**
 * @fileoverview Nose tractor propeller assembly with conical bronze spinner and 3 curved scimitar blades.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { createCurvedBladeGeometry } from '../utils/geometry.js';

export class NosePropeller {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'nose_propeller';
    this.rotor = new THREE.Group();
    this.rotor.name = 'nose_propeller_rotor';
    this.angle = 0;
  }

  init(context) {
    const mats = context.materials;
    const bronzeMat = mats.get('bronze');
    const bladeMat = mats.get('fanBlade');
    const hubMat = mats.get('fanHub');
    const d = DIMENSIONS.nosePropeller;

    // Conical nose spinner facing -Z
    const spinnerGeo = new THREE.ConeGeometry(d.spinnerRadius, d.spinnerLength, 24);
    spinnerGeo.rotateX(-Math.PI / 2);
    const spinnerMesh = new THREE.Mesh(spinnerGeo, hubMat);
    spinnerMesh.name = 'nose_prop_spinner';
    spinnerMesh.position.z = -d.spinnerLength * 0.45;
    this.rotor.add(spinnerMesh);

    const flangeGeo = new THREE.CylinderGeometry(d.spinnerRadius * 1.02, d.spinnerRadius * 1.02, 0.05, 24);
    flangeGeo.rotateX(Math.PI / 2);
    const flangeMesh = new THREE.Mesh(flangeGeo, bronzeMat);
    flangeMesh.name = 'nose_prop_flange';
    this.rotor.add(flangeMesh);

    const bladeGeo = createCurvedBladeGeometry({
      rootR: d.spinnerRadius * 0.72,
      tipR: d.bladeRadius,
      rootChord: d.bladeChord,
      tipChord: d.bladeChord * 0.48,
      rootPitch: 0.62,
      tipPitch: 0.25,
      sweepCurve: 0.075,
      thickness: 0.015,
      spanSegments: 9,
      chordSegments: 5,
    });
    // Orient blade span along radial XY plane around Z axis
    bladeGeo.rotateX(Math.PI / 2);

    for (let i = 0; i < d.bladeCount; i++) {
      const a = (i / d.bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.name = `nose_prop_blade_${i}`;
      blade.rotation.z = a;
      blade.castShadow = true;
      this.rotor.add(blade);
    }

    this.group.add(this.rotor);
    this.group.position.set(0, d.mountY, d.mountZ);
    this.group.userData.spin = (deltaAngle) => this.spin(deltaAngle);
    return this.group;
  }

  spin(deltaAngle) {
    this.angle += deltaAngle;
    this.rotor.rotation.z = this.angle;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
