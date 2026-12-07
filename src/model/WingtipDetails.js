/**
 * @fileoverview Conformal composite wing stripe bands and port/starboard/tail navigation light meshes.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { sampleAirfoil } from '../utils/geometry.js';

function createConformalStripeGeometry(wingSpec, sx) {
  const halfSpan = wingSpec.halfSpan;
  const outerStation = wingSpec.fanStations[wingSpec.fanStations.length - 1];
  const shroudEndX = Math.min(halfSpan * 0.78, outerStation + wingSpec.fanRadius + 0.32);
  const totalX = halfSpan + wingSpec.wingletHeight * 0.42;

  const t = THREE.MathUtils.clamp((sx - shroudEndX) / Math.max(totalX - shroudEndX, 0.1), 0, 1);
  const localChord =
    sx <= shroudEndX
      ? wingSpec.midChord
      : THREE.MathUtils.lerp(wingSpec.midChord, wingSpec.tipChord, t);

  const centerZ =
    sx <= shroudEndX
      ? wingSpec.fanOffsetZ * 0.55
      : THREE.MathUtils.lerp(wingSpec.fanOffsetZ * 0.55, wingSpec.sweep, t);

  const thickRatio = (wingSpec.thickness / wingSpec.rootChord) * 1.06;
  const shape = new THREE.Shape();
  const steps = 16;

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const { halfThick, camberY } = sampleAirfoil(u, thickRatio, 0.028, 0.4);
    const z = centerZ + (u - 0.5) * localChord * 0.96;
    const y = (halfThick + camberY) * localChord + 0.006;
    if (i === 0) shape.moveTo(z, y);
    else shape.lineTo(z, y);
  }
  for (let i = steps; i >= 0; i--) {
    const u = i / steps;
    const { halfThick, camberY } = sampleAirfoil(u, thickRatio, 0.028, 0.4);
    const z = centerZ + (u - 0.5) * localChord * 0.96;
    const y = (-halfThick + camberY) * localChord - 0.006;
    shape.lineTo(z, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.095,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.0475);
  // Map shape X (z chord) -> Z, shape Y -> Y, extrude Z -> X
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export class WingtipDetails {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'wingtip_details';
  }

  init(context) {
    const mats = context.materials;
    const stripeMat = mats.get('darkStripe');
    const leftLightMat = mats.get('lightLeft');
    const rightLightMat = mats.get('lightRight');
    const tailLightMat = mats.get('lightTail');
    const hubMat = mats.get('fanHub');

    const fw = DIMENSIONS.frontWing;
    const rw = DIMENSIONS.rearWing;
    const nl = DIMENSIONS.navLights;

    const addWingStripes = (wingSpec, label) => {
      const stripeStations = [wingSpec.stripeInboardX, wingSpec.stripeOuterX];
      stripeStations.forEach((sx, idx) => {
        const stripeGeo = createConformalStripeGeometry(wingSpec, sx);
        const localY = wingSpec.mountY + (sx - 0.36) * wingSpec.dihedral;

        for (const sideSign of [-1, 1]) {
          const bandMesh = new THREE.Mesh(stripeGeo, stripeMat);
          bandMesh.name = `${label}_stripe_${idx}_${sideSign < 0 ? 'L' : 'R'}`;
          bandMesh.position.set(sideSign * sx, localY, wingSpec.mountZ);
          bandMesh.rotation.z = sideSign * wingSpec.dihedral;
          this.group.add(bandMesh);
        }
      });
    };

    addWingStripes(fw, 'front_wing');
    addWingStripes(rw, 'rear_wing');

    // Port (-X) RED and Starboard (+X) GREEN navigation lights on rear wingtips
    const buildNavLight = (name, sideSign, mat) => {
      const lightGroup = new THREE.Group();
      lightGroup.name = name;

      const tipX = sideSign * (rw.halfSpan + rw.wingletHeight * 0.08);
      const tipY = rw.mountY + (rw.halfSpan - 0.36) * rw.dihedral + rw.wingletHeight * 0.62;
      const tipZ = rw.mountZ + rw.sweep + rw.wingletSweep * 0.12;

      const housingGeo = new THREE.CapsuleGeometry(nl.housingRadius * 0.62, 0.16, 6, 12);
      housingGeo.rotateX(Math.PI / 2);
      const housingMesh = new THREE.Mesh(housingGeo, hubMat);
      housingMesh.name = `${name}_housing`;
      lightGroup.add(housingMesh);

      const bulbGeo = new THREE.SphereGeometry(nl.bulbRadius * 1.15, 14, 12);
      const bulbMesh = new THREE.Mesh(bulbGeo, mat);
      bulbMesh.name = `${name}_bulb`;
      bulbMesh.position.set(0, 0.02, -0.08);
      lightGroup.add(bulbMesh);

      lightGroup.position.set(tipX, tipY, tipZ);
      this.group.add(lightGroup);
    };

    buildNavLight('light_left', -1, leftLightMat);
    buildNavLight('light_right', 1, rightLightMat);

    // White tail tip strobe light
    const tailLightGroup = new THREE.Group();
    tailLightGroup.name = 'light_tail';
    const tailBulb = new THREE.Mesh(new THREE.SphereGeometry(nl.bulbRadius * 0.85, 12, 10), tailLightMat);
    tailBulb.name = 'light_tail_bulb';
    tailLightGroup.add(tailBulb);
    tailLightGroup.position.set(
      0,
      DIMENSIONS.tail.mountY + DIMENSIONS.tail.finHeight + 0.02,
      DIMENSIONS.tail.mountZ + DIMENSIONS.tail.finSweep + 0.08
    );
    this.group.add(tailLightGroup);

    return this.group;
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
}
