/**
 * @fileoverview Procedural gradient sky dome responding dynamically to TimeOfDay sun state.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';

export class Sky {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'env_sky';
    this.material = null;
  }

  init() {
    const geo = new THREE.SphereGeometry(DIMENSIONS.environment.skyDomeRadius, 32, 20);
    this.material = new THREE.ShaderMaterial({
      name: 'mat_sky_dome',
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(0x1f6dc6) },
        uHorizonColor: { value: new THREE.Color(0xb2d8f7) },
        uNadirColor: { value: new THREE.Color(0x0b2a4a) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.6, -0.5).normalize() },
        uSunColor: { value: new THREE.Color(0xfff5e4) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uNadirColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          vec3 col = h >= 0.0
            ? mix(uHorizonColor, uZenithColor, pow(clamp(h, 0.0, 1.0), 0.58))
            : mix(uHorizonColor, uNadirColor, pow(clamp(-h, 0.0, 1.0), 0.65));
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * (pow(sunDot, 48.0) * 0.45 + pow(sunDot, 6.0) * 0.14);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const dome = new THREE.Mesh(geo, this.material);
    dome.name = 'sky_dome';
    this.group.add(dome);
    return this.group;
  }

  applyTimeState(state) {
    if (!this.material || !state) return;
    this.material.uniforms.uZenithColor.value.copy(state.skyZenith);
    this.material.uniforms.uHorizonColor.value.copy(state.skyHorizon);
    this.material.uniforms.uNadirColor.value.copy(state.skyZenith).multiplyScalar(0.45);
    this.material.uniforms.uSunDir.value.copy(state.sunPos).normalize();
    this.material.uniforms.uSunColor.value.copy(state.sunColor);
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
