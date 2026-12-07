/**
 * @fileoverview Procedural teardrop fuselage with dorsal spine, intake fairing, and bronze collar accents.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { createLoftedBody } from '../utils/geometry.js';

export class Fuselage {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'fuselage';
  }

  init(context) {
    const mats = context.materials;
    const paintMat = mats.get('paint');
    const bronzeMat = mats.get('bronze');
    const darkMat = mats.get('darkStripe');
    const d = DIMENSIONS.fuselage;

    // Slender aerodynamic teardrop stations from nose (-Z) to tail (+Z)
    const stations = [
      { z: d.noseZ, rx: 0.06, ryTop: 0.06, ryBottom: 0.06, offsetY: -0.04 },
      { z: -4.35, rx: 0.19, ryTop: 0.18, ryBottom: 0.16, offsetY: -0.04 },
      { z: -3.85, rx: 0.36, ryTop: 0.27, ryBottom: 0.28, offsetY: -0.03 },
      { z: -3.15, rx: 0.5, ryTop: 0.18, ryBottom: 0.38, offsetY: -0.02 },
      { z: -2.25, rx: 0.64, ryTop: 0.16, ryBottom: 0.44, offsetY: -0.02 },
      { z: -1.1, rx: d.maxRadiusX * 0.96, ryTop: 0.16, ryBottom: 0.48, offsetY: -0.02 },
      { z: 0.25, rx: 0.66, ryTop: 0.3, ryBottom: 0.46, offsetY: 0.02 },
      { z: 1.25, rx: 0.54, ryTop: 0.54, ryBottom: 0.39, offsetY: 0.06 },
      { z: 2.35, rx: 0.36, ryTop: 0.4, ryBottom: 0.3, offsetY: 0.08 },
      { z: 3.45, rx: 0.23, ryTop: 0.29, ryBottom: 0.22, offsetY: 0.11 },
      { z: 4.45, rx: 0.13, ryTop: 0.19, ryBottom: 0.14, offsetY: 0.14 },
      { z: d.tailZ, rx: 0.03, ryTop: 0.05, ryBottom: 0.04, offsetY: 0.16 },
    ];

    const bodyGeo = createLoftedBody(stations, 44);
    const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
    bodyMesh.name = 'fuselage_hull';
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.group.add(bodyMesh);

    // Nose bronze accent collar right behind nose propeller spinner
    const collarGeo = new THREE.TorusGeometry(0.155, 0.02, 12, 28);
    const collarMesh = new THREE.Mesh(collarGeo, bronzeMat);
    collarMesh.name = 'fuselage_nose_collar';
    collarMesh.position.set(0, -0.04, d.noseZ + 0.07);
    this.group.add(collarMesh);

    // Aft dorsal spine fairing behind cabin roof
    const spineStations = [
      { z: 0.3, rx: 0.24, ryTop: 0.18, ryBottom: 0.04, offsetY: 0.56 },
      { z: 1.0, rx: 0.2, ryTop: 0.16, ryBottom: 0.04, offsetY: 0.52 },
      { z: 2.1, rx: 0.12, ryTop: 0.11, ryBottom: 0.02, offsetY: 0.38 },
      { z: 3.3, rx: 0.05, ryTop: 0.06, ryBottom: 0.01, offsetY: 0.28 },
    ];
    const spineGeo = createLoftedBody(spineStations, 20);
    const spineMesh = new THREE.Mesh(spineGeo, paintMat);
    spineMesh.name = 'fuselage_dorsal_spine';
    spineMesh.castShadow = true;
    this.group.add(spineMesh);

    // Subtle dark ventral keel strake along belly
    const keelGeo = new THREE.CapsuleGeometry(0.055, 4.4, 6, 12);
    keelGeo.rotateX(Math.PI / 2);
    const keelMesh = new THREE.Mesh(keelGeo, darkMat);
    keelMesh.name = 'fuselage_ventral_keel';
    keelMesh.position.set(0, -0.44, -0.35);
    keelMesh.scale.set(1.2, 0.38, 1);
    this.group.add(keelMesh);

    // Side aft engine/cooling louver vents (dark accent panels near rear wing root)
    for (const sign of [-1, 1]) {
      const ventGeo = new THREE.BoxGeometry(0.06, 0.16, 0.72);
      const ventMesh = new THREE.Mesh(ventGeo, darkMat);
      ventMesh.name = sign < 0 ? 'fuselage_vent_left' : 'fuselage_vent_right';
      ventMesh.position.set(sign * 0.44, 0.28, 1.95);
      ventMesh.rotation.y = sign * -0.14;
      this.group.add(ventMesh);
    }

    return this.group;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
