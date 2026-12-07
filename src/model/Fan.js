/**
 * @fileoverview Ducted lift fan assembly: top lip, electric-blue inner duct, hub, stator struts, and 10 curved blades exposing spin().
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { createCurvedBladeGeometry } from '../utils/geometry.js';

export class Fan {
  constructor({ name, radius, direction = 1, position = new THREE.Vector3() }) {
    this.name = name;
    this.radius = radius;
    this.direction = direction;
    this.position = position.clone();
    this.group = new THREE.Group();
    this.group.name = name;
    this.rotor = new THREE.Group();
    this.rotor.name = `${name}_rotor`;
    this.angle = 0;
  }

  init(context) {
    const mats = context.materials;
    const fanBlueMat = mats.get('fanBlue');
    const fanTopMat = mats.get('fanTop');
    const fanBladeMat = mats.get('fanBlade');
    const fanHubMat = mats.get('fanHub');
    const bronzeMat = mats.get('bronze');
    const d = DIMENSIONS.fan;

    const r = this.radius;
    const innerR = r - 0.045;

    // 1. Dark grey top duct lip ring
    const topLipGeo = new THREE.TorusGeometry(r - 0.015, d.lipHeight * 0.62, 12, 36);
    topLipGeo.rotateX(Math.PI / 2);
    const topLipMesh = new THREE.Mesh(topLipGeo, fanTopMat);
    topLipMesh.name = `${this.name}_top_lip`;
    topLipMesh.position.y = d.ductHeight * 0.44;
    topLipMesh.castShadow = true;
    this.group.add(topLipMesh);

    // Thin bronze inner accent bezel on top lip
    const bezelGeo = new THREE.TorusGeometry(innerR + 0.012, 0.014, 8, 36);
    bezelGeo.rotateX(Math.PI / 2);
    const bezelMesh = new THREE.Mesh(bezelGeo, bronzeMat);
    bezelMesh.name = `${this.name}_bezel`;
    bezelMesh.position.y = d.ductHeight * 0.46;
    this.group.add(bezelMesh);

    // 2. Signature blue (#2f8cff) inner duct wall & lower flared shroud lip
    const ductLinerGeo = new THREE.CylinderGeometry(innerR, innerR * 0.97, d.ductHeight, 32, 1, true);
    const ductLinerMesh = new THREE.Mesh(ductLinerGeo, fanBlueMat);
    ductLinerMesh.name = `${this.name}_duct_blue`;
    this.group.add(ductLinerMesh);

    const lowerLipGeo = new THREE.TorusGeometry(innerR * 0.985, d.lipHeight * 0.56, 10, 36);
    lowerLipGeo.rotateX(Math.PI / 2);
    const lowerLipMesh = new THREE.Mesh(lowerLipGeo, fanBlueMat);
    lowerLipMesh.name = `${this.name}_lower_lip`;
    lowerLipMesh.position.y = -d.ductHeight * 0.45;
    this.group.add(lowerLipMesh);

    // 3. Central hub + lower blue fairing + stator struts
    const hubGeo = new THREE.CylinderGeometry(d.hubRadius * 0.9, d.hubRadius, d.hubHeight, 20);
    const hubMesh = new THREE.Mesh(hubGeo, fanHubMat);
    hubMesh.name = `${this.name}_hub`;
    hubMesh.castShadow = true;
    this.rotor.add(hubMesh);

    const spinnerGeo = new THREE.SphereGeometry(d.hubRadius * 0.9, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const spinnerMesh = new THREE.Mesh(spinnerGeo, fanHubMat);
    spinnerMesh.name = `${this.name}_spinner_top`;
    spinnerMesh.position.y = d.hubHeight * 0.5;
    this.rotor.add(spinnerMesh);

    const lowerConeGeo = new THREE.ConeGeometry(d.hubRadius * 0.95, d.hubHeight * 1.1, 18);
    lowerConeGeo.rotateX(Math.PI);
    const lowerConeMesh = new THREE.Mesh(lowerConeGeo, fanBlueMat);
    lowerConeMesh.name = `${this.name}_spinner_bottom`;
    lowerConeMesh.position.y = -d.hubHeight * 0.8;
    this.group.add(lowerConeMesh);

    // Radial stator struts underneath rotor
    for (let s = 0; s < d.statorCount; s++) {
      const angle = (s / d.statorCount) * Math.PI * 2 + Math.PI * 0.25;
      const strutLen = innerR - d.hubRadius * 0.7;
      const strutGeo = new THREE.BoxGeometry(strutLen, 0.018, 0.032);
      const strutMesh = new THREE.Mesh(strutGeo, fanBlueMat);
      strutMesh.name = `${this.name}_stator_${s}`;
      const midR = d.hubRadius * 0.7 + strutLen * 0.5;
      strutMesh.position.set(Math.cos(angle) * midR, -d.ductHeight * 0.34, Math.sin(angle) * midR);
      strutMesh.rotation.y = -angle;
      this.group.add(strutMesh);
    }

    // 4. 10 curved fan blades on rotor
    const sharedBladeGeo = createCurvedBladeGeometry({
      rootR: d.hubRadius * 0.88,
      tipR: innerR - 0.018,
      rootChord: 0.115,
      tipChord: 0.075,
      rootPitch: 0.52 * this.direction,
      tipPitch: 0.24 * this.direction,
      sweepCurve: 0.065 * this.direction,
      thickness: 0.015,
      spanSegments: 8,
      chordSegments: 5,
    });

    for (let b = 0; b < d.bladeCount; b++) {
      const bladeAngle = (b / d.bladeCount) * Math.PI * 2;
      const bladeMesh = new THREE.Mesh(sharedBladeGeo, fanBladeMat);
      bladeMesh.name = `${this.name}_blade_${b}`;
      bladeMesh.rotation.y = bladeAngle;
      bladeMesh.castShadow = true;
      this.rotor.add(bladeMesh);
    }

    this.group.add(this.rotor);
    this.group.position.copy(this.position);

    // Expose spin hook on group userData so FanController can drive it via getObjectByName()
    this.group.userData.direction = this.direction;
    this.group.userData.spin = (deltaAngle) => this.spin(deltaAngle);
    return this.group;
  }

  spin(deltaAngle) {
    this.angle += deltaAngle * this.direction;
    this.rotor.rotation.y = this.angle;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
