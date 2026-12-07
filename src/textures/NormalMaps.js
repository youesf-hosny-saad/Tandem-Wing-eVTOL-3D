/**
 * @fileoverview Procedural ocean wave normal map generator using smooth multi-octave directional waves.
 */

import * as THREE from 'three';

export function createWaveNormalMap(size = 512, maxAnisotropy = 4) {
  const heights = new Float32Array(size * size);

  const waves = [
    { fx: 2, fy: 3, amp: 0.42, phase: 0.4 },
    { fx: -3, fy: 2, amp: 0.28, phase: 1.7 },
    { fx: 5, fy: -4, amp: 0.16, phase: 2.3 },
    { fx: -7, fy: -5, amp: 0.09, phase: 0.9 },
  ];

  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      let h = 0;
      for (const w of waves) {
        h += Math.sin(u * w.fx + v * w.fy + w.phase) * w.amp;
      }
      heights[y * size + x] = h;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 1.65;

  for (let y = 0; y < size; y++) {
    const yPrev = (y - 1 + size) % size;
    const yNext = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xPrev = (x - 1 + size) % size;
      const xNext = (x + 1) % size;

      const dX = (heights[y * size + xNext] - heights[y * size + xPrev]) * strength;
      const dY = (heights[yNext * size + x] - heights[yPrev * size + x]) * strength;

      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
