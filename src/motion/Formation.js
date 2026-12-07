/**
 * @fileoverview Renders 3 distant escort aircraft in echelon formation during flight environments.
 */

import * as THREE from 'three';

function createMiniEvtol(paintMat, darkMat, blueMat) {
  const g = new THREE.Group();

  const bodyGeo = new THREE.CapsuleGeometry(0.18, 1.35, 6, 12);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, paintMat);

  const frontWingGeo = new THREE.BoxGeometry(1.9, 0.05, 0.34);
  const frontWing = new THREE.Mesh(frontWingGeo, paintMat);
  frontWing.position.set(0, -0.02, -0.45);

  const rearWingGeo = new THREE.BoxGeometry(3.4, 0.06, 0.4);
  const rearWing = new THREE.Mesh(rearWingGeo, paintMat);
  rearWing.position.set(0, 0.05, 0.28);

  const finGeo = new THREE.BoxGeometry(0.05, 0.42, 0.3);
  const fin = new THREE.Mesh(finGeo, paintMat);
  fin.position.set(0, 0.24, 0.72);

  const hStabGeo = new THREE.BoxGeometry(0.75, 0.04, 0.2);
  const hStab = new THREE.Mesh(hStabGeo, paintMat);
  hStab.position.set(0, 0.42, 0.76);

  const canopyGeo = new THREE.SphereGeometry(0.16, 10, 8);
  canopyGeo.scale(0.9, 0.65, 2.2);
  const canopy = new THREE.Mesh(canopyGeo, darkMat);
  canopy.position.set(0, 0.11, -0.25);

  // Subtle blue fan-disc accents
  const discGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12);
  for (const fx of [-0.65, -0.35, 0.35, 0.65]) {
    const fd = new THREE.Mesh(discGeo, blueMat);
    fd.position.set(fx, 0.05, 0.28);
    g.add(fd);
  }

  g.add(body, frontWing, rearWing, fin, hStab, canopy);
  return g;
}

export class Formation {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'formation_escorts';
    this._escorts = [];
    this.enabled = true;
    this._env = 'Studio';
  }

  init(context) {
    this.enabled = context.settings?.formationEnabled ?? true;
    this._env = context.settings?.environment || 'Studio';

    const mats = context.materials;
    const paintMat = mats.get('paint');
    const darkMat = mats.get('darkStripe');
    const blueMat = mats.get('fanBlue');

    const offsets = [
      new THREE.Vector3(-14, 3.2, -16),
      new THREE.Vector3(-21, 5.4, -24),
      new THREE.Vector3(16, 4.1, -22),
    ];

    offsets.forEach((basePos, idx) => {
      const mini = createMiniEvtol(paintMat, darkMat, blueMat);
      mini.name = `formation_mini_${idx}`;
      mini.position.copy(basePos);
      mini.scale.setScalar(0.85);
      this.group.add(mini);
      this._escorts.push({ mesh: mini, base: basePos.clone(), phase: idx * 1.9 });
    });

    const layer = context.sceneManager?.getLayer('formation') || context.scene;
    layer.add(this.group);
    this._syncVisibility();

    context.bus?.on('formation:toggle', (val) => {
      this.enabled = Boolean(val);
      this._syncVisibility();
    });

    context.bus?.on('env:set', (envName) => {
      this._env = envName;
      this._syncVisibility();
    });

    return this;
  }

  _syncVisibility() {
    this.group.visible = this.enabled && this._env !== 'Studio';
  }

  update(_dt, elapsed) {
    if (!this.group.visible) return;
    for (let i = 0; i < this._escorts.length; i++) {
      const e = this._escorts[i];
      e.mesh.position.x = e.base.x + Math.sin(elapsed * 0.55 + e.phase) * 0.9;
      e.mesh.position.y = e.base.y + Math.cos(elapsed * 0.9 + e.phase) * 0.4;
      e.mesh.position.z = e.base.z + Math.sin(elapsed * 0.4 + e.phase) * 0.7;
      e.mesh.rotation.z = -Math.sin(elapsed * 0.55 + e.phase) * 0.14;
      e.mesh.rotation.x = Math.cos(elapsed * 0.7 + e.phase) * 0.03;
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    this._escorts = [];
  }
}
