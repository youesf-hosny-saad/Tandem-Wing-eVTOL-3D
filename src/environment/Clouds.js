/**
 * @fileoverview Scrolling procedural sprite clouds for Sky, Ocean, and Terrain flight environments.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';

export class Clouds {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'env_clouds';
    this._clouds = [];
    this._material = null;
  }

  init(context) {
    const tex = context.textures?.get('cloudSprite') || null;
    this._material = new THREE.SpriteMaterial({
      map: tex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });

    const count = DIMENSIONS.environment.cloudCount;
    const spread = DIMENSIONS.environment.cloudSpread;

    for (let i = 0; i < count; i++) {
      const sprite = new THREE.Sprite(this._material);
      sprite.name = `cloud_sprite_${i}`;

      // Deterministic pseudo-random layout avoiding immediate camera collision
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const dist = 22 + ((i * 29) % (spread * 0.65));
      const x = Math.cos(angle) * dist;
      const z = ((i / count) - 0.5) * spread * 1.6;
      const y = (i % 2 === 0 ? -10 - (i % 7) * 2.2 : 10 + (i % 6) * 2.8);

      const scale = 18 + (i % 5) * 6;
      sprite.position.set(x, y, z);
      sprite.scale.set(scale * 1.7, scale * 0.9, 1);

      this.group.add(sprite);
      this._clouds.push(sprite);
    }

    return this.group;
  }

  update(dt, _elapsed, scrollSpeed = 2) {
    const halfSpan = DIMENSIONS.environment.cloudSpread * 0.85;
    const dz = (scrollSpeed + 1.5) * dt;
    for (let i = 0; i < this._clouds.length; i++) {
      const c = this._clouds[i];
      c.position.z += dz;
      if (c.position.z > halfSpan) {
        c.position.z = -halfSpan;
      }
    }
  }

  dispose() {
    this._material?.dispose();
    this._clouds = [];
  }
}
