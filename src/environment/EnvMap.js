/**
 * @fileoverview Generates procedural PBR environment reflections via PMREMGenerator and RoomEnvironment.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class EnvMap {
  constructor() {
    this.texture = null;
  }

  init(context) {
    const renderer = context.renderer;
    const scene = context.scene;
    if (!renderer || !scene) return this;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.texture = renderTarget.texture;
    scene.environment = this.texture;

    roomEnv.dispose();
    pmremGenerator.dispose();
    context.envMap = this.texture;
    return this;
  }

  dispose() {
    this.texture?.dispose?.();
    this.texture = null;
  }
}
