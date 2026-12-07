/**
 * @fileoverview Procedural geometry helpers: NACA airfoil profiles, lofted fuselage sections, and wing surface shaping.
 */

import * as THREE from 'three';

/**
 * Computes NACA 4-digit symmetric/cambered airfoil half-thickness and camber at chord fraction u in [0, 1].
 * @param {number} u Normalized chord position [0..1]
 * @param {number} maxThickness Thickness-to-chord ratio (e.g., 0.14)
 * @param {number} camber Max camber ratio (e.g., 0.02)
 * @param {number} camberPos Position of max camber (e.g., 0.4)
 * @returns {{ halfThick: number, camberY: number }}
 */
export function sampleAirfoil(u, maxThickness = 0.14, camber = 0.02, camberPos = 0.4) {
  const x = Math.max(0, Math.min(1, u));
  const halfThick =
    5 *
    maxThickness *
    (0.2969 * Math.sqrt(x) -
      0.126 * x -
      0.3516 * x * x +
      0.2843 * x * x * x -
      0.1036 * x * x * x * x);

  let camberY = 0;
  if (camber > 0) {
    if (x < camberPos) {
      camberY = (camber / (camberPos * camberPos)) * (2 * camberPos * x - x * x);
    } else {
      camberY =
        (camber / ((1 - camberPos) * (1 - camberPos))) *
        (1 - 2 * camberPos + 2 * camberPos * x - x * x);
    }
  }

  return { halfThick, camberY };
}

/**
 * Creates a smooth closed lofted BufferGeometry from ordered Z-stations with elliptical/teardrop cross-sections.
 * Each station specifies { z, rx, ryTop, ryBottom, offsetY }.
 * @param {Array<{ z: number, rx: number, ryTop: number, ryBottom: number, offsetY?: number }>} stations
 * @param {number} radialSegments
 * @returns {THREE.BufferGeometry}
 */
export function createLoftedBody(stations, radialSegments = 32) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const stationCount = stations.length;
  const ringVerts = radialSegments + 1;

  for (let i = 0; i < stationCount; i++) {
    const s = stations[i];
    const v = i / (stationCount - 1);
    const offsetY = s.offsetY || 0;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const x = cosT * s.rx;
      const ry = sinT >= 0 ? s.ryTop : s.ryBottom;
      const y = sinT * ry + offsetY;
      const z = s.z;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < stationCount - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);

      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates curved propeller/fan blade BufferGeometry extending radially along +X from rootR to tipR.
 * @param {object} opts
 * @returns {THREE.BufferGeometry}
 */
export function createCurvedBladeGeometry({
  rootR = 0.14,
  tipR = 0.62,
  rootChord = 0.12,
  tipChord = 0.08,
  rootPitch = 0.56,
  tipPitch = 0.24,
  sweepCurve = 0.08,
  thickness = 0.016,
  spanSegments = 10,
  chordSegments = 6,
}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const ringCount = spanSegments + 1;
  const profilePts = chordSegments * 2;

  for (let i = 0; i <= spanSegments; i++) {
    const t = i / spanSegments;
    const r = rootR + (tipR - rootR) * t;
    const taper = 1 - 0.35 * Math.pow(t, 1.4);
    const chord = (rootChord + (tipChord - rootChord) * t) * (0.85 + 0.25 * Math.sin(t * Math.PI)) * taper;
    const pitch = rootPitch + (tipPitch - rootPitch) * t;
    const sweepZ = Math.sin(t * Math.PI * 0.9) * sweepCurve;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    for (let j = 0; j <= profilePts; j++) {
      const pFrac = j / profilePts;
      const isTop = pFrac <= 0.5;
      const u = isTop ? pFrac * 2 : 1 - (pFrac - 0.5) * 2;
      const { halfThick, camberY } = sampleAirfoil(u, thickness / Math.max(chord, 0.04), 0.045, 0.38);

      const localZ = (u - 0.38) * chord;
      const localY = (isTop ? halfThick : -halfThick) * chord + camberY * chord;

      const rotZ = localZ * cosP - localY * sinP + sweepZ;
      const rotY = localZ * sinP + localY * cosP;

      positions.push(r, rotY, rotZ);
      uvs.push(u, t);
    }
  }

  const stride = profilePts + 1;
  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < profilePts; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
