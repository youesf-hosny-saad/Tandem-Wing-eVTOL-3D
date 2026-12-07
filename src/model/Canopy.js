/**
 * @fileoverview Dark tinted cockpit canopy & panoramic cabin side glazing with flush bronze structural framing.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { createLoftedBody } from '../utils/geometry.js';

export class Canopy {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'canopy';
  }

  init(context) {
    const mats = context.materials;
    const glassMat = mats.get('glass');
    const bronzeMat = mats.get('bronze');
    const darkMat = mats.get('darkStripe');
    const d = DIMENSIONS.canopy;

    // 1. Wraparound upper windshield + dorsal cockpit canopy sitting proud of fuselage crown
    const glassStations = [
      { z: -3.65, rx: 0.18, ryTop: 0.12, ryBottom: 0.02, offsetY: 0.14 },
      { z: -3.1, rx: 0.45, ryTop: 0.29, ryBottom: 0.05, offsetY: 0.22 },
      { z: -2.4, rx: 0.59, ryTop: 0.37, ryBottom: 0.08, offsetY: 0.32 },
      { z: -1.4, rx: 0.65, ryTop: 0.38, ryBottom: 0.08, offsetY: 0.36 },
      { z: -0.4, rx: 0.61, ryTop: 0.35, ryBottom: 0.07, offsetY: 0.36 },
      { z: 0.28, rx: 0.45, ryTop: 0.24, ryBottom: 0.05, offsetY: 0.4 },
      { z: d.endZ, rx: 0.16, ryTop: 0.1, ryBottom: 0.02, offsetY: 0.48 },
    ];

    const glassGeo = createLoftedBody(glassStations, 36);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.name = 'canopy_glass';
    glassMesh.renderOrder = 2;
    this.group.add(glassMesh);

    // 2. Large dark tinted panoramic side cabin door windows (matching reference image 1)
    const sideWindowStations = [
      { z: -1.55, rx: 0.68, ryTop: 0.32, ryBottom: 0.28, offsetY: 0.08 },
      { z: -1.1, rx: 0.735, ryTop: 0.36, ryBottom: 0.31, offsetY: 0.08 },
      { z: -0.4, rx: 0.70, ryTop: 0.34, ryBottom: 0.29, offsetY: 0.08 },
      { z: 0.12, rx: 0.58, ryTop: 0.26, ryBottom: 0.22, offsetY: 0.1 },
    ];
    const sideGlassGeo = createLoftedBody(sideWindowStations, 28);
    const sideGlassMesh = new THREE.Mesh(sideGlassGeo, glassMat);
    sideGlassMesh.name = 'canopy_cabin_windows';
    sideGlassMesh.renderOrder = 2;
    this.group.add(sideGlassMesh);

    // 3. Sleek bronze windshield center divider & roof arch rib
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.23, -3.52),
      new THREE.Vector3(0, 0.52, -2.55),
      new THREE.Vector3(0, 0.74, -1.45),
      new THREE.Vector3(0, 0.71, -0.35),
      new THREE.Vector3(0, 0.59, 0.48),
    ]);
    const spineGeo = new THREE.TubeGeometry(archCurve, 28, 0.022, 8, false);
    const spineMesh = new THREE.Mesh(spineGeo, bronzeMat);
    spineMesh.name = 'canopy_center_frame';
    this.group.add(spineMesh);

    // Transverse B-pillar hoop separating front windshield from cabin glass
    const pillarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.63, 0.22, -1.64),
      new THREE.Vector3(-0.56, 0.56, -1.58),
      new THREE.Vector3(0, 0.735, -1.52),
      new THREE.Vector3(0.56, 0.56, -1.58),
      new THREE.Vector3(0.63, 0.22, -1.64),
    ]);
    const pillarGeo = new THREE.TubeGeometry(pillarCurve, 24, 0.026, 8, false);
    const pillarMesh = new THREE.Mesh(pillarGeo, bronzeMat);
    pillarMesh.name = 'canopy_b_pillar';
    this.group.add(pillarMesh);

    // Signature gold/bronze U-shaped aft roof accent (matching reference image 1)
    const roofTrimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.58, 0.16),
      new THREE.Vector3(-0.22, 0.61, d.roofAccentZ),
      new THREE.Vector3(0, 0.59, d.roofAccentZ + 0.14),
      new THREE.Vector3(0.22, 0.61, d.roofAccentZ),
      new THREE.Vector3(0.34, 0.58, 0.16),
    ]);
    const roofTrimGeo = new THREE.TubeGeometry(roofTrimCurve, 20, 0.028, 8, false);
    const roofTrimMesh = new THREE.Mesh(roofTrimGeo, bronzeMat);
    roofTrimMesh.name = 'canopy_roof_accent';
    this.group.add(roofTrimMesh);

    // Dark side window sill trim strips
    for (const sign of [-1, 1]) {
      const sillCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.45, 0.18, -3.0),
        new THREE.Vector3(sign * 0.68, 0.12, -1.6),
        new THREE.Vector3(sign * 0.69, 0.12, -0.35),
        new THREE.Vector3(sign * 0.52, 0.26, 0.3),
      ]);
      const sillGeo = new THREE.TubeGeometry(sillCurve, 20, 0.022, 8, false);
      const sillMesh = new THREE.Mesh(sillGeo, darkMat);
      sillMesh.name = sign < 0 ? 'canopy_sill_left' : 'canopy_sill_right';
      this.group.add(sillMesh);
    }

    return this.group;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
