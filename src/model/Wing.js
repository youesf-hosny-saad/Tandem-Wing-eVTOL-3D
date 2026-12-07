/**
 * @fileoverview Procedural wing generator `createWing(span, chord, sweep, airfoil)` with embedded fan cutouts and upturned winglets.
 */

import * as THREE from 'three';
import { sampleAirfoil } from '../utils/geometry.js';

/**
 * Creates a symmetric tandem-wing pair (left & right panels) with scalloped fan shrouds,
 * physical circular fan cutouts, NACA airfoil camber/thickness, dihedral, and smooth upturned winglets.
 */
export function createWing(span, chord, sweep = 0.4, airfoil = {}, options = {}) {
  const {
    name = 'wing',
    midChord = chord * 1.18,
    tipChord = chord * 0.45,
    dihedral = 0.05,
    wingletHeight = 0.6,
    wingletSweep = 0.35,
    fanStations = [],
    fanRadius = 0.64,
    fanOffsetZ = 0.18,
    paintMaterial,
    wingtipMaterial,
    rootStartX = 0.36,
  } = options;

  const halfSpan = span * 0.5;
  const maxThickRatio = airfoil.thicknessRatio ?? 0.13;
  const camber = airfoil.camber ?? 0.025;

  const wingGroup = new THREE.Group();
  wingGroup.name = name;

  const outerStation = fanStations.length > 0 ? fanStations[fanStations.length - 1] : halfSpan * 0.45;
  const shroudEndX = Math.min(halfSpan * 0.78, outerStation + fanRadius + 0.32);
  const flatTipX = halfSpan - wingletHeight * 0.28;
  const totalX = halfSpan + wingletHeight * 0.42;

  function buildWingPartGeometry(sideSign, startXLimit, endXLimit, includeHoles) {
    const shape = new THREE.Shape();

    const leRootY = chord * 0.46;
    const teRootY = -chord * 0.54;
    const leShroudY = midChord * 0.4 - fanOffsetZ * 0.42;
    const teShroudY = -midChord * 0.56 - fanOffsetZ * 0.68;
    const leTipY = -sweep + tipChord * 0.48;
    const teTipY = -sweep - tipChord * 0.52;

    if (includeHoles) {
      // Main wing panel from rootStartX to flatTipX + partial winglet base
      const cutX = endXLimit;
      const cutT = THREE.MathUtils.clamp((cutX - shroudEndX) / Math.max(totalX - shroudEndX, 0.1), 0, 1);
      const leCutY = THREE.MathUtils.lerp(leShroudY - 0.1, leTipY - wingletSweep * 0.3, cutT);
      const teCutY = THREE.MathUtils.lerp(teShroudY + 0.04, teTipY - wingletSweep * 0.35, cutT);

      shape.moveTo(rootStartX, leRootY);
      shape.lineTo(rootStartX + 0.4, leRootY * 0.96);

      if (fanStations.length > 0) {
        for (const fx of fanStations) {
          shape.quadraticCurveTo(fx, leShroudY + 0.16, fx + fanRadius * 0.96, leShroudY + 0.02);
        }
        shape.quadraticCurveTo(shroudEndX + 0.15, leShroudY - 0.08, shroudEndX + 0.28, leShroudY - 0.14);
      }

      shape.lineTo(cutX, leCutY);
      shape.lineTo(cutX, teCutY);

      if (fanStations.length > 0) {
        shape.quadraticCurveTo(shroudEndX + 0.16, teShroudY + 0.05, shroudEndX, teShroudY + 0.06);
        for (let i = fanStations.length - 1; i >= 0; i--) {
          const fx = fanStations[i];
          shape.quadraticCurveTo(fx, teShroudY - 0.2, fx - fanRadius * 0.92, teShroudY + 0.04);
        }
      }

      shape.lineTo(rootStartX + 0.38, teRootY * 0.96);
      shape.lineTo(rootStartX, teRootY);
      shape.closePath();

      for (const fx of fanStations) {
        const hole = new THREE.Path();
        hole.absarc(fx, -fanOffsetZ, fanRadius * 0.99, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
    } else {
      // Conformal winglet dark tip cap segment from startXLimit to totalX
      const t0 = THREE.MathUtils.clamp((startXLimit - shroudEndX) / Math.max(totalX - shroudEndX, 0.1), 0, 1);
      const le0 = THREE.MathUtils.lerp(leShroudY - 0.1, leTipY - wingletSweep * 0.3, t0);
      const te0 = THREE.MathUtils.lerp(teShroudY + 0.04, teTipY - wingletSweep * 0.35, t0);
      const le1 = leTipY - wingletSweep * 0.58;
      const te1 = teTipY - wingletSweep * 0.64;

      shape.moveTo(startXLimit, le0);
      shape.lineTo(totalX, le1);
      shape.lineTo(totalX, te1);
      shape.lineTo(startXLimit, te0);
      shape.closePath();
    }

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.022,
      bevelSegments: 2,
      curveSegments: 28,
      steps: includeHoles ? 1 : 6,
    });

    extrudeGeo.rotateX(-Math.PI / 2);

    const pos = extrudeGeo.attributes.position;
    const midY = 0.03;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      const rawY = pos.getY(i);
      let z = pos.getZ(i);

      const xClamped = Math.max(rootStartX, Math.min(totalX, x));
      const spanT = (xClamped - rootStartX) / Math.max(totalX - rootStartX, 0.1);

      const localChord =
        xClamped <= shroudEndX
          ? THREE.MathUtils.lerp(chord, midChord, Math.min(1, spanT * 2.2))
          : THREE.MathUtils.lerp(midChord, tipChord, (xClamped - shroudEndX) / Math.max(totalX - shroudEndX, 0.1));

      const centerZ =
        xClamped <= shroudEndX
          ? fanOffsetZ * 0.55
          : THREE.MathUtils.lerp(fanOffsetZ * 0.55, sweep, (xClamped - shroudEndX) / Math.max(totalX - shroudEndX, 0.1));

      const u = THREE.MathUtils.clamp((z - (centerZ - localChord * 0.5)) / Math.max(localChord, 0.25), 0.02, 0.98);
      const { halfThick, camberY } = sampleAirfoil(u, maxThickRatio, camber, 0.4);

      const signedY = rawY >= midY ? 1 : -1;
      const airY = signedY * halfThick * localChord + camberY * localChord;

      let yOffset = (xClamped - rootStartX) * dihedral;
      if (x > flatTipX) {
        const wFrac = THREE.MathUtils.clamp((x - flatTipX) / Math.max(totalX - flatTipX, 0.1), 0, 1.05);
        const angle = wFrac * (Math.PI * 0.42);
        const radius = totalX - flatTipX;
        x = flatTipX + Math.sin(angle) * radius * 0.78;
        yOffset += (1 - Math.cos(angle)) * wingletHeight * 1.1;
        z += wFrac * wingletSweep * 0.42;
      }

      pos.setXYZ(i, x * sideSign, yOffset + airY, z);
    }

    if (sideSign < 0) {
      const idx = extrudeGeo.index;
      if (idx) {
        const arr = idx.array;
        for (let i = 0; i < arr.length; i += 3) {
          const tmp = arr[i + 1];
          arr[i + 1] = arr[i + 2];
          arr[i + 2] = tmp;
        }
        idx.needsUpdate = true;
      } else {
        const count = pos.count;
        const uv = extrudeGeo.attributes.uv;
        for (let i = 0; i < count; i += 3) {
          for (let k = 0; k < 3; k++) {
            const a = pos.array[(i + 1) * 3 + k];
            pos.array[(i + 1) * 3 + k] = pos.array[(i + 2) * 3 + k];
            pos.array[(i + 2) * 3 + k] = a;
          }
          if (uv) {
            for (let k = 0; k < 2; k++) {
              const a = uv.array[(i + 1) * 2 + k];
              uv.array[(i + 1) * 2 + k] = uv.array[(i + 2) * 2 + k];
              uv.array[(i + 2) * 2 + k] = a;
            }
          }
        }
        if (uv) uv.needsUpdate = true;
      }
    }

    pos.needsUpdate = true;
    extrudeGeo.computeVertexNormals();
    return extrudeGeo;
  }

  const capSplitX = flatTipX + (totalX - flatTipX) * 0.35;

  for (const sideSign of [-1, 1]) {
    const mainGeo = buildWingPartGeometry(sideSign, rootStartX, capSplitX, true);
    const mainMesh = new THREE.Mesh(mainGeo, paintMaterial);
    mainMesh.name = `${name}_${sideSign < 0 ? 'left' : 'right'}`;
    mainMesh.castShadow = true;
    mainMesh.receiveShadow = true;
    wingGroup.add(mainMesh);

    if (wingtipMaterial) {
      const tipGeo = buildWingPartGeometry(sideSign, capSplitX - 0.015, totalX, false);
      const tipMesh = new THREE.Mesh(tipGeo, wingtipMaterial);
      tipMesh.name = `${name}_winglet_cap_${sideSign < 0 ? 'left' : 'right'}`;
      tipMesh.castShadow = true;
      wingGroup.add(tipMesh);
    }
  }

  return wingGroup;
}

export class Wing {
  constructor(spec) {
    this.spec = spec;
    this.group = null;
  }

  init(context) {
    const mats = context.materials;
    this.group = createWing(
      this.spec.span,
      this.spec.rootChord,
      this.spec.sweep,
      {
        thicknessRatio: this.spec.thickness / this.spec.rootChord,
        camber: 0.028,
      },
      {
        name: this.spec.name,
        midChord: this.spec.midChord,
        tipChord: this.spec.tipChord,
        dihedral: this.spec.dihedral,
        wingletHeight: this.spec.wingletHeight,
        wingletSweep: this.spec.wingletSweep,
        fanStations: this.spec.fanStations,
        fanRadius: this.spec.fanRadius,
        fanOffsetZ: this.spec.fanOffsetZ,
        paintMaterial: mats.get('paint'),
        wingtipMaterial: mats.get('wingtipCap'),
      }
    );
    this.group.position.set(0, this.spec.mountY, this.spec.mountZ);
    return this.group;
  }

  dispose() {
    this.group?.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
