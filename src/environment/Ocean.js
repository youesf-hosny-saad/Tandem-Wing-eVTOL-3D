/**
 * @fileoverview Animated dark-blue ocean wave plane using PBR material extension and procedural wave normal map.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { DIMENSIONS } from '../config/dimensions.js';

export class Ocean {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'env_ocean';
    this._normalMap = null;
    this._shaderUniforms = {
      uTime: { value: 0 },
      uScrollZ: { value: 0 },
    };
  }

  init(context) {
    const d = DIMENSIONS.environment;
    const waveNormal = context.textures?.get('waveNormal') || null;
    this._normalMap = waveNormal;

    const geo = new THREE.PlaneGeometry(d.oceanSize, d.oceanSize, d.oceanSegments, d.oceanSegments);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.MeshStandardMaterial({
      name: 'mat_ocean',
      color: COLORS.environments.oceanDeep,
      roughness: 0.34,
      metalness: 0.16,
      normalMap: waveNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      envMapIntensity: 0.9,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this._shaderUniforms.uTime;
      shader.uniforms.uScrollZ = this._shaderUniforms.uScrollZ;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uScrollZ;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float wz = position.z - uScrollZ;
         float swell = sin(position.x * 0.14 + uTime * 1.4) * 0.32
                     + cos(wz * 0.18 + uTime * 1.1) * 0.28
                     + sin((position.x + wz) * 0.32 - uTime * 1.9) * 0.12;
         transformed.y += swell;`
      );
    };

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'ocean_surface';
    mesh.position.y = -13.5;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    return this.group;
  }

  update(dt, elapsed, scrollSpeed = 0) {
    this._shaderUniforms.uTime.value = elapsed;
    this._shaderUniforms.uScrollZ.value += scrollSpeed * dt;
    if (this._normalMap) {
      this._normalMap.offset.y = (this._normalMap.offset.y - (scrollSpeed * 0.012 + 0.015) * dt) % 1;
      this._normalMap.offset.x = (this._normalMap.offset.x + 0.008 * dt) % 1;
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
