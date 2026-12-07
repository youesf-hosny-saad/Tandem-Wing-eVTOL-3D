/**
 * @fileoverview Canvas-generated procedural textures: aircraft panel lines, carbon weave, micro-roughness noise, and soft cloud sprites.
 */

import * as THREE from 'three';

export function createPanelBumpTexture(size = 512, maxAnisotropy = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle composite panel seams
  ctx.strokeStyle = '#626262';
  ctx.lineWidth = 2;
  const step = size / 4;
  for (let i = step; i < size; i += step) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  // Subtle flush rivet dots along seams
  ctx.fillStyle = '#5a5a5a';
  for (let y = step; y < size; y += step) {
    for (let x = 16; x < size; x += 24) {
      ctx.fillRect(x, y - 4, 2, 2);
      ctx.fillRect(x, y + 3, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createCarbonTexture(size = 256, maxAnisotropy = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const even = ((x / cell) + (y / cell)) % 2 === 0;
      ctx.fillStyle = even ? '#2d333c' : '#21262e';
      ctx.fillRect(x, y, cell, cell);
      ctx.fillStyle = even ? '#39404b' : '#262b33';
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createRoughnessNoiseTexture(size = 256, maxAnisotropy = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic pseudo-random micro-grain
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 195 + ((seed >>> 24) % 42);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createCloudSpriteTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  const puffs = [
    { x: 0.5, y: 0.52, r: 0.34, a: 0.65 },
    { x: 0.34, y: 0.56, r: 0.25, a: 0.55 },
    { x: 0.66, y: 0.56, r: 0.24, a: 0.55 },
    { x: 0.46, y: 0.4, r: 0.22, a: 0.5 },
    { x: 0.58, y: 0.44, r: 0.2, a: 0.45 },
  ];

  for (const p of puffs) {
    const cx = p.x * size;
    const cy = p.y * size;
    const rad = p.r * size;
    const grad = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
    grad.addColorStop(0, `rgba(255, 255, 255, ${p.a})`);
    grad.addColorStop(0.55, `rgba(242, 247, 255, ${p.a * 0.55})`);
    grad.addColorStop(1, 'rgba(242, 247, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createContactShadowTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.48);
  grad.addColorStop(0, 'rgba(15, 22, 34, 0.42)');
  grad.addColorStop(0.45, 'rgba(15, 22, 34, 0.18)');
  grad.addColorStop(1, 'rgba(15, 22, 34, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
