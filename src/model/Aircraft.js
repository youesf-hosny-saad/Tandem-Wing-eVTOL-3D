/**
 * @fileoverview Assembles the complete tandem-wing eVTOL aircraft hierarchy into a single named THREE.Group.
 */

import * as THREE from 'three';
import { DIMENSIONS } from '../config/dimensions.js';
import { Fuselage } from './Fuselage.js';
import { Interior } from './Interior.js';
import { Canopy } from './Canopy.js';
import { Wing } from './Wing.js';
import { Fan } from './Fan.js';
import { Tail } from './Tail.js';
import { LandingGear } from './LandingGear.js';
import { NosePropeller } from './NosePropeller.js';
import { WingtipDetails } from './WingtipDetails.js';

export class Aircraft {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'evtol_aircraft';
    this.parts = [];
  }

  init(context) {
    const fuselage = new Fuselage();
    const interior = new Interior();
    const canopy = new Canopy();
    const frontWing = new Wing({ name: 'wing_front', ...DIMENSIONS.frontWing });
    const rearWing = new Wing({ name: 'wing_rear', ...DIMENSIONS.rearWing });
    const tail = new Tail();
    const gear = new LandingGear();
    const noseProp = new NosePropeller();
    const wingtipDetails = new WingtipDetails();

    this.parts.push(fuselage, interior, canopy, frontWing, rearWing, tail, gear, noseProp, wingtipDetails);

    for (const part of this.parts) {
      this.group.add(part.init(context));
    }

    // 8 ducted lift fans: 4 front + 4 rear, neighboring fans counter-rotate
    const mountWingFans = (wingSpec, prefix, baseDir) => {
      const stations = wingSpec.fanStations; // [innerX, outerX]
      const defs = [
        { name: `${prefix}_L2`, x: -stations[1], dir: -baseDir },
        { name: `${prefix}_L1`, x: -stations[0], dir: baseDir },
        { name: `${prefix}_R1`, x: stations[0], dir: -baseDir },
        { name: `${prefix}_R2`, x: stations[1], dir: baseDir },
      ];

      for (const def of defs) {
        const y = wingSpec.mountY + (Math.abs(def.x) - 0.36) * wingSpec.dihedral + 0.025;
        const z = wingSpec.mountZ + wingSpec.fanOffsetZ;
        const fan = new Fan({
          name: def.name,
          radius: wingSpec.fanRadius,
          direction: def.dir,
          position: new THREE.Vector3(def.x, y, z),
        });
        this.parts.push(fan);
        this.group.add(fan.init(context));
      }
    };

    mountWingFans(DIMENSIONS.frontWing, 'fan_front', 1);
    mountWingFans(DIMENSIONS.rearWing, 'fan_rear', -1);

    context.aircraft = this.group;
    context.sceneManager?.add(this.group, 'aircraft');
    context.bus?.emit('aircraft:ready', this.group);
    return this;
  }

  dispose() {
    for (const p of this.parts) {
      p.dispose?.();
    }
    this.parts = [];
  }
}
