/**
 * @fileoverview Simple cabin interior silhouette (pilot/passenger seats, center console, and glowing avionics dash).
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';

export class Interior {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'interior';
  }

  init(context) {
    const mats = context.materials;
    const seatMat = mats.get('interiorSeat');
    const dashMat = mats.get('interiorDash');
    const screenMat = mats.get('interiorScreen');
    const bronzeMat = mats.get('bronze');
    const d = DIMENSIONS.interior;

    // Cabin floor deck
    const floorGeo = new THREE.BoxGeometry(0.92, 0.06, 2.9);
    const floorMesh = new THREE.Mesh(floorGeo, dashMat);
    floorMesh.name = 'interior_floor';
    floorMesh.position.set(0, 0.02, -1.35);
    this.group.add(floorMesh);

    // Instrument dashboard + dual MFD avionics screens
    const dashGeo = new THREE.BoxGeometry(d.dashWidth, 0.22, 0.36);
    const dashMesh = new THREE.Mesh(dashGeo, dashMat);
    dashMesh.name = 'interior_dashboard';
    dashMesh.position.set(0, 0.24, d.dashZ);
    dashMesh.rotation.x = -0.18;
    this.group.add(dashMesh);

    const screenGeo = new THREE.PlaneGeometry(0.28, 0.13);
    for (const sx of [-0.2, 0.2]) {
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.name = sx < 0 ? 'interior_mfd_left' : 'interior_mfd_right';
      screen.position.set(sx, 0.28, d.dashZ + 0.19);
      screen.rotation.x = -0.22;
      this.group.add(screen);
    }

    // 4 contoured seats (2 pilot, 2 aft passenger)
    const seatRows = [d.pilotZ, d.passengerZ];
    seatRows.forEach((zPos, rowIdx) => {
      for (const side of [-1, 1]) {
        const seatGroup = new THREE.Group();
        seatGroup.name = `interior_seat_r${rowIdx + 1}_${side < 0 ? 'L' : 'R'}`;

        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.36), seatMat);
        cushion.position.set(0, 0.1, 0);

        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.3, d.seatHeight * 0.56, 0.08), seatMat);
        backrest.position.set(0, 0.26, 0.15);
        backrest.rotation.x = 0.2;

        const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.07), bronzeMat);
        headrest.position.set(0, 0.43, 0.19);

        seatGroup.add(cushion, backrest, headrest);
        seatGroup.position.set(side * 0.21, 0.02, zPos);
        this.group.add(seatGroup);
      }
    });

    return this.group;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
