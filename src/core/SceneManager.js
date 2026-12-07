/**
 * @fileoverview Manages the Three.js Scene graph, named root groups, and scene layers.
 */

import * as THREE from 'three';

export class SceneManager {
  constructor() {
    this.scene = null;
    this.layers = new Map();
  }

  init(context) {
    this.scene = new THREE.Scene();
    this.scene.name = 'evtol_scene';

    const envGroup = new THREE.Group();
    envGroup.name = 'layer_environment';
    const aircraftGroup = new THREE.Group();
    aircraftGroup.name = 'layer_aircraft';
    const lightsGroup = new THREE.Group();
    lightsGroup.name = 'layer_lights';
    const formationGroup = new THREE.Group();
    formationGroup.name = 'layer_formation';

    this.scene.add(envGroup, lightsGroup, aircraftGroup, formationGroup);
    this.layers.set('environment', envGroup);
    this.layers.set('aircraft', aircraftGroup);
    this.layers.set('lights', lightsGroup);
    this.layers.set('formation', formationGroup);

    context.scene = this.scene;
    context.sceneManager = this;
    return this;
  }

  add(obj, layerName = null) {
    if (!this.scene || !obj) return;
    if (layerName && this.layers.has(layerName)) {
      this.layers.get(layerName).add(obj);
    } else {
      this.scene.add(obj);
    }
  }

  remove(obj, layerName = null) {
    if (!this.scene || !obj) return;
    if (layerName && this.layers.has(layerName)) {
      this.layers.get(layerName).remove(obj);
    } else {
      this.scene.remove(obj);
    }
  }

  getLayer(layerName) {
    return this.layers.get(layerName) || this.scene;
  }

  dispose() {
    this.layers.clear();
    this.scene = null;
  }
}
