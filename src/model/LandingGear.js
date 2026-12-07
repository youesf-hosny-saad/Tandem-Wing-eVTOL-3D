/**
 * @fileoverview Landing gear pods, nose wheel fairing, and retractable wheel/strut assemblies.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';

export class LandingGear {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'landing_gear';
    this._noseStrutGroup = null;
    this._leftStrutGroup = null;
    this._rightStrutGroup = null;
  }

  init(context) {
    const mats = context.materials;
    const paintMat = mats.get('paint');
    const metalMat = mats.get('metal');
    const tireMat = mats.get('tire');
    const bronzeMat = mats.get('bronze');
    const d = DIMENSIONS.landingGear;

    const createWheel = (radius, width, name) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.name = name;

      const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
      tireGeo.rotateZ(Math.PI / 2);
      const tireMesh = new THREE.Mesh(tireGeo, tireMat);
      tireMesh.castShadow = true;

      const hubGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.012, 16);
      hubGeo.rotateZ(Math.PI / 2);
      const hubMesh = new THREE.Mesh(hubGeo, bronzeMat);

      wheelGroup.add(tireMesh, hubMesh);
      return wheelGroup;
    };

    // --- Nose Gear Assembly ---
    const noseGroup = new THREE.Group();
    noseGroup.name = 'gear_nose';
    noseGroup.position.set(0, d.noseY, d.noseZ);

    const noseFairingGeo = new THREE.CapsuleGeometry(0.11, d.noseFairingLength, 8, 14);
    noseFairingGeo.rotateX(Math.PI / 2);
    const noseFairingMesh = new THREE.Mesh(noseFairingGeo, paintMat);
    noseFairingMesh.name = 'gear_nose_fairing';
    noseFairingMesh.scale.set(0.85, 0.72, 1);
    noseGroup.add(noseFairingMesh);

    const noseStrutGroup = new THREE.Group();
    noseStrutGroup.name = 'gear_nose_retract';

    const noseStrutGeo = new THREE.CylinderGeometry(0.032, 0.028, d.noseStrutLength, 12);
    const noseStrutMesh = new THREE.Mesh(noseStrutGeo, metalMat);
    noseStrutMesh.position.set(0, -d.noseStrutLength * 0.5, 0);
    noseStrutGroup.add(noseStrutMesh);

    const noseWheel = createWheel(d.noseWheelRadius, d.noseWheelWidth, 'gear_nose_wheel');
    noseWheel.position.set(0, -d.noseStrutLength, 0);
    noseStrutGroup.add(noseWheel);

    noseGroup.add(noseStrutGroup);
    this.group.add(noseGroup);
    this._noseStrutGroup = noseStrutGroup;

    // --- Left & Right Main Landing Gear Pods + Struts ---
    const buildMainGear = (sideSign) => {
      const sideName = sideSign < 0 ? 'gear_left' : 'gear_right';
      const mainGroup = new THREE.Group();
      mainGroup.name = sideName;
      mainGroup.position.set(sideSign * d.mainX, d.mainY, d.mainZ);

      // Streamlined aerodynamic fairing pod attached to rear wing root / aft flank
      const podGeo = new THREE.CapsuleGeometry(d.mainPodRadius, d.mainPodLength, 10, 18);
      podGeo.rotateX(Math.PI / 2);
      const podMesh = new THREE.Mesh(podGeo, paintMat);
      podMesh.name = `${sideName}_pod`;
      podMesh.scale.set(0.82, 1.12, 1);
      podMesh.rotation.z = sideSign * 0.14;
      podMesh.castShadow = true;
      mainGroup.add(podMesh);

      const retractGroup = new THREE.Group();
      retractGroup.name = `${sideName}_retract`;

      const strutGeo = new THREE.CylinderGeometry(0.042, 0.034, d.mainStrutLength, 12);
      const strutMesh = new THREE.Mesh(strutGeo, metalMat);
      strutMesh.position.set(sideSign * 0.04, -d.mainStrutLength * 0.48, 0);
      strutMesh.rotation.z = sideSign * -0.14;
      retractGroup.add(strutMesh);

      const mainWheel = createWheel(d.mainWheelRadius, d.mainWheelWidth, `${sideName}_wheel`);
      mainWheel.position.set(sideSign * 0.1, -d.mainStrutLength * 0.96, 0);
      retractGroup.add(mainWheel);

      mainGroup.add(retractGroup);
      this.group.add(mainGroup);
      return retractGroup;
    };

    this._leftStrutGroup = buildMainGear(-1);
    this._rightStrutGroup = buildMainGear(1);

    // Expose retraction animation hook (0 = extended, 1 = retracted)
    this.group.userData.setRetractProgress = (progress) => this.setRetractProgress(progress);

    return this.group;
  }

  setRetractProgress(progress) {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    if (this._noseStrutGroup) {
      this._noseStrutGroup.rotation.x = p * 1.42;
      this._noseStrutGroup.position.y = p * 0.24;
      this._noseStrutGroup.scale.setScalar(1 - p * 0.22);
    }
    if (this._leftStrutGroup) {
      this._leftStrutGroup.rotation.x = p * 1.38;
      this._leftStrutGroup.position.y = p * 0.34;
      this._leftStrutGroup.scale.setScalar(1 - p * 0.25);
    }
    if (this._rightStrutGroup) {
      this._rightStrutGroup.rotation.x = p * 1.38;
      this._rightStrutGroup.position.y = p * 0.34;
      this._rightStrutGroup.scale.setScalar(1 - p * 0.25);
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
