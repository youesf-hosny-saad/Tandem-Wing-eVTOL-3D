/**
 * @fileoverview Procedural green canyon/valley heightmap terrain with a winding river, scrolling seamlessly in flight.
 */

import * as THREE from 'three';
import { COLORS } from '../config/colors.js';
import { DIMENSIONS } from '../config/dimensions.js';

function canyonHeightAt(x, z) {
  const riverCenter = Math.sin(z * 0.045) * 9.5 + Math.cos(z * 0.022) * 5.0;
  const distFromRiver = Math.abs(x - riverCenter);

  // River bed dips below 0 so the flat water plane intersects smoothly along the banks
  const channelBed = -1.6 + THREE.MathUtils.smoothstep(distFromRiver, 1.5, 6.2) * 2.4;
  const canyonRise = Math.pow(Math.max(0, (distFromRiver - 5.2) / 13.5), 1.45) * 14.5;
  const ridgeDetail =
    Math.sin(x * 0.12 + z * 0.07) * 2.1 +
    Math.cos(x * 0.22 - z * 0.14) * 1.15 +
    Math.sin(x * 0.41 + z * 0.33) * 0.5;

  const ridgeFactor = THREE.MathUtils.smoothstep(distFromRiver, 5.8, 13.5);
  return Math.min(26, channelBed + canyonRise + ridgeDetail * ridgeFactor);
}

export class Terrain {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'env_terrain';
    this._tiles = [];
    this._tileLength = DIMENSIONS.environment.terrainSize;
  }

  init() {
    const d = DIMENSIONS.environment;
    const size = d.terrainSize;
    const segs = d.terrainSegments;

    const buildTile = (zOffset, idx) => {
      const geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);

      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);

      const bankCol = new THREE.Color(0x475240);
      const lushCol = new THREE.Color(0x88b03c);
      const grassCol = new THREE.Color(COLORS.environments.terrainGrass);
      const rockCol = new THREE.Color(COLORS.environments.terrainRock);
      const darkCliffCol = new THREE.Color(0x2a2f35);
      const tmpCol = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const h = canyonHeightAt(x, z);
        pos.setY(i, h);

        if (h < 0.6) {
          tmpCol.copy(bankCol).lerp(lushCol, THREE.MathUtils.clamp((h + 1.0) / 1.6, 0, 1));
        } else if (h < 4.5) {
          tmpCol.copy(lushCol).lerp(grassCol, (h - 0.6) / 3.9);
        } else if (h < 10.5) {
          tmpCol.copy(grassCol).lerp(rockCol, (h - 4.5) / 6.0);
        } else {
          tmpCol.copy(rockCol).lerp(darkCliffCol, THREE.MathUtils.clamp((h - 10.5) / 9.0, 0, 1));
        }

        colors[i * 3] = tmpCol.r;
        colors[i * 3 + 1] = tmpCol.g;
        colors[i * 3 + 2] = tmpCol.b;
      }

      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        name: `mat_terrain_${idx}`,
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.04,
        envMapIntensity: 0.4,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `terrain_tile_${idx}`;
      mesh.position.set(0, -13.2, zOffset);
      mesh.receiveShadow = true;
      return mesh;
    };

    const t0 = buildTile(0, 0);
    const t1 = buildTile(-size, 1);
    this._tiles.push(t0, t1);
    this.group.add(t0, t1);

    // Winding river plane intersecting smoothly with carved canyon banks
    const riverGeo = new THREE.PlaneGeometry(size, size * 2, 1, 1);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMat = new THREE.MeshStandardMaterial({
      color: COLORS.environments.terrainRiver,
      roughness: 0.16,
      metalness: 0.42,
      envMapIntensity: 1.1,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.name = 'terrain_river_plane';
    riverMesh.position.set(0, -13.2, -size * 0.5);
    this.group.add(riverMesh);

    return this.group;
  }

  update(dt, _elapsed, scrollSpeed = 0) {
    if (scrollSpeed <= 0) return;
    const len = this._tileLength;
    for (const tile of this._tiles) {
      tile.position.z += scrollSpeed * dt;
      if (tile.position.z >= len) {
        tile.position.z -= len * 2;
      }
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    this._tiles = [];
  }
}
