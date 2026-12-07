/**
 * @fileoverview Vertical rudder fin, horizontal T-tail stabilizer, and aft tail fairing pod.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';

export class Tail {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'tail';
  }

  init(context) {
    const mats = context.materials;
    const paintMat = mats.get('paint');
    const darkMat = mats.get('darkStripe');
    const bronzeMat = mats.get('bronze');
    const d = DIMENSIONS.tail;

    // Vertical stabilizer fin extruded along X, swept aft
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(d.finRootChord, 0);
    finShape.lineTo(d.finSweep + d.finTipChord, d.finHeight);
    finShape.lineTo(d.finSweep, d.finHeight);
    finShape.closePath();

    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: d.finThickness,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    finGeo.translate(0, 0, -d.finThickness * 0.5);
    // Map shape X -> +Z (aft), shape Y -> +Y (up), extrude Z -> X (thickness)
    finGeo.rotateY(-Math.PI / 2);

    const finMesh = new THREE.Mesh(finGeo, paintMat);
    finMesh.name = 'tail_fin';
    finMesh.position.set(0, d.mountY, d.mountZ - d.finRootChord * 0.45);
    finMesh.castShadow = true;
    finMesh.receiveShadow = true;
    this.group.add(finMesh);

    // Dark rudder trailing trim band
    const rudderBandGeo = new THREE.BoxGeometry(d.finThickness * 0.6, d.finHeight * 0.65, 0.09);
    const rudderBandMesh = new THREE.Mesh(rudderBandGeo, darkMat);
    rudderBandMesh.name = 'tail_rudder_trim';
    rudderBandMesh.position.set(0, d.mountY + d.finHeight * 0.46, d.mountZ + d.finRootChord * 0.46);
    rudderBandMesh.rotation.x = -0.32;
    this.group.add(rudderBandMesh);

    // Horizontal stabilizer (left & right swept halves)
    const halfSpan = d.hStabSpan * 0.5;
    const hShape = new THREE.Shape();
    hShape.moveTo(0, d.hStabRootChord * 0.5);
    hShape.lineTo(halfSpan, d.hStabTipChord * 0.5 - d.hStabSweep);
    hShape.lineTo(halfSpan, -d.hStabTipChord * 0.5 - d.hStabSweep);
    hShape.lineTo(0, -d.hStabRootChord * 0.5);
    hShape.closePath();

    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: d.hStabThickness,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    hGeo.rotateX(-Math.PI / 2);

    const rightStab = new THREE.Mesh(hGeo, paintMat);
    rightStab.name = 'tail_stabilizer_right';
    rightStab.position.set(0, d.hStabY, d.hStabZ);
    rightStab.castShadow = true;

    const leftStabGeo = hGeo.clone();
    leftStabGeo.scale(-1, 1, 1);
    const leftIdx = leftStabGeo.index;
    if (leftIdx) {
      for (let i = 0; i < leftIdx.array.length; i += 3) {
        const t = leftIdx.array[i + 1];
        leftIdx.array[i + 1] = leftIdx.array[i + 2];
        leftIdx.array[i + 2] = t;
      }
      leftIdx.needsUpdate = true;
    } else {
      const p = leftStabGeo.attributes.position;
      for (let i = 0; i < p.count; i += 3) {
        for (let k = 0; k < 3; k++) {
          const tmp = p.array[(i + 1) * 3 + k];
          p.array[(i + 1) * 3 + k] = p.array[(i + 2) * 3 + k];
          p.array[(i + 2) * 3 + k] = tmp;
        }
      }
    }
    leftStabGeo.computeVertexNormals();

    const leftStab = new THREE.Mesh(leftStabGeo, paintMat);
    leftStab.name = 'tail_stabilizer_left';
    leftStab.position.set(0, d.hStabY, d.hStabZ);
    leftStab.castShadow = true;

    const stabGroup = new THREE.Group();
    stabGroup.name = 'tail_stabilizer';
    stabGroup.add(leftStab, rightStab);
    this.group.add(stabGroup);

    // Sleek tail junction bullet fairing at fin-stabilizer intersection
    const podGeo = new THREE.CapsuleGeometry(d.pusherPodRadius, d.pusherPodLength, 8, 16);
    podGeo.rotateX(Math.PI / 2);
    const podMesh = new THREE.Mesh(podGeo, paintMat);
    podMesh.name = 'tail_bullet_pod';
    podMesh.position.set(0, d.hStabY + 0.03, d.hStabZ + 0.05);
    this.group.add(podMesh);

    const tipRingGeo = new THREE.TorusGeometry(d.pusherPodRadius * 0.72, 0.015, 8, 20);
    const tipRingMesh = new THREE.Mesh(tipRingGeo, bronzeMat);
    tipRingMesh.name = 'tail_accent_ring';
    tipRingMesh.position.set(0, d.hStabY + 0.03, d.hStabZ + d.pusherPodLength * 0.52);
    this.group.add(tipRingMesh);

    return this.group;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
